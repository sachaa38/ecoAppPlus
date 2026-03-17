// import { StatusBar } from 'expo-status-bar';
// import React, { useEffect, useRef, useState } from 'react';
// import { ActivityIndicator, View } from 'react-native';
// import { ThemeProvider } from '../../contexts/ThemeContext';
// import '../../i18n';
// import AppNavigator from '../../navigation/AppNavigator';
// import { useBudgetStore } from '../../store/budgetStore';
// import { useSettingsStore } from '../../store/settingsStore';

// // ✅ Import avec gestion d'erreur si le module n'est pas installé
// let configurePurchases: () => Promise<void>;
// let checkPremiumStatus: () => Promise<boolean>;
// let setupPurchaseListener: (cb: (isPremium: boolean) => void) => { remove?: () => void } | null;

// try {
//   const purchases = require('../config/purchases');
//   configurePurchases = purchases.configurePurchases;
//   checkPremiumStatus = purchases.checkPremiumStatus;
//   setupPurchaseListener = purchases.setupPurchaseListener;
// } catch (e) {
//   console.warn('⚠️ Module purchases non disponible');
//   configurePurchases = async () => {};
//   checkPremiumStatus = async () => false;
//   setupPurchaseListener = () => null;
// }

// export default function RootLayout() {
//   const [isLoading, setIsLoading] = useState(true);
//   const listenerRef = useRef<{ remove?: () => void } | null>(null);

//   useEffect(() => {
//     const initApp = async () => {
//       console.log('🚀 Démarrage de l\'application...');

//       try {
//         // ─── 1. SETTINGS ───────────────────────────────────────────────
//         try {
//           await useSettingsStore.getState().loadSettings();
//           console.log('✅ Settings chargés');
//         } catch (e) {
//           console.error('❌ Erreur chargement settings:', e);
//         }

//         // ─── 2. DONNÉES BUDGET ─────────────────────────────────────────
//         try {
//           await useBudgetStore.getState().loadBudgets();
//           console.log('✅ Budgets chargés');
//         } catch (e) {
//           console.error('❌ Erreur chargement budgets:', e);
//         }

//         try {
//           await useBudgetStore.getState().loadTransactions();
//           console.log('✅ Transactions chargées');
//         } catch (e) {
//           console.error('❌ Erreur chargement transactions:', e);
//         }

//         try {
//           await useBudgetStore.getState().loadCurrentMonth();
//           console.log('✅ Mois actuel chargé');
//         } catch (e) {
//           console.error('❌ Erreur chargement mois actuel:', e);
//         }

//         try {
//           await useBudgetStore.getState().loadPremiumStatus();
//           console.log('✅ Statut Premium local chargé');
//         } catch (e) {
//           console.error('❌ Erreur chargement statut Premium:', e);
//         }

//         try {
//           await useBudgetStore.getState().loadAutoRolloverEnvelope();
//           console.log('✅ Auto-rollover chargé');
//         } catch (e) {
//           console.error('❌ Erreur chargement auto-rollover:', e);
//         }

//         // ─── 3. VÉRIFIER CHANGEMENT DE MOIS (ROLLOVER AUTO) ───────────
//         try {
//           await useBudgetStore.getState().checkAndHandleMonthChange();
//           console.log('✅ Vérification changement de mois effectuée');
//         } catch (e) {
//           console.error('❌ Erreur vérification mois:', e);
//         }

//         // ─── 4. REVENUECAT ─────────────────────────────────────────────
//         try {
//           await configurePurchases();
//           console.log('✅ RevenueCat configuré');

//           const isPremiumOnline = await checkPremiumStatus();
//           await useBudgetStore.getState().setPremium(isPremiumOnline);
//           console.log('✅ Statut Premium vérifié en ligne:', isPremiumOnline);

//           listenerRef.current = setupPurchaseListener(async (isPremiumUpdated: boolean) => {
//             await useBudgetStore.getState().setPremium(isPremiumUpdated);
//             console.log('🔄 Statut Premium mis à jour en temps réel:', isPremiumUpdated);
//           });

//         } catch (e) {
//           console.warn('⚠️ RevenueCat indisponible, statut Premium local conservé');
//         }

//         // ─── 5. MIGRATION ──────────────────────────────────────────────
//         try {
//           await useBudgetStore.getState().migrateOldData();
//           console.log('✅ Migration vérifiée');
//         } catch (e) {
//           console.error('❌ Erreur migration:', e);
//         }

//         // ─── 6. INITIALISATION DU MOIS ─────────────────────────────────
//         try {
//           await useBudgetStore.getState().initializeMonth();
//           console.log('✅ Mois initialisé');
//         } catch (e) {
//           console.error('❌ Erreur initialisation mois:', e);
//         }

//         console.log('✅✅✅ Application prête !');

//       } catch (error) {
//         console.error('❌ Erreur critique lors de l\'initialisation:', error);
//       } finally {
//         setIsLoading(false);
//       }
//     };

//     initApp();

//     return () => {
//       if (listenerRef.current?.remove) {
//         listenerRef.current.remove();
//         console.log('🧹 Listener RevenueCat supprimé');
//       }
//     };
//   }, []);

//   if (isLoading) {
//     return (
//       <ThemeProvider>
//         <View style={{
//           flex: 1,
//           justifyContent: 'center',
//           alignItems: 'center',
//           backgroundColor: '#FFFFFF',
//         }}>
//           <ActivityIndicator size="large" color="#6200EE" />
//         </View>
//       </ThemeProvider>
//     );
//   }

//   return (
//     <ThemeProvider>
//       <StatusBar style="light" />
//       <AppNavigator />
//     </ThemeProvider>
//   );
// }

import { Slot } from 'expo-router';

export default function TabsLayout() {
  return <Slot />;
}