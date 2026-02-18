import './src/global.css'; // Import NativeWind global styles if using a global css file, 
// but standard NativeWind setup often just needs the babel plugin.
// However, if we want to use custom colors defined in CSS, we need to map them in tailwind.config.js.
// For now, we proceed without importing a css file if we rely on standard tailwind classes.

import React from 'react';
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

// Initialize sync
initializeSync();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider>
        <NavigationContainer>
          <Tab.Navigator
            screenOptions={{
              headerShown: false,
              tabBarActiveTintColor: '#000', // Adjust based on theme
              tabBarInactiveTintColor: '#666',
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
