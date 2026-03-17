import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { DEFAULT_ENVELOPES } from '../constants/defaultEnvelopes';
import { useSettingsStore } from './settingsStore';

const STORAGE_KEYS = {
  BUDGETS: '@budgets',
  TRANSACTIONS: '@transactions',
  CURRENT_MONTH: '@currentMonth',
  IS_PREMIUM: '@isPremium',
  AUTO_ROLLOVER_ENVELOPE: '@autoRolloverEnvelope',
};

export const useBudgetStore = create((set, get) => ({
  currentMonth: new Date().toISOString().slice(0, 7),
  monthlyBudgets: {},
  transactions: {},
  isPremium: false,
  autoRolloverEnvelope: true,
  sortOrder: 'default',

  initStore: async () => {
  console.log('initStore: Début du chargement...');
  await Promise.all([
    get().loadBudgets(),
    get().loadTransactions(),
    get().loadCurrentMonth(),
    get().loadPremiumStatus(),
    get().loadAutoRolloverEnvelope(),
  ]);

// // 👇 TEMPORAIRE - à supprimer après le test
//   await AsyncStorage.setItem('@currentMonth', '2026-03');
//   await get().loadCurrentMonth();

// // 👇 TEMPORAIRE
// const realMonth = '2026-04';
 
 const realMonth = new Date().toISOString().slice(0, 7);
  const { currentMonth, autoRolloverEnvelope, monthlyBudgets } = get();

  console.log('🔍 initStore - Mois stocké:', currentMonth, '| Mois réel:', realMonth);

  if (autoRolloverEnvelope && realMonth > currentMonth && monthlyBudgets[currentMonth]) {
    // ✅ On vérifie que le budget du mois existe avant de rollover
    console.log('📅 Changement de mois détecté, rollover automatique...');
    let month = currentMonth;
    while (month < realMonth) {
      await get().rolloverToNextMonth();
      month = get().currentMonth;
    }
    console.log('✅ Rollover automatique terminé vers', realMonth);
  } else {
    await get().initializeMonth();
  }

  console.log('initStore: Chargement terminé');
},

  // ===== CHARGEMENT INITIAL =====
  
  loadBudgets: async () => {
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEYS.BUDGETS);
      if (saved) {
        set({ monthlyBudgets: JSON.parse(saved) });
        console.log('✅ Budgets chargés');
      }
    } catch (error) {
      console.error('❌ Erreur chargement budgets:', error);
    }
  },

  loadTransactions: async () => {
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
      if (saved) {
        set({ transactions: JSON.parse(saved) });
        console.log('✅ Transactions chargées');
      }
    } catch (error) {
      console.error('❌ Erreur chargement transactions:', error);
    }
  },

  loadCurrentMonth: async () => {
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEYS.CURRENT_MONTH);
      if (saved) {
        set({ currentMonth: saved });
        console.log('✅ Mois actuel chargé:', saved);
      }
    } catch (error) {
      console.error('❌ Erreur chargement mois actuel:', error);
    }
  },

  loadPremiumStatus: async () => {
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEYS.IS_PREMIUM);
      if (saved !== null) {
        set({ isPremium: JSON.parse(saved) });
        console.log('✅ Statut Premium chargé:', saved);
      }
    } catch (error) {
      console.error('❌ Erreur chargement statut Premium:', error);
    }
  },

  loadAutoRolloverEnvelope: async () => {
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEYS.AUTO_ROLLOVER_ENVELOPE);
      if (saved !== null) {
        set({ autoRolloverEnvelope: JSON.parse(saved) });
        console.log('✅ Auto-rollover chargé:', saved);
      }
    } catch (error) {
      console.error('❌ Erreur chargement auto-rollover:', error);
    }
  },

  // ===== SAUVEGARDE =====
  
  saveBudgets: async () => {
    try {
      const { monthlyBudgets } = get();
      await AsyncStorage.setItem(STORAGE_KEYS.BUDGETS, JSON.stringify(monthlyBudgets));
      console.log('✅ Budgets sauvegardés');
    } catch (error) {
      console.error('❌ Erreur sauvegarde budgets:', error);
    }
  },

  saveTransactions: async () => {
    try {
      const { transactions } = get();
      await AsyncStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
      console.log('✅ Transactions sauvegardées');
    } catch (error) {
      console.error('❌ Erreur sauvegarde transactions:', error);
    }
  },

  saveCurrentMonth: async () => {
    try {
      const { currentMonth } = get();
      await AsyncStorage.setItem(STORAGE_KEYS.CURRENT_MONTH, currentMonth);
      console.log('✅ Mois actuel sauvegardé:', currentMonth);
    } catch (error) {
      console.error('❌ Erreur sauvegarde mois actuel:', error);
    }
  },

  savePremiumStatus: async () => {
    try {
      const { isPremium } = get();
      await AsyncStorage.setItem(STORAGE_KEYS.IS_PREMIUM, JSON.stringify(isPremium));
      console.log('✅ Statut Premium sauvegardé:', isPremium);
    } catch (error) {
      console.error('❌ Erreur sauvegarde statut Premium:', error);
    }
  },

  saveAutoRolloverEnvelope: async () => {
    try {
      const { autoRolloverEnvelope } = get();
      await AsyncStorage.setItem(STORAGE_KEYS.AUTO_ROLLOVER_ENVELOPE, JSON.stringify(autoRolloverEnvelope));
      console.log('✅ Auto-rollover sauvegardé:', autoRolloverEnvelope);
    } catch (error) {
      console.error('❌ Erreur sauvegarde auto-rollover:', error);
    }
  },

  // ===== MIGRATION DES DONNÉES =====
  
  migrateOldData: async () => {
    try {
      const { monthlyBudgets, transactions } = get();
      let needsMigration = false;
      const migratedBudgets = { ...monthlyBudgets };
      const migratedTransactions = { ...transactions };
      
      const idMapping = {};
      
      Object.keys(migratedBudgets).forEach(monthKey => {
        const budget = migratedBudgets[monthKey];
        
        budget.envelopes = budget.envelopes.map((env, index) => {
          const oldId = env.id;
          
          if (env.id.includes(monthKey)) {
            needsMigration = true;
            
            const newId = env.isDefault 
              ? `env-${index}` 
              : `custom-${env.createdAt ? new Date(env.createdAt).getTime() : Date.now()}-${index}`;
            
            idMapping[oldId] = newId;
            
            return {
              ...env,
              id: newId,
              oldId: oldId,
            };
          }
          return env;
        });
      });
      
      if (needsMigration && Object.keys(idMapping).length > 0) {
        Object.keys(migratedTransactions).forEach(monthKey => {
          if (migratedTransactions[monthKey]) {
            migratedTransactions[monthKey] = migratedTransactions[monthKey].map(txn => {
              if (idMapping[txn.envelopeId]) {
                return {
                  ...txn,
                  envelopeId: idMapping[txn.envelopeId],
                  oldEnvelopeId: txn.envelopeId,
                };
              }
              return txn;
            });
          }
        });
      }
      
      if (needsMigration) {
        console.log('🔄 Migration des données en cours...');
        console.log('📊 IDs migrés:', Object.keys(idMapping).length);
        
        set({ 
          monthlyBudgets: migratedBudgets,
          transactions: migratedTransactions 
        });
        
        await get().saveBudgets();
        await get().saveTransactions();
        
        console.log('✅ Migration terminée avec succès');
      } else {
        console.log('✅ Aucune migration nécessaire');
      }
    } catch (error) {
      console.error('❌ Erreur lors de la migration:', error);
    }
  },

  // ===== PREMIUM =====
  
  setPremium: async (status) => {
    set({ isPremium: status });
    await get().savePremiumStatus();
  },

  setAutoRolloverEnvelope: async (status) => {
    set({ autoRolloverEnvelope: status });
    await get().saveAutoRolloverEnvelope();
  },

  // ===== INITIALISATION MOIS + ROLLOVER AUTO =====

  initializeMonth: async () => {
  const realMonth = new Date().toISOString().slice(0, 7);
  const { currentMonth, monthlyBudgets, autoRolloverEnvelope } = get();
  
  console.log('🔍 initializeMonth - Mois stocké:', currentMonth, '| Mois réel:', realMonth);
  
  // ═══ CAS 1 : Changement de mois détecté ═══
  if (realMonth > currentMonth && autoRolloverEnvelope) {
    console.log('📅 CHANGEMENT DE MOIS DÉTECTÉ ! Rollover automatique...');
    
    // Trouver le dernier mois connu
 const allMonths = Object.keys(monthlyBudgets).sort();
const lastKnownMonth = allMonths.filter(m => m <= currentMonth).pop() 
  || allMonths[0]; // 👈 fallback sur le plus ancien mois dispo

console.log('📅 Dernier mois connu:', lastKnownMonth);

if (!lastKnownMonth) {
  // Vrai premier lancement, aucun mois du tout
  set({ currentMonth: realMonth });
  await get().saveCurrentMonth();
  return;
}
    
    const updatedBudgets = { ...monthlyBudgets };
    let month = lastKnownMonth;
    
    while (month < realMonth) {
      const budget = updatedBudgets[month];
      
      if (budget) {
        const date = new Date(month + '-01');
        date.setMonth(date.getMonth() + 1);
        const nextMonth = date.toISOString().slice(0, 7);
        
        console.log(`🔄 Rollover ${month} → ${nextMonth}`);
        
        const nextEnvelopes = budget.envelopes.map((env) => ({
          ...env,
          id: env.id,
          allocatedAmount: env.rolloverEnabled 
            ? env.allocatedAmount + Math.max(0, env.remainingAmount)
            : env.allocatedAmount,
          spentAmount: 0,
          remainingAmount: env.rolloverEnabled 
            ? env.allocatedAmount + Math.max(0, env.remainingAmount)
            : env.allocatedAmount,
        }));
        
        // 👇 LOGS pour vérifier les montants
        nextEnvelopes.forEach(env => {
          console.log(`📊 ${env.name} → alloué: ${env.allocatedAmount}€ | restant: ${env.remainingAmount}€`);
        });
        
        updatedBudgets[nextMonth] = {
          id: nextMonth,
          month: nextMonth,
          totalBudget: nextEnvelopes.reduce((sum, env) => sum + env.allocatedAmount, 0),
          envelopes: nextEnvelopes,
          createdAt: new Date().toISOString(),
        };
      }
      
      const date = new Date(month + '-01');
      date.setMonth(date.getMonth() + 1);
      month = date.toISOString().slice(0, 7);
    }
    
    set({ 
      currentMonth: realMonth,
      monthlyBudgets: { ...updatedBudgets }
    });
    
    await get().saveBudgets();
    await get().saveCurrentMonth();
    
    console.log('✅ Rollover terminé, mois actuel:', realMonth);
    return;
  }
  
  // ═══ CAS 2 : Mois actuel n'existe pas (1ère utilisation) ═══
  if (!monthlyBudgets[currentMonth]) {
    console.log('🆕 Premier mois, création...');
    
    const newBudget = {
      id: currentMonth,
      month: currentMonth,
      totalBudget: 0,
      envelopes: DEFAULT_ENVELOPES.map((env, index) => ({
        ...env,
        id: `env-${index}`,
        allocatedAmount: 0,
        spentAmount: 0,
        remainingAmount: 0,
        rolloverEnabled: true,
      })),
      createdAt: new Date().toISOString(),
    };
    
    set({
      monthlyBudgets: {
        ...monthlyBudgets,
        [currentMonth]: newBudget,
      },
    });
    
    await get().saveBudgets();
    console.log('✅ Premier mois créé:', currentMonth);
    return;
  }
  
  console.log('✅ Mois actuel déjà existant, rien à faire');
},
  
//   initializeMonth: async () => {
//     const realMonth = new Date().toISOString().slice(0, 7);
//     const { currentMonth, monthlyBudgets, autoRolloverEnvelope } = get();
    
//     console.log('🔍 initializeMonth - Mois stocké:', currentMonth, '| Mois réel:', realMonth);
    
//     // ═══ CAS 1 : Changement de mois détecté ═══
//     if (realMonth > currentMonth && autoRolloverEnvelope) {
//       console.log('📅 CHANGEMENT DE MOIS DÉTECTÉ ! Rollover automatique...');
      
//       // Boucle pour gérer plusieurs mois (ex: 3 mois sans ouvrir l'app)
//       let month = currentMonth;
//       while (month < realMonth) {
//         const budget = monthlyBudgets[month];
        
//         if (budget) {
//           // Calculer le mois suivant
//           const date = new Date(month + '-01');
//           date.setMonth(date.getMonth() + 1);
//           const nextMonth = date.toISOString().slice(0, 7);
          
//           console.log(`🔄 Rollover ${month} → ${nextMonth}`);
          
//           // Créer les enveloppes avec rollover
//           const nextEnvelopes = budget.envelopes.map((env) => ({
//             ...env,
//             id: env.id,
//             allocatedAmount: env.rolloverEnabled 
//               ? env.allocatedAmount + Math.max(0, env.remainingAmount)
//               : env.allocatedAmount,
//             spentAmount: 0,
//             remainingAmount: env.rolloverEnabled 
//               ? env.allocatedAmount + Math.max(0, env.remainingAmount)
//               : env.allocatedAmount,
//           }));

//           // 👇 AJOUTE CES LOGS
// nextEnvelopes.forEach(env => {
//   console.log(`📊 ${env.name} → alloué: ${env.allocatedAmount}€ | restant: ${env.remainingAmount}€`);
// });
          
//           const nextBudget = {
//             id: nextMonth,
//             month: nextMonth,
//             totalBudget: nextEnvelopes.reduce((sum, env) => sum + env.allocatedAmount, 0),
//             envelopes: nextEnvelopes,
//             createdAt: new Date().toISOString(),
//           };
          
//           // Ajouter le nouveau mois
//           monthlyBudgets[nextMonth] = nextBudget;
//         }
        
//         // Passer au mois suivant
//         const date = new Date(month + '-01');
//         date.setMonth(date.getMonth() + 1);
//         month = date.toISOString().slice(0, 7);
//       }
      
//       // Mettre à jour le mois actuel au mois réel
//       set({ 
//         currentMonth: realMonth,
//         monthlyBudgets: { ...monthlyBudgets }
//       });
      
//       await get().saveBudgets();
//       await get().saveCurrentMonth();
      
//       console.log('✅ Rollover terminé, mois actuel:', realMonth);
//       return;
//     }
    
//     // ═══ CAS 2 : Mois actuel n'existe pas (1ère utilisation) ═══
//     if (!monthlyBudgets[currentMonth]) {
//       console.log('🆕 Premier mois, création...');
      
//       const newBudget = {
//         id: currentMonth,
//         month: currentMonth,
//         totalBudget: 0,
//         envelopes: DEFAULT_ENVELOPES.map((env, index) => ({
//           ...env,
//           id: `env-${index}`,
//           allocatedAmount: 0,
//           spentAmount: 0,
//           remainingAmount: 0,
//           rolloverEnabled: true,
//         })),
//         createdAt: new Date().toISOString(),
//       };
      
//       set({
//         monthlyBudgets: {
//           ...monthlyBudgets,
//           [currentMonth]: newBudget,
//         },
//       });
      
//       await get().saveBudgets();
//       console.log('✅ Premier mois créé:', currentMonth);
//       return;
//     }
    
//     console.log('✅ Mois actuel déjà existant, rien à faire');
//   },

  // ===== NAVIGATION MOIS =====
  
  setCurrentMonth: async (monthString) => {
    set({ currentMonth: monthString });
    await get().saveCurrentMonth();
  },

  goToPreviousMonth: async () => {
    const { currentMonth, monthlyBudgets, isPremium } = get();
    
    const allMonths = Object.keys(monthlyBudgets).sort();
    const currentIndex = allMonths.indexOf(currentMonth);
    
    if (!isPremium) {
      const availableMonths = allMonths.slice(-3);
      const currentIndexInAvailable = availableMonths.indexOf(currentMonth);
      
      if (currentIndexInAvailable > 0) {
        set({ currentMonth: availableMonths[currentIndexInAvailable - 1] });
        await get().saveCurrentMonth();
        return { success: true };
      } else {
        return { success: false, message: 'Version premium requise pour accéder à plus d\'historique' };
      }
    }
    
    if (currentIndex > 0) {
      set({ currentMonth: allMonths[currentIndex - 1] });
      await get().saveCurrentMonth();
      return { success: true };
    }
    
    return { success: false, message: 'Vous êtes au premier mois' };
  },

  goToNextMonth: async () => {
    const { currentMonth, monthlyBudgets, isPremium } = get();
    const today = new Date().toISOString().slice(0, 7);

    const [year, month] = currentMonth.split('-').map(Number);
    let nextYear = year;
    let nextMonthNum = month + 1;
    if (nextMonthNum > 12) {
      nextMonthNum = 1;
      nextYear += 1;
    }
    const nextMonth = `${nextYear}-${String(nextMonthNum).padStart(2, '0')}`;

    if (monthlyBudgets[nextMonth]) {
      set({ currentMonth: nextMonth });
      await get().saveCurrentMonth();
      return { success: true };
    }

    if (!isPremium) {
      if (nextMonth > today) {
        return { 
          success: false, 
          message: 'Version premium requise pour planifier les mois futurs.' 
        };
      }
    }

    const currentBudget = monthlyBudgets[currentMonth];
    if (!currentBudget) {
      return { success: false, message: 'Budget actuel introuvable' };
    }

    const nextBudget = {
      id: nextMonth,
      month: nextMonth,
      totalBudget: 0,
      envelopes: currentBudget.envelopes.map((env) => ({
        ...env,
        id: env.id,
        allocatedAmount: 0,
        spentAmount: 0,
        remainingAmount: 0,
      })),
      createdAt: new Date().toISOString(),
    };

    set({
      currentMonth: nextMonth,
      monthlyBudgets: {
        ...monthlyBudgets,
        [nextMonth]: nextBudget,
      },
    });

    await get().saveBudgets();
    await get().saveCurrentMonth();
    return { success: true };
  },

  goToCurrentMonth: async () => {
    const today = new Date().toISOString().slice(0, 7);
    set({ currentMonth: today });
    await get().saveCurrentMonth();
    await get().initializeMonth();
  },

  getAvailableMonths: () => {
    const { monthlyBudgets, isPremium } = get();
    const allMonths = Object.keys(monthlyBudgets).sort().reverse();
    
    return isPremium ? allMonths : allMonths.slice(0, 3);
  },

  // ===== ENVELOPPES =====
  
  addCustomEnvelope: async (name, icon, color) => {
    try {
      const { currentMonth, monthlyBudgets, isPremium } = get();
      const currentBudget = monthlyBudgets[currentMonth];
      
      const { autoRolloverButton } = useSettingsStore.getState();
      
      const customEnvelopes = currentBudget.envelopes.filter(e => !e.isDefault);
      if (!isPremium && customEnvelopes.length >= 3) {
        return { success: false, message: 'Version premium requise' };
      }
      
      const newEnvelope = {
        id: `custom-${Date.now()}`,
        name,
        icon,
        color,
        isDefault: false,
        allocatedAmount: 0,
        spentAmount: 0,
        remainingAmount: 0,
        rolloverEnabled: autoRolloverButton,
        createdAt: new Date().toISOString(),
      };
      
      const updatedBudget = {
        ...currentBudget,
        envelopes: [...currentBudget.envelopes, newEnvelope],
      };
      
      set({
        monthlyBudgets: {
          ...monthlyBudgets,
          [currentMonth]: updatedBudget,
        },
      });
      
      await get().saveBudgets();
      return { success: true };
    } catch (error) {
      console.error('❌ Erreur ajout enveloppe:', error);
      return { success: false, message: 'Erreur lors de l\'ajout' };
    }
  },

  deleteEnvelope: async (envelopeId) => {
    try {
      const { currentMonth, monthlyBudgets, transactions } = get();
      const currentBudget = monthlyBudgets[currentMonth];
      
      const monthTransactions = transactions[currentMonth] || [];
      const hasTransactions = monthTransactions.some(txn => txn.envelopeId === envelopeId);
      
      if (hasTransactions) {
        return { 
          success: false, 
          message: 'Impossible de supprimer une enveloppe avec des transactions. Supprimez d\'abord les transactions.' 
        };
      }
      
      const updatedEnvelopes = currentBudget.envelopes.filter(
        e => e.id !== envelopeId || e.isDefault
      );
      
      const updatedBudget = {
        ...currentBudget,
        envelopes: updatedEnvelopes,
      };
      
      set({
        monthlyBudgets: {
          ...monthlyBudgets,
          [currentMonth]: updatedBudget,
        },
      });
      
      await get().saveBudgets();
      return { success: true };
    } catch (error) {
      console.error('❌ Erreur suppression enveloppe:', error);
      return { success: false, message: 'Erreur lors de la suppression' };
    }
  },

  updateEnvelope: async (envelopeId, name, icon, color) => {
    try {
      const { currentMonth, monthlyBudgets } = get();
      const currentBudget = monthlyBudgets[currentMonth];
      
      const updatedEnvelopes = currentBudget.envelopes.map(env => {
        if (env.id === envelopeId) {
          return { ...env, name, icon, color };
        }
        return env;
      });
      
      const updatedBudget = {
        ...currentBudget,
        envelopes: updatedEnvelopes,
      };
      
      set({
        monthlyBudgets: {
          ...monthlyBudgets,
          [currentMonth]: updatedBudget,
        },
      });
      
      await get().saveBudgets();
      return { success: true };
    } catch (error) {
      console.error('❌ Erreur modification enveloppe:', error);
      return { success: false };
    }
  },

  toggleEnvelopeRollover: async (envelopeId) => {
    try {
      const { currentMonth, monthlyBudgets } = get();
      const currentBudget = monthlyBudgets[currentMonth];
      
      const updatedEnvelopes = currentBudget.envelopes.map(env => {
        if (env.id === envelopeId) {
          return { ...env, rolloverEnabled: !env.rolloverEnabled };
        }
        return env;
      });
      
      const updatedBudget = {
        ...currentBudget,
        envelopes: updatedEnvelopes,
      };
      
      set({
        monthlyBudgets: {
          ...monthlyBudgets,
          [currentMonth]: updatedBudget,
        },
      });
      
      await get().saveBudgets();
    } catch (error) {
      console.error('❌ Erreur toggle rollover:', error);
    }
  },

  allocateToEnvelope: async (envelopeId, amount) => {
    try {
      const { currentMonth, monthlyBudgets } = get();
      const currentBudget = monthlyBudgets[currentMonth];
      
      const updatedEnvelopes = currentBudget.envelopes.map(env => {
        if (env.id === envelopeId) {
          return {
            ...env,
            allocatedAmount: amount,
            remainingAmount: amount - env.spentAmount,
          };
        }
        return env;
      });
      
      const totalBudget = updatedEnvelopes.reduce(
        (sum, env) => sum + env.allocatedAmount, 
        0
      );
      
      const updatedBudget = {
        ...currentBudget,
        envelopes: updatedEnvelopes,
        totalBudget,
      };
      
      set({
        monthlyBudgets: {
          ...monthlyBudgets,
          [currentMonth]: updatedBudget,
        },
      });
      
      await get().saveBudgets();
    } catch (error) {
      console.error('❌ Erreur allocation:', error);
    }
  },

  // ===== TRANSACTIONS =====
  
  addExpense: async (envelopeId, amount, description, dateTransaction) => {
    try {
      const { currentMonth, monthlyBudgets, transactions } = get();
      const currentBudget = monthlyBudgets[currentMonth];
      
      const newTransaction = {
        id: `txn-${Date.now()}`,
        envelopeId: envelopeId,
        amount: amount,
        description: description,
        // date: new Date().toISOString(),
        date: dateTransaction,
        type: 'expense',
      };
      
      const monthTransactions = transactions[currentMonth] || [];
      set({
        transactions: {
          ...transactions,
          [currentMonth]: [...monthTransactions, newTransaction],
        },
      });
      
      const updatedEnvelopes = currentBudget.envelopes.map(env => {
        if (env.id === envelopeId) {
          return {
            ...env,
            spentAmount: env.spentAmount + amount,
            remainingAmount: env.allocatedAmount - (env.spentAmount + amount),
          };
        }
        return env;
      });
      
      const updatedBudget = {
        ...currentBudget,
        envelopes: updatedEnvelopes,
      };
      
      set({
        monthlyBudgets: {
          ...monthlyBudgets,
          [currentMonth]: updatedBudget,
        },
      });
      
      await get().saveBudgets();
      await get().saveTransactions();
    } catch (error) {
      console.error('❌ Erreur ajout dépense:', error);
    }
  },

  deleteExpense: async (transactionId, envelopeId, amount) => {
    try {
      const { currentMonth, monthlyBudgets, transactions } = get();
      const currentBudget = monthlyBudgets[currentMonth];

      if (!currentBudget) return;

      const monthTransactions = transactions[currentMonth] || [];
      const updatedTransactions = monthTransactions.filter(txn => txn.id !== transactionId);

      const updatedEnvelopes = currentBudget.envelopes.map(env => {
        if (env.id === envelopeId) {
          const newSpentAmount = env.spentAmount - amount;
          return {
            ...env,
            spentAmount: newSpentAmount,
            remainingAmount: env.allocatedAmount - newSpentAmount,
          };
        }
        return env;
      });

      const updatedBudget = {
        ...currentBudget,
        envelopes: updatedEnvelopes,
      };

      set({
        transactions: {
          ...transactions,
          [currentMonth]: updatedTransactions,
        },
        monthlyBudgets: {
          ...monthlyBudgets,
          [currentMonth]: updatedBudget,
        },
      });

      await get().saveBudgets();
      await get().saveTransactions();
    } catch (error) {
      console.error('❌ Erreur suppression dépense:', error);
    }
  },

  // Dans la section TRANSACTIONS, après deleteExpense

updateExpense: async (transactionId, envelopeId, newAmount, newDescription, newDate) => {
  try {
    const { currentMonth, monthlyBudgets, transactions } = get();
    const currentBudget = monthlyBudgets[currentMonth];
    const monthTransactions = transactions[currentMonth] || [];

    // Trouver l'ancienne transaction
    const oldTransaction = monthTransactions.find(txn => txn.id === transactionId);
    if (!oldTransaction) {
      console.error('❌ Transaction introuvable');
      return;
    }

    const oldEnvelopeId = oldTransaction.envelopeId;
    const oldAmount = oldTransaction.amount;

    // Mettre à jour la transaction
    const updatedTransactions = monthTransactions.map(txn => {
      if (txn.id === transactionId) {
        return {
          ...txn,
          envelopeId: envelopeId,
          amount: newAmount,
          description: newDescription,
          date: newDate,
        };
      }
      return txn;
    });

    // Mettre à jour les enveloppes
    const updatedEnvelopes = currentBudget.envelopes.map(env => {
      // Retirer le montant de l'ancienne enveloppe
      if (env.id === oldEnvelopeId) {
        const newSpent = env.spentAmount - oldAmount;
        return {
          ...env,
          spentAmount: newSpent,
          remainingAmount: env.allocatedAmount - newSpent,
        };
      }
      // Ajouter le montant à la nouvelle enveloppe
      if (env.id === envelopeId) {
        const newSpent = env.spentAmount + newAmount;
        return {
          ...env,
          spentAmount: newSpent,
          remainingAmount: env.allocatedAmount - newSpent,
        };
      }
      return env;
    });

    const updatedBudget = {
      ...currentBudget,
      envelopes: updatedEnvelopes,
    };

    set({
      transactions: {
        ...transactions,
        [currentMonth]: updatedTransactions,
      },
      monthlyBudgets: {
        ...monthlyBudgets,
        [currentMonth]: updatedBudget,
      },
    });

    await get().saveBudgets();
    await get().saveTransactions();
    
    console.log('✅ Transaction modifiée');
  } catch (error) {
    console.error('❌ Erreur modification transaction:', error);
  }
},

  rolloverToNextMonth: async () => {
  try {
    const { currentMonth, monthlyBudgets } = get();
    const currentBudget = monthlyBudgets[currentMonth];
    
    console.log('🔄 [ROLLOVER] Mois actuel:', currentMonth);
    
    // ✅ Calcul manuel du mois suivant (plus fiable)
    const [year, month] = currentMonth.split('-').map(Number);
    let nextYear = year;
    let nextMonthNum = month + 1;
    
    if (nextMonthNum > 12) {
      nextMonthNum = 1;
      nextYear += 1;
    }
    
    const nextMonth = `${nextYear}-${String(nextMonthNum).padStart(2, '0')}`;
    console.log('🔄 [ROLLOVER] Mois suivant calculé:', nextMonth);
    
    const nextEnvelopes = currentBudget.envelopes.map((env) => ({
      ...env,
      id: env.id,
      allocatedAmount: env.rolloverEnabled 
        ? env.allocatedAmount + Math.max(0, env.remainingAmount)
        : env.allocatedAmount,
      spentAmount: 0,
      remainingAmount: env.rolloverEnabled 
        ? env.allocatedAmount + Math.max(0, env.remainingAmount)
        : env.allocatedAmount,
      rolloverEnabled: env.rolloverEnabled,
    }));
    
    console.log('🔄 [ROLLOVER] Nombre d\'enveloppes:', nextEnvelopes.length);
    nextEnvelopes.forEach(env => {
  console.log(`📊 ${env.name} → alloué: ${env.allocatedAmount}€ | restant: ${env.remainingAmount}€`);
});
    
    const nextBudget = {
      id: nextMonth,
      month: nextMonth,
      totalBudget: nextEnvelopes.reduce((sum, env) => sum + env.allocatedAmount, 0),
      envelopes: nextEnvelopes,
      createdAt: new Date().toISOString(),
    };
    
    console.log('🔄 [ROLLOVER] Budget total du mois suivant:', nextBudget.totalBudget);
    
    set({
      currentMonth: nextMonth,
      monthlyBudgets: {
        ...monthlyBudgets,
        [nextMonth]: nextBudget,
      },
    });
    
    console.log('🔄 [ROLLOVER] État mis à jour dans le store');
    
    await get().saveBudgets();
    console.log('🔄 [ROLLOVER] Budgets sauvegardés');
    
    await get().saveCurrentMonth();
    console.log('🔄 [ROLLOVER] Mois actuel sauvegardé');
    
    console.log('✅ Rollover manuel effectué vers', nextMonth);
  } catch (error) {
    console.error('❌ Erreur rollover:', error);
  }
},

  // ===== RESET =====
  
  resetStore: async () => {
    console.log('RESET EFFECTUE')
    set({
      monthlyBudgets: {},
      transactions: {},
      currentMonth: new Date().toISOString().slice(0, 7),
    });
    console.log("TOUT A DU SE PASSER")
    await get().initializeMonth();
  },

  setSortOrder: (order) => set({ sortOrder: order }),
  
  // Optionnel : Toggle directement dans le store
  toggleSortOrder: () => set((state) => ({ 
    sortOrder: state.sortOrder === 'default' ? 'alphabetical' : 'default' 
  })),
}));
