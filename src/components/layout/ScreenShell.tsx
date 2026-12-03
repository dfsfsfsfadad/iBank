import React from 'react';
import { View, ScrollView, StatusBar, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../theme/colors';

type ScrollViewRef = React.ComponentRef<typeof ScrollView>;

export function ScreenShell({
  children, purple, keyboard, scrollRef,
}: {
  children: React.ReactNode; purple?: boolean; keyboard?: React.ReactNode;
  scrollRef?: React.Ref<ScrollViewRef>;
}) {
  const insets = useSafeAreaInsets();
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.shell, { backgroundColor: purple ? colors.primary : colors.bg }]}>
      <StatusBar barStyle={purple ? 'light-content' : 'dark-content'} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <View style={{ flex: 1 }}>
          <ScrollView ref={scrollRef} style={{ flex: 1 }} contentInsetAdjustmentBehavior="never" showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.content, { paddingBottom: keyboard ? 24 : Math.max(24, insets.bottom + 12) }]}>
            {children}
          </ScrollView>
          {/* клавиатура вне скролла = приклеена к низу, как в макете */}
          {keyboard ? <View style={[styles.dock, { paddingBottom: insets.bottom }]}>{keyboard}</View> : null}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  shell: { flex: 1 },
  content: { flexGrow: 1, width: '100%', maxWidth: 640, alignSelf: 'center' },
  dock: { flexShrink: 0, backgroundColor: colors.bg, width: '100%', maxWidth: 640, alignSelf: 'center' },
});
