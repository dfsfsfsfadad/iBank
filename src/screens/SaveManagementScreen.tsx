import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ScreenShell } from '../components/layout';
import { TopBar } from '../components/ui';
import { SavingsAccountCard } from '../components/save/SavingsAccountCard';
import { SAVINGS_ACCOUNTS, listDemoDeposits } from '../data/save';
import { colors } from '../theme';
import { useNavigation } from '../navigation/NavigationContext';

export function SaveManagementScreen() {
  const { navigate } = useNavigation();
  return (
    <ScreenShell>
      <TopBar title="Management" variant="white" onBack={() => navigate('saveOnline')} />
      <View style={styles.list}>
        {listDemoDeposits().map(a => (
          <View key={a.id}>
            <Text style={styles.demo}>{a.promo ? 'New Year 2027' : 'Savings'} · Demo · $ {a.amount.toFixed(2)}</Text>
            <SavingsAccountCard account={a.account} from={a.from} to={a.to} term={a.term} rate={a.rate + ' p.a.'} />
          </View>
        ))}
        {SAVINGS_ACCOUNTS.map(a => (
          <SavingsAccountCard key={a.id} account={a.account} from={a.from} to={a.to} term={a.term} rate={a.rate} />
        ))}
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  demo: { color: colors.primary, fontWeight: '700', fontSize: 12, marginBottom: 6 },
  list: { paddingHorizontal: 24, paddingTop: 16 },
});