import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, Switch } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ScreenShell, BottomNav } from '../components/layout';
import { TopBar } from '../components/ui';
import { authStore, clearSession } from '../data/auth';
import { biometricAvailability, disableBiometrics, enableBiometrics, savedBiometricAccount } from '../data/biometrics';
import { useNavigation } from '../navigation/NavigationContext';
import { useTabNavigate } from '../navigation/useTabNavigate';
import type { Route } from '../navigation/types';
import { colors } from '../theme';

const ROWS: { label: string; route?: Route; value?: string }[] = [
  { label: 'Password', route: 'settingpw' },
  { label: 'Languages', route: 'language' },
  { label: 'App information', route: 'appinfo' },
  { label: 'Customer care', value: '18009998' },
];

// Setting
export function SettingScreen() {
  const { navigate } = useNavigation();
  const go = useTabNavigate();
  const [enabled, setEnabled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [label, setLabel] = useState('Biometric sign-in');
  useEffect(() => {
    let alive = true;
    Promise.all([biometricAvailability(), savedBiometricAccount()]).then(([support, saved]) => {
      if (alive) { setLabel(support.label); setEnabled(!!saved && saved === authStore.email.toLowerCase()); }
    }).catch(() => {});
    return () => { alive = false; };
  }, []);
  const toggle = async (next: boolean) => {
    if (busy) return;
    setBusy(true);
    try {
      if (next) setEnabled(await enableBiometrics());
      else { await disableBiometrics(); setEnabled(false); }
    } catch (e) { Alert.alert('Biometrics', e instanceof Error ? e.message : 'Unable to update biometrics.'); }
    finally { setBusy(false); }
  };
  const signOut = async () => {
    if (busy) return;
    setBusy(true);
    try { await disableBiometrics(); clearSession(); navigate('signin'); }
    catch (e) { Alert.alert('Sign out', e instanceof Error ? e.message : 'Unable to clear saved access.'); }
    finally { setBusy(false); }
  };

  return (
    <ScreenShell purple keyboard={<BottomNav active="settings" onChange={go} />}>
      <TopBar title="Setting" onBack={() => navigate('home')} />
      <View style={styles.profile}>
        <View style={styles.avatar}><Ionicons name="person" size={40} color={colors.primary} /></View>
        <Text style={styles.name}>Jonh Smith</Text>
      </View>
      <View style={styles.sheet}>
        <View style={styles.row}>
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={styles.label}>{label}</Text>
            <Text style={styles.value}>Unlock iBank using your device</Text>
          </View>
          <Switch accessibilityLabel={label} value={enabled} disabled={busy} onValueChange={toggle} trackColor={{ true: colors.primary }} />
        </View>
        {ROWS.map(r => (
          <TouchableOpacity
            key={r.label}
            style={styles.row}
            activeOpacity={0.7}
            onPress={() => { if (r.route) navigate(r.route); }}
          >
            <Text style={styles.label}>{r.label}</Text>
            {r.value
              ? <Text style={styles.value}>{r.value}</Text>
              : <Ionicons name="chevron-forward" size={16} color={colors.textMute} />}
          </TouchableOpacity>
        ))}
        <TouchableOpacity disabled={busy} style={styles.row} onPress={() => { clearSession(); navigate('signin'); }}>
          <Text style={styles.label}>Lock app</Text>
          <Ionicons name="lock-closed-outline" size={18} color={colors.primary} />
        </TouchableOpacity>
        <TouchableOpacity disabled={busy} style={styles.row} onPress={signOut}>
          <Text style={[styles.label, { color: colors.red }]}>Sign out and forget device</Text>
          <Ionicons name="log-out-outline" size={18} color={colors.red} />
        </TouchableOpacity>
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  profile: { alignItems: 'center', paddingTop: 10, paddingBottom: 22 },
  avatar: { width: 80, height: 80, borderRadius: 999, backgroundColor: colors.white, borderWidth: 3, borderColor: 'rgba(255,255,255,0.5)', alignItems: 'center', justifyContent: 'center' },
  name: { color: colors.white, fontSize: 13, fontWeight: '700', marginTop: 10 },
  sheet: { flex: 1, backgroundColor: colors.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 24, paddingTop: 12 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: colors.bgMuted },
  label: { color: colors.text, fontSize: 13 },
  value: { color: colors.textSub, fontSize: 11 },
});
