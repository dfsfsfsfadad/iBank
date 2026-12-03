import React from 'react';
import { View } from 'react-native';
import { WinterDecor } from './src/components/layout/WinterDecor';
import { colors } from './src/theme';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationProvider } from './src/navigation/NavigationContext';
import { RootNavigator } from './src/navigation/RootNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationProvider>
        <View style={{ flex: 1, backgroundColor: colors.bg }}>
          <RootNavigator />
          <WinterDecor />
        </View>
      </NavigationProvider>
    </SafeAreaProvider>
  );
}