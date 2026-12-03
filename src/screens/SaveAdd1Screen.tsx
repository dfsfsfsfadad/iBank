import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ScreenShell } from '../components/layout';
import { TopBar, Card, PickField, PickerModal, Field, PrimaryButton } from '../components/ui';
import { PiggyIllustration } from '../components/illustrations';
import { DepositTermModal } from '../components/save/DepositTermModal';
import { ACCOUNTS } from '../components/transfer/TransferForm';
import { DEPOSIT_TERMS, estimateInterest, saveStore, WINTER_TERM } from '../data/save';
import { useNavigation } from '../navigation/NavigationContext';
import { colors } from '../theme';

export function SaveAdd1Screen() {
  const { navigate } = useNavigation();
  const [acc, setAcc] = useState<number | null>(saveStore.account === null ? null : 0);
  const [accOpen, setAccOpen] = useState(false);
  const [term, setTerm] = useState<number | null>(saveStore.term);
  const [termOpen, setTermOpen] = useState(false);
  const [amount, setAmount] = useState(saveStore.amount);

  const num = Number(amount);
  const active = acc !== null && term !== null && Number.isFinite(num) && num >= WINTER_TERM.minAmount && /^\d+(\.\d{1,2})?$/.test(amount);

  const verify = () => {
    saveStore.account = ACCOUNTS[acc!].label;
    saveStore.term = term;
    saveStore.amount = String(num);
    navigate('saveAdd2');
  };

  return (
    <ScreenShell
      keyboard={
        <View style={styles.dock}>
          <PrimaryButton label="Verify" active={active} onPress={verify} />
        </View>
      }
    >
      <TopBar title="Add" variant="white" onBack={() => navigate('saveOnline')} />
      <PiggyIllustration />
      <Card>
        <PickField
          label="Choose account/ card"
          value={acc === null ? null : ACCOUNTS[acc].label}
          placeholder="Choose account/ card"
          onPress={() => setAccOpen(true)}
        />
        <PickField
          label="Choose time deposit"
          value={term === null ? null : DEPOSIT_TERMS[term].label}
          placeholder="Choose time deposit"
          onPress={() => setTermOpen(true)}
        />
        <Field value={amount} onChangeText={setAmount} placeholder="Amount (At least $1000)" keyboardType="numeric" />
        {term !== null && DEPOSIT_TERMS[term]?.promo && (
          <View style={styles.promo}>
            <Text style={styles.promoTitle}>New Year 2027 · Demo deposit</Text>
            <Text style={styles.promoText}>{WINTER_TERM.ratePercent}% per year · 12 months</Text>
            <Text style={styles.promoText}>Standard {WINTER_TERM.baseRate}% + {(WINTER_TERM.ratePercent - WINTER_TERM.baseRate).toFixed(2)} percentage points</Text>
            {Number.isFinite(num) && num >= WINTER_TERM.minAmount && <Text style={styles.promoText}>Estimated simple interest: ${estimateInterest(num, DEPOSIT_TERMS[term]).toFixed(2)} USD</Text>}
            <Text style={styles.promoText}>Simulation only. No real funds or payouts.</Text>
          </View>
        )}
      </Card>

      <PickerModal
        visible={accOpen}
        title="Choose account:"
        options={ACCOUNTS.map(a => a.label)}
        value={acc === null ? null : ACCOUNTS[acc].label}
        onSelect={l => { setAcc(ACCOUNTS.findIndex(a => a.label === l)); setAccOpen(false); }}
        onClose={() => setAccOpen(false)}
      />
      <DepositTermModal
        visible={termOpen}
        options={DEPOSIT_TERMS}
        value={term}
        onSelect={i => { setTerm(i); setTermOpen(false); }}
        onClose={() => setTermOpen(false)}
      />
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  promo: { backgroundColor: colors.lavender, padding: 14, borderRadius: 12, gap: 5 },
  promoTitle: { fontWeight: '800', color: colors.primaryDark, fontSize: 14 },
  promoText: { color: colors.text, fontSize: 12 },
  dock: { paddingHorizontal: 24, paddingTop: 8, paddingBottom: 20, backgroundColor: colors.bg },
});