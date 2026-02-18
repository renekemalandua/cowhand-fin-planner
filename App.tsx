import './src/global.css'; // Import NativeWind global styles if using a global css file, 
// but standard NativeWind setup often just needs the babel plugin.
// However, if we want to use custom colors defined in CSS, we need to map them in tailwind.config.js.
// For now, we proceed without importing a css file if we rely on standard tailwind classes.

import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Home, Wallet, Settings as SettingsIcon, FileText } from 'lucide-react-native';

import { HomeScreen } from './src/screens/HomeScreen';
import { ExpensesScreen } from './src/screens/ExpensesScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { ReportsScreen } from './src/screens/ReportsScreen';
import { initializeSync } from './src/lib/sync';

const Tab = createBottomTabNavigator();
const queryClient = new QueryClient();

// CowHand Dark-Only Theme Colors
const COLORS = {
  background: '#0F0F0F', // HSL 0 0% 6%
  primary: '#F5D142',    // HSL 45 90% 55% (Bright Gold)
  card: '#141414',       // HSL 0 0% 8%
  text: '#FAFAFA',       // HSL 0 0% 98%
  border: '#262626',     // HSL 0 0% 15%
  muted: '#A6A6A6',      // HSL 0 0% 65%
};

const DarkTheme = {
  dark: true,
  colors: {
    primary: COLORS.primary,
    background: COLORS.background,
    card: COLORS.card,
    text: COLORS.text,
    border: COLORS.border,
    notification: COLORS.primary,
  },
  fonts: {
    regular: { fontFamily: 'System', fontWeight: '400' } as const,
    medium: { fontFamily: 'System', fontWeight: '500' } as const,
    bold: { fontFamily: 'System', fontWeight: '700' } as const,
    heavy: { fontFamily: 'System', fontWeight: '900' } as const,
  }
};

// Initialize sync
initializeSync();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style="light" />
      <SafeAreaProvider>
        <NavigationContainer theme={DarkTheme}>
          <Tab.Navigator
            screenOptions={{
              headerShown: false,
              tabBarActiveTintColor: COLORS.primary,
              tabBarInactiveTintColor: COLORS.muted,
              tabBarStyle: {
                backgroundColor: COLORS.card,
                borderTopColor: COLORS.border,
              },
            }}
          >
            <Tab.Screen
              name="Home"
              component={HomeScreen}
              options={{
                tabBarIcon: ({ color, size }) => <Home color={color} size={size} />,
                tabBarLabel: 'Início'
              }}
            />
            <Tab.Screen
              name="Expenses"
              component={ExpensesScreen}
              options={{
                tabBarIcon: ({ color, size }) => <Wallet color={color} size={size} />,
                tabBarLabel: 'Despesas'
              }}
            />
            <Tab.Screen
              name="Reports"
              component={ReportsScreen}
              options={{
                tabBarIcon: ({ color, size }) => <FileText color={color} size={size} />,
                tabBarLabel: 'Relatórios'
              }}
            />
            <Tab.Screen
              name="Settings"
              component={SettingsScreen}
              options={{
                tabBarIcon: ({ color, size }) => <SettingsIcon color={color} size={size} />,
                tabBarLabel: 'Definições'
              }}
            />
          </Tab.Navigator>
        </NavigationContainer>
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}
