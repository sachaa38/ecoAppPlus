// import { StatusBar } from 'expo-status-bar';
// import React, { useEffect, useRef, useState } from 'react';
// import { ActivityIndicator, View } from 'react-native';
// import { ThemeProvider } from '../contexts/ThemeContext';
// import '../i18n';
// import AppNavigator from '../navigation/AppNavigator';
// import { useBudgetStore } from '../store/budgetStore';
// import { useSettingsStore } from '../store/settingsStore';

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
//   // Module non disponible (ex: web, simulateur sans Play Store)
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
//           // On continue quand même avec les valeurs par défaut
//         }

//         try {
//   await useBudgetStore.getState().initStore();
//   console.log('✅ Store initialisé');
// } catch (e) {
//   console.error('❌ Erreur initialisation store:', e);
// }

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

//         // ← Charge le statut Premium local EN PREMIER (cache offline)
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

//         // ─── 3. REVENUECAT ─────────────────────────────────────────────
//         // Séparé du reste car nécessite internet
//         try {
//           await configurePurchases();
//           console.log('✅ RevenueCat configuré');

//           // Vérifie le vrai statut en ligne et écrase le cache local
//           const isPremiumOnline = await checkPremiumStatus();
//           await useBudgetStore.getState().setPremium(isPremiumOnline);
//           console.log('✅ Statut Premium vérifié en ligne:', isPremiumOnline);

//           // Écouter les changements en temps réel (ex: achat depuis un autre appareil)
//           listenerRef.current = setupPurchaseListener(async (isPremiumUpdated: boolean) => {
//             await useBudgetStore.getState().setPremium(isPremiumUpdated);
//             console.log('🔄 Statut Premium mis à jour en temps réel:', isPremiumUpdated);
//           });

//         } catch (e) {
//           // Pas de connexion ou module non disponible → on garde le cache local
//           console.warn('⚠️ RevenueCat indisponible, statut Premium local conservé');
//         }

//         // ─── 4. MIGRATION ──────────────────────────────────────────────
//         try {
//           await useBudgetStore.getState().migrateOldData();
//           console.log('✅ Migration vérifiée');
//         } catch (e) {
//           console.error('❌ Erreur migration:', e);
//           // Non bloquant
//         }

//         // ─── 5. INITIALISATION DU MOIS ─────────────────────────────────
//         try {
//           await useBudgetStore.getState().initializeMonth();
//           console.log('✅ Mois initialisé');
//         } catch (e) {
//           console.error('❌ Erreur initialisation mois:', e);
//         }

//         console.log('✅✅✅ Application prête !');

//       } catch (error) {
//         // Erreur fatale inattendue
//         console.error('❌ Erreur critique lors de l\'initialisation:', error);
//       } finally {
//         // Toujours enlever le loading, même en cas d'erreur
//         setIsLoading(false);
//       }
//     };

//     initApp();

//     // Cleanup du listener quand le composant est démonté
//     return () => {
//       if (listenerRef.current?.remove) {
//         listenerRef.current.remove();
//         console.log('🧹 Listener RevenueCat supprimé');
//       }
//     };
//   }, []);

//   // ─── ÉCRAN DE CHARGEMENT ─────────────────────────────────────────────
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

//   // ─── APP PRINCIPALE ──────────────────────────────────────────────────
//   return (
//     <ThemeProvider>
//       <StatusBar style="light" />
//       <AppNavigator />
//     </ThemeProvider>
//   );
// }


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

try {
  const purchases = require('../config/purchases');
  configurePurchases = purchases.configurePurchases;
  checkPremiumStatus = purchases.checkPremiumStatus;
  setupPurchaseListener = purchases.setupPurchaseListener;
} catch (e) {
  console.warn('⚠️ Module purchases non disponible');
  configurePurchases = async () => {};
  checkPremiumStatus = async () => false;
  setupPurchaseListener = () => null;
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
          console.log('✅ RevenueCat configuré');

          const isPremiumOnline = await checkPremiumStatus();
          await useBudgetStore.getState().setPremium(isPremiumOnline);
          console.log('✅ Statut Premium vérifié en ligne:', isPremiumOnline);

          listenerRef.current = setupPurchaseListener(async (isPremiumUpdated: boolean) => {
            await useBudgetStore.getState().setPremium(isPremiumUpdated);
            console.log('🔄 Statut Premium mis à jour en temps réel:', isPremiumUpdated);
          });

        } catch (e) {
          console.warn('⚠️ RevenueCat indisponible, statut Premium local conservé');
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