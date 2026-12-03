import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { authStore } from './auth';

export const WINTER_RATE_CAP = 20;
export const WINTER_RATE_MIN = 15;
const RATE_KEY = 'ibank.winter2027.demo.rate.v1';
export const WINTER_TERM = { months: 12, baseRate: 5, ratePercent: Math.min(18, WINTER_RATE_CAP), minAmount: 1000 };
export const WINTER_LABEL = 'New Year 2027';

type DepositTerm = { label: string; months: number; rate: string; promo?: boolean };
export const DEPOSIT_TERMS: DepositTerm[] = [
  { label: '3 months (interest rate 4%)', months: 3, rate: '4%' },
  { label: '6 months (interest rate 4.5%)', months: 6, rate: '4.5%' },
  { label: '12 months (interest rate 5%)', months: 12, rate: '5%' },
  { label: '16 months (interest rate 5.5%)', months: 16, rate: '5.5%' },
  { label: '24 months (interest rate 6%)', months: 24, rate: '6%' },
  { label: `New Year • 12 months • ${WINTER_TERM.ratePercent}% p.a. (demo)`, months: WINTER_TERM.months, rate: `${WINTER_TERM.ratePercent}%`, promo: true },
];

export const WINTER_TERM_INDEX = DEPOSIT_TERMS.findIndex(t => t.promo);

let rateInitialization: Promise<void> | undefined;
function applyWinterRate(rate: number) {
  WINTER_TERM.ratePercent = rate;
  const term = DEPOSIT_TERMS[WINTER_TERM_INDEX];
  term.rate = rate.toFixed(2) + '%';
  term.label = `New Year • 12 months • ${term.rate} p.a. (demo)`;
}
export function initializeWinterRate(): Promise<void> {
  if (rateInitialization) return rateInitialization;
  rateInitialization = (async () => {
    try {
      if (Platform.OS !== 'ios' && Platform.OS !== 'android') return;
      if (!await SecureStore.isAvailableAsync()) return;
      const raw = await SecureStore.getItemAsync(RATE_KEY);
      const stored = raw === null ? NaN : Number(raw);
      if (Number.isFinite(stored) && stored >= WINTER_RATE_MIN && stored <= WINTER_RATE_CAP) {
        applyWinterRate(Math.round(stored * 100) / 100);
        return;
      }
      // Random demo rate per installation; no device identifiers collected.
      const min = WINTER_RATE_MIN * 100;
      const max = WINTER_RATE_CAP * 100;
      const rate = (min + Math.floor(Math.random() * (max - min + 1))) / 100;
      await SecureStore.setItemAsync(RATE_KEY, rate.toFixed(2));
      applyWinterRate(rate);
    } catch {
      // Keep the default 18% demo rate if local storage is unavailable.
    }
  })();
  return rateInitialization;
}

export const SAVINGS_ACCOUNTS = [
  { id: 'a1', account: '1900 8988 5456', from: '02/11/2018', to: '02/11/2020', term: '12 months', rate: '5%' },
  { id: 'a2', account: '1900 8112 5222', from: '02/11/2019', to: '02/11/2020', term: '12 months', rate: '5%' },
  { id: 'a3', account: '4411 0000 1234', from: '02/11/2019', to: '02/11/2020', term: '12 months', rate: '5%' },
];

// Save online #1 → #5 → #6: переносит введённые значения
export const saveStore: { account: string | null; term: number | null; amount: string } = {
  account: null, term: null, amount: '',
};

// Demo deposits only; no transfer of funds or interest accrual.
type DemoDeposit = (typeof SAVINGS_ACCOUNTS)[number] & { owner: string; amount: number; promo: boolean };
const demoDeposits: DemoDeposit[] = [];
export function listDemoDeposits() {
  return demoDeposits.filter(d => d.owner === authStore.email);
}

export function estimateInterest(amount: number, term: DepositTerm) {
  return amount * parseFloat(term.rate) / 100 * term.months / 12;
}

export function openDemoDeposit() {
  const term = saveStore.term === null ? undefined : DEPOSIT_TERMS[saveStore.term];
  const amount = Number(saveStore.amount);
  if (!authStore.token || !authStore.email || !term || !saveStore.account || !Number.isFinite(amount) || amount < WINTER_TERM.minAmount || parseFloat(term.rate) > WINTER_RATE_CAP) return false;
  const now = new Date();
  const end = new Date(now);
  const day = end.getDate();
  end.setDate(1);
  end.setMonth(end.getMonth() + term.months);
  const last = new Date(end.getFullYear(), end.getMonth() + 1, 0).getDate();
  end.setDate(Math.min(day, last));
  const fmt = (d: Date) => d.toISOString().slice(0, 10);
  demoDeposits.unshift({ id: 'demo-' + Date.now(), owner: authStore.email, account: saveStore.account, from: fmt(now), to: fmt(end), term: `${term.months} months`, rate: term.rate, amount, promo: !!term.promo });
  return true;
}
