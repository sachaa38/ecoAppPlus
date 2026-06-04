import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from '../contexts/ThemeContext';
import '../i18n';
import AppNavigator from '../navigation/AppNavigator';
import { useBudgetStore } from '../store/budgetStore';
import { useSettingsStore } from '../store/settingsStore';

let configurePurchases: () => Promise<void>;
let checkPremiumStatus: () => Promise<boolean>;
let setupPurchaseListener: (cb: (isPremium: boolean) => void) => { remove?: () => void } | null;
let identifyUser: (email: string) => Promise<void>;

try {
  const purchases = require('../config/purchases');
  configurePurchases = purchases.configurePurchases;
  checkPremiumStatus = purchases.checkPremiumStatus;
  setupPurchaseListener = purchases.setupPurchaseListener;
  identifyUser = purchases.identifyUser;
} catch (e) {
  console.warn('⚠️ Module purchases non disponible');
  configurePurchases = async () => {};
  checkPremiumStatus = async () => false;
  setupPurchaseListener = () => null;
  identifyUser = async () => {};
}

export default function RootLayout() {
  const [isLoading, setIsLoading] = useState(true);
  const listenerRef = useRef<{ remove?: () => void } | null>(null);

  useEffect(() => {
    const initApp = async () => {
      console.log('🚀 Démarrage de l\'application...');

      try {
        // ─── 1. SETTINGS ───────────────────────────────────────────────
        try {
          await useSettingsStore.getState().loadSettings();
          console.log('✅ Settings chargés');
        } catch (e) {
          console.error('❌ Erreur chargement settings:', e);
        }

        // ─── 2. BUDGET STORE ───────────────────────────────────────────
        try {
          await useBudgetStore.getState().initStore();
          console.log('✅ Store initialisé');
        } catch (e) {
          console.error('❌ Erreur initialisation store:', e);
        }

        // ─── 3. REVENUECAT ─────────────────────────────────────────────
try {
  await configurePurchases();

  // Si l'utilisateur a déjà un email enregistré, on l'identifie dans RevenueCat
  const savedEmail = useSettingsStore.getState().userEmail;
  if (savedEmail) {
    await identifyUser(savedEmail);
  }

  const isPremiumOnline = await checkPremiumStatus();

  // En prod, RevenueCat fait autorité. En dev, le flag local l'emporte sur false pour garder le premium dev.
  const isPremiumLocal = useBudgetStore.getState().isPremium;
  const finalStatus = __DEV__ ? (isPremiumOnline || isPremiumLocal) : isPremiumOnline;

  await useBudgetStore.getState().setPremium(finalStatus);
  console.log('✅ Statut Premium:', finalStatus, '(online:', isPremiumOnline, '/ local:', isPremiumLocal, ')');

  listenerRef.current = setupPurchaseListener(async (isPremiumUpdated: boolean) => {
    await useBudgetStore.getState().setPremium(isPremiumUpdated);
  });

} catch (e) {
  // ✅ En cas d'échec réseau, garder explicitement le statut local
  const isPremiumLocal = useBudgetStore.getState().isPremium;
  console.warn('⚠️ RevenueCat indisponible, statut local conservé:', isPremiumLocal);
  // Pas besoin de setPremium, il est déjà chargé par initStore
}

        console.log('✅✅✅ Application prête !');

      } catch (error) {
        console.error('❌ Erreur critique lors de l\'initialisation:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initApp();

    return () => {
      if (listenerRef.current?.remove) {
        listenerRef.current.remove();
        console.log('🧹 Listener RevenueCat supprimé');
      }
    };
  }, []);

  if (isLoading) {
    return (
      <SafeAreaProvider>
      <ThemeProvider>
        <View style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: '#FFFFFF',
        }}>
          <ActivityIndicator size="large" color="#6200EE" />
        </View>
      </ThemeProvider>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>  {/* ✅ Englobe TOUT */}
    <ThemeProvider>
      <StatusBar style="light" />
      <AppNavigator />
    </ThemeProvider>
  </SafeAreaProvider>
  );
}