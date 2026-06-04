import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Importation des écrans
import DashboardScreen from '../screens/DashboardScreen';
import SettingsScreen from '../screens/SettingsScreen';
import StatsScreen from '../screens/StatsScreen';
import TransactionsScreen from '../screens/TransactionsScreen';

// Écrans modaux et secondaires
import { useTheme } from '../contexts/ThemeContext';
import AboutScreen from "../screens/AboutScreen";
import AddEnvelopeScreen from '../screens/AddEnvelopeScreen';
import AddExpenseScreen from '../screens/AddExpenseScreen';
import AdvancedStatsScreen from '../screens/AdvancedStatsScreen';
import AllocateBudgetScreen from '../screens/AllocateBudgetScreen';
import BudgetAllocationScreen from '../screens/BudgetAllocationScreen';
import BudgetHistoryScreen from '../screens/BudgetHistoryScreen';
import CurrencyScreen from '../screens/CurrencyScreen';
import EditEnvelopeScreen from '../screens/EditEnvelopeScreen';
import EditExpenseScreen from '../screens/EditExpenseScreen';
import EnvelopeDetailsScreen from '../screens/EnvelopeDetailsScreen';
import MonthDetailScreen from '../screens/MonthDetailScreen';
import MonthHistoryScreen from '../screens/MonthHistoryScreen';
import MonthStartScreen from "../screens/MonthStartScreen";
import PremiumScreen from '../screens/PremiumScreen';
import PrivacyScreen from "../screens/PrivacyScreen";
import ProfileScreen from '../screens/ProfileScreen';
import SecurityScreen from "../screens/SecurityScreen";
import TermsScreen from "../screens/TermsScreen";
import ThemeCustomizationScreen from '../screens/ThemeCustomizationScreen';

 
const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Navigation par onglets (écrans principaux)
function MainTabs() {
  const theme = useTheme();
  const insets = useSafeAreaInsets(); // ✅ Récupère les marges sûres

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          switch (route.name) {
            case 'Dashboard':
              iconName = focused ? 'home' : 'home-outline';
              break;
            case 'Enveloppes':
              iconName = focused ? 'wallet' : 'wallet-outline';
              break;
            case 'Transactions':
              iconName = focused ? 'list' : 'list-outline';
              break;
            case 'Statistiques':
              iconName = focused ? 'stats-chart' : 'stats-chart-outline';
              break;
            case 'Paramètres':
              iconName = focused ? 'settings' : 'settings-outline';
              break;
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textSecondary,
        tabBarStyle: {
          backgroundColor: theme.backgroundCard,
          borderTopColor: theme.divider,
          borderTopWidth: 1,
          // ✅ Hauteur adaptative selon l'appareil
          height: 60 + insets.bottom,
          // ✅ Padding adaptatif pour que les icônes ne soient pas cachées
          paddingBottom: insets.bottom > 0 ? insets.bottom : 5,
          paddingTop: 5,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
        headerShown: false,
      })}
    >
      <Tab.Screen 
        name="Dashboard" 
        component={DashboardScreen}
        options={{ title: 'Accueil' }}
      />
      {/* <Tab.Screen 
        name="Enveloppes" 
        component={EnvelopesScreen}
        options={{ title: 'Enveloppes' }}
      /> */}
      <Tab.Screen 
        name="Transactions" 
        component={TransactionsScreen}
        options={{ title: 'Transactions' }}
      />
      <Tab.Screen 
        name="Statistiques" 
        component={StatsScreen}
        options={{ title: 'Stats' }}
      />
      <Tab.Screen 
        name="Paramètres" 
        component={SettingsScreen}
        options={{ title: 'Réglages' }}
      />
    </Tab.Navigator>
  );
}

// Navigation principale (Stack) - SANS NavigationContainer
export default function AppNavigator() {
  const theme = useTheme();
  
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: theme.isDark ? theme.backgroundCard : theme.primary,
        },
        headerTintColor: theme.isDark ? theme.text : '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
        headerShadowVisible: false,
      }}
    >
      {/* Écrans principaux avec tabs */}
      <Stack.Screen 
        name="MainTabs" 
        component={MainTabs}
        options={{ headerShown: false }}
      />
      
      {/* Écrans modaux et secondaires */}
      <Stack.Screen 
        name="AddEnvelope" 
        component={AddEnvelopeScreen}
        options={{ 
          title: 'Nouvelle Enveloppe',
          presentation: 'modal',
        }}
      />
      
      <Stack.Screen 
        name="EditEnvelope" 
        component={EditEnvelopeScreen}
        options={{ 
          title: 'Modifier Enveloppe',
          presentation: 'modal',
        }}
      />
      
      <Stack.Screen 
        name="AddExpense" 
        component={AddExpenseScreen}
        options={{ 
          title: 'Ajouter une Dépense',
          presentation: 'modal',
        }}
      />
      
      <Stack.Screen 
        name="AllocateBudget" 
        component={AllocateBudgetScreen}
        options={{ 
          title: 'Définir Budget',
          presentation: 'modal',
        }}
      />
      
      <Stack.Screen 
        name="EnvelopeDetails" 
        component={EnvelopeDetailsScreen}
        options={{ 
          title: 'Détails Enveloppe',
        }}
      />
      
      <Stack.Screen 
        name="Premium" 
        component={PremiumScreen}
        options={{ 
          title: 'Version Premium',
          presentation: 'modal',
        }}
      />
      
      <Stack.Screen 
        name="MonthHistory" 
        component={MonthHistoryScreen}
        options={{ 
          title: 'Historique Mensuel',
        }}
      />

      <Stack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: 'Profil'
        }}
      />
      
      <Stack.Screen
        name="Currency"
        component={CurrencyScreen}
        options={{
          title: 'Devise'
        }}
      />

      <Stack.Screen 
        name="ThemeCustomization" 
        component={ThemeCustomizationScreen}
        options={{ 
          title: 'Personnaliser le thème',
        }}
      />
      
      <Stack.Screen 
        name="AdvancedStats" 
        component={AdvancedStatsScreen}
        options={{ 
          headerShown: false,
        }}
      />

      <Stack.Screen 
        name="MonthlyHistory" 
        component={MonthHistoryScreen}
        options={{ 
          headerShown: false,
        }}
      />

      <Stack.Screen 
        name="Security" 
        component={SecurityScreen}
        options={{ title: 'Sécurité et confidentialité' }}
      />

      <Stack.Screen 
        name="MonthStart" 
        component={MonthStartScreen}
        options={{ title: 'Début du mois' }}
      />

      <Stack.Screen 
        name="About" 
        component={AboutScreen}
        options={{ title: 'À propos' }}
      />

      <Stack.Screen 
        name="Terms" 
        component={TermsScreen}
        options={{ title: 'Conditions d\'utilisation' }}
      />

      <Stack.Screen 
        name="Privacy" 
        component={PrivacyScreen}
        options={{ title: 'Politique de confidentialité' }}
      />

      <Stack.Screen
        name="MonthDetail"
        component={MonthDetailScreen}
        options={({ route }) => ({
          title: 'Détail du mois',
          headerBackTitle: 'Retour',
        })}
      />

      <Stack.Screen 
      name="EditExpense" 
      component={EditExpenseScreen}
      options={{ 
        title: 'Modifier la Dépense',
        presentation: 'modal',
      }}
    />
    <Stack.Screen
  name="BudgetAllocation"
  component={BudgetAllocationScreen}
  options={{ title: 'Allouer le budget' }}
/>
    <Stack.Screen
      name="BudgetHistory"
      component={BudgetHistoryScreen}
      options={{ title: 'Historique des budgets' }}
    />
    </Stack.Navigator>
  );
}