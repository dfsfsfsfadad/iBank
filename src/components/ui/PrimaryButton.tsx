import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, radius } from '../../theme';

export function PrimaryButton({ label, active = true, onPress }: {
  label: string; active?: boolean; onPress?: () => void;
}) {
  return (
    <TouchableOpacity
      style={[styles.btn, !active && styles.disabled]}
      onPress={active ? onPress : undefined}
      activeOpacity={0.85}
      disabled={!active}
    >
      {active && <LinearGradient pointerEvents="none" colors={[colors.primary, colors.primaryDark]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />}
      <Text style={[styles.text, !active && { color: colors.textMute }]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: { minHeight: 50, paddingVertical: 12, paddingHorizontal: 12, overflow: 'hidden', borderRadius: radius.btn, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  disabled: { backgroundColor: colors.fieldBg },
  text: { color: colors.white, fontSize: 15, fontWeight: '700', textAlign: 'center' },
});
