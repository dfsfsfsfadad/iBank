import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { WinterDecor } from './src/components/layout/WinterDecor';
import { initializeWinterRate } from './src/data/save';
import { colors } from './src/theme';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationProvider } from './src/navigation/NavigationContext';
import { RootNavigator } from './src/navigation/RootNavigator';

export default function App() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let mounted = true;
    initializeWinterRate().finally(() => { if (mounted) setReady(true); });
    return () => { mounted = false; };
  }, []);
  return (
    <SafeAreaProvider>
      <NavigationProvider>
        <View style={{ flex: 1, backgroundColor: colors.bg }}>
          {ready ? <RootNavigator /> : <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={colors.primary} /></View>}
          <WinterDecor />
        </View>
      </NavigationProvider>
    </SafeAreaProvider>
  );
}