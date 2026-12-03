import React, { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, AppState, Easing, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../theme';

// A short snowfall every two minutes while the app is in the foreground.
const SNOW_INTERVAL_MS = 120_000;
const SNOW_DURATION_MS = 10_000;

const flakes = Array.from({ length: 28 }, (_, i) => ({
  x: ((i * 37 + 9) % 97 + 1) / 100,
  size: 10 + (i * 7) % 13,
  start: ((i * 17) % 31) / 100,
  drift: (i % 2 === 0 ? 1 : -1) * (12 + (i * 9) % 28),
  color: i % 5 === 0 ? colors.gold : i % 2 === 0 ? colors.ice : colors.blue,
}));

export function WinterDecor() {
  const progress = useRef(new Animated.Value(0)).current;
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    let mounted = true;
    // Wait for the accessibility setting before starting the timer.
    let reduceMotion = true;
    let foreground = AppState.currentState === 'active';
    let timer: ReturnType<typeof setInterval> | undefined;
    let animation: Animated.CompositeAnimation | undefined;

    const stop = () => {
      if (timer !== undefined) clearInterval(timer);
      timer = undefined;
      animation?.stop();
      animation = undefined;
      progress.setValue(0);
    };

    const snowfall = () => {
      if (!mounted || reduceMotion || !foreground) return;
      animation?.stop();
      progress.setValue(0);
      animation = Animated.timing(progress, {
        toValue: 1,
        duration: SNOW_DURATION_MS,
        easing: Easing.linear,
        useNativeDriver: true,
        isInteraction: false,
      });
      animation.start();
    };

    const schedule = () => {
      stop();
      if (mounted && foreground && !reduceMotion) {
        timer = setInterval(snowfall, SNOW_INTERVAL_MS);
      }
    };

    const motionChanged = (value: boolean) => {
      if (!mounted) return;
      reduceMotion = value;
      schedule();
    };

    let motionEventReceived = false;
    const motionSub = AccessibilityInfo.addEventListener('reduceMotionChanged', value => {
      motionEventReceived = true;
      motionChanged(value);
    });
    AccessibilityInfo.isReduceMotionEnabled().then(value => {
      if (!motionEventReceived) motionChanged(value);
    }).catch(() => {});
    const appSub = AppState.addEventListener('change', state => {
      const active = state === 'active';
      if (active !== foreground) {
        foreground = active;
        schedule();
      }
    });

    return () => {
      mounted = false;
      stop();
      motionSub.remove();
      appSub.remove();
    };
  }, [progress]);

  const usableHeight = Math.max(0, height - insets.top - insets.bottom);

  return (
    <View pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={styles.overlay}>
      {flakes.map((flake, i) => {
        const start = flake.start;
        const end = Math.min(0.99, start + 0.65);
        const travel = [start, end];
        return (
          <Animated.View key={i} style={{
            position: 'absolute',
            left: Math.max(0, Math.min(width - flake.size, width * flake.x - flake.size / 2)),
            top: insets.top - flake.size - 8,
            opacity: progress.interpolate({
              inputRange: [start, start + 0.05, end - 0.08, end],
              outputRange: [0, 0.78, 0.78, 0],
              extrapolate: 'clamp',
            }),
            transform: [
              { translateY: progress.interpolate({ inputRange: travel, outputRange: [0, usableHeight + flake.size * 2 + 8], extrapolate: 'clamp' }) },
              { translateX: progress.interpolate({ inputRange: travel, outputRange: [0, flake.drift], extrapolate: 'clamp' }) },
              { rotate: progress.interpolate({ inputRange: travel, outputRange: ['0deg', i % 2 ? '160deg' : '-160deg'], extrapolate: 'clamp' }) },
            ],
          }}>
            <Text allowFontScaling={false} style={[styles.flake, { color: flake.color, fontSize: flake.size }]}>❄</Text>
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFillObject, overflow: 'hidden' },
  flake: { textShadowColor: 'rgba(18,54,74,0.35)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 2 },
});
