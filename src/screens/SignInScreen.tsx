import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ScreenShell } from '../components/layout';
import { TopBar, Field, PrimaryButton } from '../components/ui';
import { LockIllustration } from '../components/illustrations';
import { clearSession, login } from '../data/auth';
import { biometricAvailability, discardOtherAccount, savedBiometricAccount, signInWithBiometrics } from '../data/biometrics';
import { useNavigation } from '../navigation/NavigationContext';
import { colors } from '../theme';

export function SignInScreen() {
  const { navigate } = useNavigation();
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [hide, setHide] = useState(true);
  const [loading, setLoading] = useState(false);
  const [bioLabel, setBioLabel] = useState('Biometric sign-in');
  const [bioReady, setBioReady] = useState(false);
  useEffect(() => {
    let alive = true;
    Promise.all([biometricAvailability(), savedBiometricAccount()]).then(([support, saved]) => {
      if (alive) { setBioLabel(support.label); setBioReady(support.available && !!saved); }
    }).catch(() => {});
    return () => { alive = false; };
  }, []);
  const bioSubmit = async () => {
    if (loading) return;
    setLoading(true);
    try {
      const support = await biometricAvailability();
      if (!support.available) { Alert.alert('Biometrics', support.reason); return; }
      if (await signInWithBiometrics()) navigate('home');
    } catch (e) {
      Alert.alert('Biometrics', e instanceof Error ? e.message : 'Use your password to sign in.');
    } finally { setLoading(false); }
  };
  const active = email.length > 0 && pass.length > 0 && !loading;

  const submit = async () => {
    setLoading(true);
    try {
      await login(email.trim(), pass);
      await discardOtherAccount();
      navigate('home');
    } catch (e) {
      clearSession();
      Alert.alert('Кіру қатесі', e instanceof Error ? e.message : 'Белгісіз қате');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenShell purple>
      <TopBar title="Sign in" />
      <View style={styles.sheet}>
        <Text style={styles.title}>Welcome Back</Text>
        <Text style={styles.sub}>Hello there, sign in to continue</Text>
        <LockIllustration />
        <Field value={email} onChangeText={setEmail} placeholder="Email" keyboardType="email-address" />
        <Field value={pass} onChangeText={setPass} placeholder="Password" secure={hide} onToggleSecure={() => setHide(v => !v)} />
        <TouchableOpacity style={styles.linkRight} onPress={() => navigate('forgot1')}>
          <Text style={styles.link}>Forgot your password ?</Text>
        </TouchableOpacity>
        <PrimaryButton label={loading ? 'Please wait...' : 'Sign In'} active={active} onPress={submit} />
        <TouchableOpacity accessibilityRole="button" accessibilityLabel={bioLabel} style={styles.bio} disabled={loading} onPress={bioSubmit}>
          <Ionicons name={bioLabel === 'Face ID' ? 'scan-outline' : 'finger-print'} size={44} color={colors.primary} />
          <Text style={styles.link}>{bioLabel}</Text>
          {!bioReady && <Text style={styles.footText}>Set up in Settings after password sign-in</Text>}
        </TouchableOpacity>
        <View style={styles.foot}>
          <Text style={styles.footText}>Don't have an account?  </Text>
          <TouchableOpacity onPress={() => navigate('signup1')}><Text style={styles.footLink}>Sign Up</Text></TouchableOpacity>
        </View>
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  sheet: { flex: 1, marginTop: 12, backgroundColor: colors.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 24, paddingTop: 26, paddingBottom: 30 },
  title: { color: colors.primary, fontSize: 24, fontWeight: '800' },
  sub: { color: colors.text, fontSize: 13, marginTop: 4 },
  linkRight: { alignSelf: 'flex-end', marginBottom: 16, marginTop: -4 },
  link: { color: colors.textSub, fontSize: 12.5, fontWeight: '600' },
  bio: { alignSelf: 'center', alignItems: 'center', gap: 4, marginVertical: 18 },
  foot: { flexDirection: 'row', justifyContent: 'center', marginTop: 14 },
  footText: { color: colors.textSub, fontSize: 13 },
  footLink: { color: colors.primary, fontSize: 13, fontWeight: '700' },
});