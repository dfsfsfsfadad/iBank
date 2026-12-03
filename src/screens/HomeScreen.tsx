import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StatusBar, StyleSheet, useWindowDimensions } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { WINTER_TERM, WINTER_TERM_INDEX, saveStore } from '../data/save';
import { homeActions } from '../data/homeActions';
import { useNavigation } from '../navigation/NavigationContext';
import { colors, radius } from '../theme';
import { BottomNav } from '../components/layout';
import type { NavTab } from '../components/layout';


export function HomeScreen() {
  const { navigate } = useNavigation();
  const [tab, setTab] = useState<NavTab>('home');
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const compact = width < 360 || height < 680;
  const horizontal = compact ? 14 : 20;

  const onTab = (id: NavTab) => {
    if (id === 'search') return navigate('search');
    if (id === 'mail') return navigate('message');
    if (id === 'settings') return navigate('setting');
    setTab(id);
  };

  const onAction = (id: string) => {
  if (id === 'transfer') navigate('transfer1');
  else if (id === 'paybill') navigate('paybill1');
  else if (id === 'details') navigate('carddetail');
  else if (id === 'withdraw') navigate('withdraw1');
  else if (id === 'mobile') navigate('mobile1');
  else if (id === 'topup') navigate('saveOnline');
  else if (id === 'credit') navigate('creditCard');
  else if (id === 'benef') navigate('benefList');
  else if (id === 'report') navigate('report');
};

  return (
    <SafeAreaView edges={['left', 'right']} style={styles.root}>
      <StatusBar barStyle="light-content" />
      <View style={{ height: insets.top, backgroundColor: colors.primary }} />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} contentInsetAdjustmentBehavior="never">
        <LinearGradient colors={[colors.primary, colors.primaryDark]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.header, { paddingHorizontal: horizontal }]}>
          <View style={styles.headerTop}>
            <View style={styles.avatar}><Ionicons name="person" size={20} color={colors.white} /></View>
            <View style={{ flex: 1, marginLeft: 12 }}><Text style={styles.hi}>Hi, John Smith</Text><Text style={styles.season}>Happy New Year 2027!</Text></View>
            <TouchableOpacity style={styles.iconBtn}>
              <Ionicons name="notifications-outline" size={20} color={colors.white} />
              <View style={styles.badge} />
            </TouchableOpacity>
          </View>

          <View style={[styles.visaWrap, { marginTop: compact ? 14 : 20 }]}>
            <View style={styles.visaUnder} />
            <LinearGradient colors={[colors.winterNavy, colors.winterTeal]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.visa, { padding: compact ? 15 : 20 }]}>
              <View style={styles.circleBig} />
              <View style={styles.circleSmall} />
              <View pointerEvents="none" style={styles.cardSnow}><Ionicons name="snow-outline" size={36} color={colors.ice} /><Ionicons name="sparkles" size={18} color={colors.gold} /></View>
              <Text style={styles.visaName}>John Smith</Text>
              <Text style={styles.visaTier}>Amazon Platinum</Text>
              <Text style={styles.visaNum}>4750   ••••   ••••   9018</Text>
              <View style={styles.visaBottom}>
                <Text style={styles.visaBal}>$3,469.52</Text>
                <Text style={styles.visaLogo}>VISA</Text>
              </View>
            </LinearGradient>
          </View>
        </LinearGradient>
        <View style={[styles.body, { paddingHorizontal: horizontal, paddingTop: compact ? 18 : 26 }]}>
        <TouchableOpacity accessibilityRole="button" activeOpacity={0.85} onPress={() => { saveStore.term = WINTER_TERM_INDEX; navigate('saveAdd1'); }}>
          <LinearGradient colors={[colors.primaryDark, colors.primary]} style={styles.holidayBanner}>
            <Ionicons name="gift-outline" size={28} color={colors.gold} />
            <View style={{ flex: 1 }}>
              <Text style={styles.holidayTitle}>New Year 2027</Text>
              <Text style={styles.holidayRate}>{WINTER_TERM.ratePercent.toFixed(2)}% p.a.</Text>
              <Text style={styles.holidaySub}>Your device offer · 12-month demo deposit</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.ice} />
          </LinearGradient>
        </TouchableOpacity>
        <View style={styles.grid}>
          {homeActions.map(a => (
            <TouchableOpacity key={a.id} style={[styles.item, { marginBottom: compact ? 16 : 24 }]} accessibilityRole="button" accessibilityLabel={a.label.replace(/\n/g, ' ')} activeOpacity={0.7} onPress={() => onAction(a.id)}>
              <View style={[styles.itemIcon, { backgroundColor: a.color + '1A', width: compact ? 48 : 56, height: compact ? 48 : 56 }]}>
                <Ionicons name={a.icon} size={22} color={a.color} />
              </View>
              <Text style={styles.itemLabel}>{a.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
        </View>
      </ScrollView>
      <SafeAreaView edges={['bottom']} style={styles.navSafe}>
        <BottomNav active={tab} onChange={onTab} />
      </SafeAreaView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bgMuted },
  scroll: { flex: 1 },
  content: { flexGrow: 1, width: '100%', maxWidth: 640, alignSelf: 'center' },
  header: { paddingTop: 10, paddingBottom: 20 },
  headerTop: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 40, height: 40, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center' },
  hi: { color: colors.white, fontSize: 15, fontWeight: '700' },
  iconBtn: { width: 44, height: 44, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center', marginLeft: 8 },
  badge: { position: 'absolute', top: 6, right: 7, width: 8, height: 8, borderRadius: 999, backgroundColor: colors.red },
  visaWrap: { width: '100%', paddingBottom: 8 },
  visaUnder: { position: 'absolute', left: 14, right: 14, bottom: 0, height: 40, borderRadius: 16, backgroundColor: colors.gold },
  visa: { borderRadius: radius.card, minHeight: 168, overflow: 'hidden', shadowColor: colors.winterNavy, shadowOpacity: 0.18, shadowRadius: 18, shadowOffset: { width: 0, height: 10 }, elevation: 8 },
  circleBig: { position: 'absolute', top: -50, right: -30, width: 170, height: 170, borderRadius: 999, backgroundColor: 'rgba(128,210,222,0.20)' },
  circleSmall: { position: 'absolute', bottom: -30, right: 40, width: 90, height: 90, borderRadius: 999, backgroundColor: 'rgba(231,188,104,0.20)' },
  season: { color: colors.ice, fontSize: 12, marginTop: 3, fontWeight: '600' },
  cardSnow: { position: 'absolute', top: 16, right: 16, flexDirection: 'row', gap: 4, alignItems: 'center', opacity: 0.48 },
  holidayBanner: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, marginBottom: 20, borderRadius: 16, backgroundColor: colors.lavender, borderWidth: 1, borderColor: colors.gold },
  holidayTitle: { color: colors.white, fontSize: 15, fontWeight: '800' },
  holidayRate: { color: colors.gold, fontSize: 25, fontWeight: '800', marginTop: 4 },
  holidaySub: { color: colors.ice, fontSize: 12, marginTop: 3 },
  visaName: { color: colors.white, fontSize: 18, fontWeight: '800' },
  visaTier: { color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 8 },
  visaNum: { color: colors.white, fontSize: 14, fontWeight: '600', letterSpacing: 1, marginTop: 8 },
  visaBottom: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 12 },
  visaBal: { color: colors.white, fontSize: 18, fontWeight: '800' },
  visaLogo: { color: colors.white, fontStyle: 'italic', fontWeight: '900', fontSize: 18, letterSpacing: 1 },
  body: { flexGrow: 1, paddingBottom: 16 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  item: { width: '31%', alignItems: 'center', minHeight: 76, paddingHorizontal: 2 },
  itemIcon: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  itemLabel: { color: colors.text, fontSize: 12, textAlign: 'center', lineHeight: 16 },
  navSafe: { backgroundColor: colors.white },
});
