import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme';

export function TopBar({ title, variant = 'purple', onBack }: {
  title: string; variant?: 'purple' | 'white'; onBack?: () => void;
}) {
  const purple = variant === 'purple';
  return (
    <View style={[styles.bar, purple ? styles.purple : styles.white]}>
      <TouchableOpacity style={styles.back} onPress={onBack} activeOpacity={0.7}>
        <Ionicons name="chevron-back" size={22} color={purple ? colors.white : colors.text} />
        <Text style={[styles.title, { color: purple ? colors.white : colors.text }]}>{title}</Text>
      </TouchableOpacity>
      <View pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.festive}>
        <Ionicons name="snow-outline" size={19} color={purple ? colors.ice : colors.primary} />
        <Ionicons name="sparkles" size={13} color={purple ? colors.gold : colors.orange} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, minHeight: 48, paddingTop: 8, paddingBottom: 8, justifyContent: 'space-between', gap: 8 },
  purple: {},
  white: { backgroundColor: colors.bg },
  festive: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  back: { flex: 1, minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 2 },
  title: { flexShrink: 1, fontSize: 16, fontWeight: '600', marginLeft: 2 },
});
