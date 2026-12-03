import React, { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../theme';

const flakes = [
  { x: 4, y: 0.16, size: 11, opacity: 0.35 },
  { x: 9, y: 0.40, size: 8, opacity: 0.30 },
  { x: 5, y: 0.67, size: 13, opacity: 0.35 },
  { x: 96, y: 0.24, size: 10, opacity: 0.32 },
  { x: 94, y: 0.51, size: 12, opacity: 0.30 },
  { x: 97, y: 0.72, size: 8, opacity: 0.35 },
] as const;

// Decorative only: no hit targets, layout changes, or per-frame JS updates.
export function WinterDecor() {
  const progress = useRef(new Animated.Value(0)).current;
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  useEffect(() => {
    let mounted = true;
    let animation: Animated.CompositeAnimation | undefined;
    const configure = (reduceMotion: boolean) => {
      if (!mounted) return;
      animation?.stop();
      progress.setValue(0);
      if (!reduceMotion) {
        animation = Animated.loop(Animated.sequence([
          Animated.timing(progress, { toValue: 1, duration: 6500, useNativeDriver: true }),
          Animated.timing(progress, { toValue: 0, duration: 6500, useNativeDriver: true }),
        ]));
        animation.start();
      }
    };
    AccessibilityInfo.isReduceMotionEnabled().then(configure).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', configure);
    return () => { mounted = false; sub.remove(); animation?.stop(); };
  }, [progress]);
  const usableHeight = Math.max(0, height - insets.top - insets.bottom);
  return (
    <View pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={StyleSheet.absoluteFill}>
      {flakes.map((f, i) => (
        <Animated.View key={i} style={{ position: 'absolute', left: Math.max(0, Math.min(width - f.size - 2, width * f.x / 100 - f.size / 2)), top: insets.top + usableHeight * f.y, opacity: f.opacity, transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [0, 12 + i * 2] }) }] }}>
          <Text allowFontScaling={false} style={{ fontSize: f.size, color: i % 2 ? colors.gold : colors.blue }}>❄</Text>
        </Animated.View>
      ))}
    </View>
  );
}
