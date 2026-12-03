import { Platform } from 'react-native';
import { isRunningInExpoGo } from 'expo';
import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';
import { authStore, clearSession, restoreSession } from './auth';

const KEY = 'ibank.biometric.refresh.v1';
const ACCOUNT = 'ibank.biometric.account.v1';
const options: SecureStore.SecureStoreOptions = {
  requireAuthentication: true,
  authenticationPrompt: 'Verify your identity to unlock iBank',
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  keychainService: 'ibank.biometric.v1',
};

export async function biometricAvailability(): Promise<{ available: boolean; label: string; reason?: string }> {
  const label = 'Biometric sign-in';
  if (Platform.OS !== 'ios' && Platform.OS !== 'android') return { available: false, label, reason: 'Use a physical iOS or Android device.' };
  if (isRunningInExpoGo()) return { available: false, label, reason: 'Install an iBank development build to use protected biometric sign-in.' };
  if (!await SecureStore.isAvailableAsync() || !await LocalAuthentication.hasHardwareAsync()) {
    return { available: false, label, reason: 'This device does not support biometric sign-in.' };
  }
  const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
  const name = Platform.OS === 'ios' ? (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION) ? 'Face ID' : 'Touch ID') : 'Biometric sign-in';
  const level = await LocalAuthentication.getEnrolledLevelAsync();
  if (!await LocalAuthentication.isEnrolledAsync() || level !== LocalAuthentication.SecurityLevel.BIOMETRIC_STRONG) {
    return { available: false, label: name, reason: 'Set up Face ID or a strong fingerprint in your device settings.' };
  }
  return { available: true, label: name };
}

async function requireBiometrics() {
  const support = await biometricAvailability();
  if (!support.available) throw new Error(support.reason);
  const result = await LocalAuthentication.authenticateAsync({
    promptMessage: 'Verify your identity for iBank',
    cancelLabel: 'Cancel',
    fallbackLabel: '',
    disableDeviceFallback: true,
    biometricsSecurityLevel: 'strong',
  });
  return result.success;
}

export async function savedBiometricAccount() {
  if (Platform.OS !== 'ios' && Platform.OS !== 'android') return null;
  return SecureStore.getItemAsync(ACCOUNT);
}

export async function disableBiometrics() {
  if (Platform.OS !== 'ios' && Platform.OS !== 'android') return;
  await SecureStore.deleteItemAsync(ACCOUNT);
  await SecureStore.deleteItemAsync(KEY, options);
}

export async function enableBiometrics() {
  const token = authStore.refreshToken;
  const email = authStore.email;
  if (!authStore.token || !token || !email) throw new Error('Sign in with your password first.');
  if (!await requireBiometrics()) return false;
  await disableBiometrics();
  await SecureStore.setItemAsync(KEY, token, options);
  await SecureStore.setItemAsync(ACCOUNT, email.toLowerCase());
  return true;
}

// Forget a different user's saved session after password authentication.
export async function discardOtherAccount() {
  const saved = await savedBiometricAccount();
  if (saved && saved !== authStore.email.toLowerCase()) await disableBiometrics();
}

export async function signInWithBiometrics() {
  const saved = await savedBiometricAccount();
  if (!saved) throw new Error('Sign in with your password and enable biometrics in Settings first.');
  if (!await requireBiometrics()) return false;
  const token = await SecureStore.getItemAsync(KEY, options);
  if (!token) {
    await disableBiometrics();
    throw new Error('Biometric access has changed. Sign in with your password and enable it again.');
  }
  try {
    await restoreSession(token);
    if (authStore.email.toLowerCase() !== saved) throw new Error('Saved account does not match.');
  } catch (error) {
    clearSession();
    throw error;
  }
  return true;
}
