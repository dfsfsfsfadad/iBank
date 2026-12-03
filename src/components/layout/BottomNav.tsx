import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '../../theme';

export type NavTab = 'home' | 'search' | 'mail' | 'settings';

const TABS: { id: NavTab; icon: keyof typeof Ionicons.glyphMap; label: string }[] = [
  { id: 'home', icon: 'home', label: 'Home' },
  { id: 'search', icon: 'search', label: 'Search' },
  { id: 'mail', icon: 'mail-outline', label: 'Message' },
  { id: 'settings', icon: 'settings-outline', label: 'Setting' },
];

export function BottomNav({ active, onChange }: { active: NavTab; onChange: (t: NavTab) => void }) {
  const { width, fontScale } = useWindowDimensions();
  const compact = width < 380 || fontScale > 1.2;
  return (
    <View style={styles.nav}>
      {TABS.map(it => {
        const on = active === it.id;
        return (
          <TouchableOpacity key={it.id} style={[styles.item, on && styles.activeItem]} accessibilityRole="tab" accessibilityLabel={it.label} accessibilityState={{ selected: on }} onPress={() => onChange(it.id)} activeOpacity={0.7}>
            {on ? (
              <View style={[styles.pill, compact && styles.compactPill]}>
                <Ionicons name={it.icon} size={18} color={colors.white} />
                {!compact && <Text numberOfLines={1} style={styles.pillText}>{it.label}</Text>}
              </View>
            ) : (
              <Ionicons name={it.icon} size={22} color={colors.textSub} />
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  nav: { flexDirection: 'row', alignItems: 'center', minHeight: 64, backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.gold, paddingHorizontal: 8, paddingVertical: 8, width: '100%', maxWidth: 640, alignSelf: 'center' },
  item: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  activeItem: { flex: 1.5 },
  compactPill: { paddingHorizontal: 16 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.primary, borderWidth: 1, borderColor: colors.gold, maxWidth: '100%', paddingHorizontal: 12, paddingVertical: 10, borderRadius: radius.pill },
  pillText: { flexShrink: 1, color: colors.white, fontSize: 13, fontWeight: '700' },
});
