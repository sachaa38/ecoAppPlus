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
  CLOSED_MONTHS: '@closedMonths',
  BUDGET_HISTORY: '@budgetHistory',
};

export const useBudgetStore = create((set, get) => ({
  currentMonth: new Date().toISOString().slice(0, 7),
  monthlyBudgets: {},
  transactions: {},
  isPremium: __DEV__,
  autoRolloverEnvelope: true,
  sortOrder: 'default',
  closedMonths: [], // Liste des mois clôturés ['2026-03', '2026-04']
  budgetHistory: [],

  initStore: async () => {
  console.log('initStore: Début du chargement...');
  await Promise.all([
    get().loadBudgets(),
    get().loadTransactions(),
    get().loadCurrentMonth(),
    get().loadPremiumStatus(),
    get().loadAutoRolloverEnvelope(),
    get().loadClosedMonths(),
    get().loadBudgetHistory(),
  ]);

  const realMonth = new Date().toISOString().slice(0, 7);
  const { currentMonth } = get();

  if (realMonth !== currentMonth) {
    set({ currentMonth: realMonth });
    await get().saveCurrentMonth();
  }
  await get().initializeMonth();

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

// ===== SYSTEME DE CALCUL FIXE ET STABLE =====
  calculateRolloverAmount: (allocated, remaining, mode) => {
    const currentAllocated = allocated || 0;
    const currentRemaining = remaining || 0;

    switch (mode) {
      case 'remaining':
        return currentRemaining; // Uniquement le solde restant
      case 'budget':
        return currentAllocated; // Uniquement le budget initial de base
      case 'both':
        return currentRemaining; // Solde restant, pénalité incluse si déficit
      case 'none':
      default:
        return 0; // Repart à zéro absolu
    }
  },

  // ===== INITIALISATION MOIS + ROLLOVER AUTO =====

  // initializeMonth: async () => {
  //   const realMonth = new Date().toISOString().slice(0, 7);
  //   const { currentMonth, monthlyBudgets, transactions, autoRolloverEnvelope } = get();
    
  //   console.log('🔍 initializeMonth - Mois stocké:', currentMonth, '| Mois réel:', realMonth);
    
    // ═══ CAS 1 : Changement de mois détecté ═══
    // if (realMonth > currentMonth && autoRolloverEnvelope) {
    //   console.log('📅 CHANGEMENT DE MOIS DÉTECTÉ ! Rollover automatique...');
      
    //   // Trouver le dernier mois connu
    //   const allMonths = Object.keys(monthlyBudgets).sort();
    //   const lastKnownMonth = allMonths.filter(m => m <= currentMonth).pop() 
    //     || allMonths[0];

    //   console.log('📅 Dernier mois connu:', lastKnownMonth);

    //   if (!lastKnownMonth) {
    //     // Vrai premier lancement, aucun mois du tout
    //     set({ currentMonth: realMonth });
    //     await get().saveCurrentMonth();
    //     return;
    //   }
      
    //   const updatedBudgets = { ...monthlyBudgets };
    //   let month = lastKnownMonth;
      
    //   while (month < realMonth) {
    //     const budget = updatedBudgets[month];
        
    //     if (budget) {
    //       const date = new Date(month + '-01');
    //       date.setMonth(date.getMonth() + 1);
    //       const nextMonth = date.toISOString().slice(0, 7);
          
    //       console.log(`🔄 Rollover ${month} → ${nextMonth}`);
          
    //       // ✅ Si le mois suivant existe déjà (planifié à l'avance)
    //       if (updatedBudgets[nextMonth]) {
    //         console.log(`📋 Le mois ${nextMonth} existe déjà (planifié), ajout du rollover...`);
            
    //         const existingBudget = updatedBudgets[nextMonth];
    //         const monthTransactions = transactions[nextMonth] || [];
            
    //         const updatedEnvelopesWithRollover = budget.envelopes.map((env) => {
    //           // Trouver l'enveloppe correspondante dans le mois planifié
    //           const existingEnv = existingBudget.envelopes.find(e => e.id === env.id);
              
    //           if (!existingEnv) {
    //             // L'enveloppe n'existe pas dans le mois planifié, créer normalement
    //             return {
    //               ...env,
    //               id: env.id,
    //               allocatedAmount: env.rolloverEnabled 
    //                 ? env.allocatedAmount + Math.max(0, env.remainingAmount)
    //                 : env.allocatedAmount,
    //               spentAmount: 0,
    //               remainingAmount: env.rolloverEnabled 
    //                 ? env.allocatedAmount + Math.max(0, env.remainingAmount)
    //                 : env.allocatedAmount,
    //             };
    //           }
              
    //           // ✅ Ajouter le rollover au montant déjà planifié
    //           const rolloverAmount = env.rolloverEnabled ? Math.max(0, env.remainingAmount) : 0;
    //           const newAllocated = existingEnv.allocatedAmount + rolloverAmount;
              
    //           // Recalculer avec les transactions existantes
    //           const envTransactions = monthTransactions.filter(txn => txn.envelopeId === env.id);
    //           const spentAmount = envTransactions.reduce((sum, txn) => sum + txn.amount, 0);
              
    //           console.log(`💰 ${env.name}: Planifié ${existingEnv.allocatedAmount}€ + Rollover ${rolloverAmount}€ = ${newAllocated}€`);
              
    //           return {
    //             ...existingEnv,
    //             allocatedAmount: newAllocated,
    //             spentAmount,
    //             remainingAmount: newAllocated - spentAmount,
    //             rolloverEnabled: env.rolloverEnabled, // Garder le paramètre du mois actuel
    //           };
    //         });
            
    //         updatedBudgets[nextMonth] = {
    //           ...existingBudget,
    //           totalBudget: updatedEnvelopesWithRollover.reduce((sum, env) => sum + env.allocatedAmount, 0),
    //           envelopes: updatedEnvelopesWithRollover,
    //         };
    //       } else {
    //         // ✅ Mois suivant n'existe pas, créer avec rollover normal
    //         console.log(`🔄 Rollover ${month} → ${nextMonth}`);
            
    //         const nextEnvelopes = budget.envelopes.map((env) => ({
    //           ...env,
    //           id: env.id,
    //           allocatedAmount: env.rolloverEnabled 
    //             ? env.allocatedAmount + Math.max(0, env.remainingAmount)
    //             : env.allocatedAmount,
    //           spentAmount: 0,
    //           remainingAmount: env.rolloverEnabled 
    //             ? env.allocatedAmount + Math.max(0, env.remainingAmount)
    //             : env.allocatedAmount,
    //         }));
            
    //         updatedBudgets[nextMonth] = {
    //           id: nextMonth,
    //           month: nextMonth,
    //           totalBudget: nextEnvelopes.reduce((sum, env) => sum + env.allocatedAmount, 0),
    //           envelopes: nextEnvelopes,
    //           createdAt: new Date().toISOString(),
    //         };
    //       }
          
    //       // Logs pour vérifier les montants
    //       updatedBudgets[nextMonth].envelopes.forEach(env => {
    //         console.log(`📊 ${env.name} → alloué: ${env.allocatedAmount}€ | dépensé: ${env.spentAmount}€ | restant: ${env.remainingAmount}€`);
    //       });
    //     }
        
    //     const date = new Date(month + '-01');
    //     date.setMonth(date.getMonth() + 1);
    //     month = date.toISOString().slice(0, 7);
    //   }

  
  
  // ===== NAVIGATION MOIS =====
  
  // setCurrentMonth: async (monthString) => {
  //   set({ currentMonth: monthString });
  //   await get().saveCurrentMonth();
  // },

  // goToPreviousMonth: async () => {
  //   const { currentMonth, monthlyBudgets, isPremium } = get();
    
  //   const allMonths = Object.keys(monthlyBudgets).sort();
  //   const currentIndex = allMonths.indexOf(currentMonth);
    
  //   if (!isPremium) {
  //     const availableMonths = allMonths.slice(-3);
  //     const currentIndexInAvailable = availableMonths.indexOf(currentMonth);
      
  //     if (currentIndexInAvailable > 0) {
  //       set({ currentMonth: availableMonths[currentIndexInAvailable - 1] });
  //       await get().saveCurrentMonth();
  //       return { success: true };
  //     } else {
  //       return { success: false, message: 'Version premium requise pour accéder à plus d\'historique' };
  //     }
  //   }
    
  //   if (currentIndex > 0) {
  //     set({ currentMonth: allMonths[currentIndex - 1] });
  //     await get().saveCurrentMonth();
  //     return { success: true };
  //   }
    
  //   return { success: false, message: 'Vous êtes au premier mois' };
  // },


  // goToNextMonth: async () => {
  //   const { currentMonth, monthlyBudgets, isPremium } = get();
  //   const today = new Date().toISOString().slice(0, 7);

 initializeMonth: async () => {
    const { currentMonth, monthlyBudgets } = get();

    if (!monthlyBudgets[currentMonth]) {
      // Trouver le mois précédent le plus récent pour hériter des paramètres
      const previousMonth = Object.keys(monthlyBudgets)
        .filter(m => m < currentMonth)
        .sort()
        .reverse()[0];

      const sourceEnvelopes = previousMonth
        ? monthlyBudgets[previousMonth].envelopes.map((env) => ({
            ...env,
            allocatedAmount: 0,
            spentAmount: 0,
            remainingAmount: 0,
          }))
        : DEFAULT_ENVELOPES.map((env, index) => ({
            ...env,
            id: `env-${index}`,
            allocatedAmount: 0,
            spentAmount: 0,
            remainingAmount: 0,
            rolloverMode: 'both',
          }));

      const newBudget = {
        id: currentMonth,
        month: currentMonth,
        totalBudget: 0,
        envelopes: sourceEnvelopes,
        createdAt: new Date().toISOString(),
      };

      set({ monthlyBudgets: { ...monthlyBudgets, [currentMonth]: newBudget } });
      await get().saveBudgets();
    }
  },
  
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
      await get().addBudgetHistoryEntry({
        type: 'envelope_added',
        month: currentMonth,
        envelopeId: newEnvelope.id,
        envelopeName: name,
        envelopeIcon: icon,
        envelopeColor: color,
        oldAmount: null,
        newAmount: 0,
      });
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
      
      const envelopeToDelete = currentBudget.envelopes.find(e => e.id === envelopeId);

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
      if (envelopeToDelete) {
        await get().addBudgetHistoryEntry({
          type: 'envelope_deleted',
          month: currentMonth,
          envelopeId: envelopeId,
          envelopeName: envelopeToDelete.name,
          envelopeIcon: envelopeToDelete.icon,
          envelopeColor: envelopeToDelete.color,
          oldAmount: envelopeToDelete.allocatedAmount,
          newAmount: null,
        });
      }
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

  // ===== CHANGEMENT DE MODE DE REPORT DEPUIS L'UI =====
  setEnvelopeRolloverMode: async (envelopeId, mode) => {
    try {
      const { currentMonth, monthlyBudgets } = get();
      const currentBudget = monthlyBudgets[currentMonth];
      
      const updatedEnvelopes = currentBudget.envelopes.map(env => {
        if (env.id === envelopeId) {
          return { ...env, rolloverMode: mode };
        }
        return env;
      });
      
      const updatedBudget = { ...currentBudget, envelopes: updatedEnvelopes };
      
      set({
        monthlyBudgets: { ...monthlyBudgets, [currentMonth]: updatedBudget },
      });
      
      await get().saveBudgets();
      console.log(`✅ Mode rollover mis à jour pour ${envelopeId} : ${mode}`);
    } catch (error) {
      console.error('❌ Erreur modification mode rollover:', error);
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

  // // ===== TRANSACTIONS =====
  
  addExpense: async (envelopeId, amount, description, dateTransaction) => {
    try {
      const { monthlyBudgets, transactions } = get();
      const _d = new Date(dateTransaction);
    const transactionMonth = `${_d.getFullYear()}-${String(_d.getMonth() + 1).padStart(2, '0')}`;
      const targetBudget = monthlyBudgets[transactionMonth];

      if (!targetBudget) {
        return { success: false, message: 'Aucun budget trouvé pour ce mois' };
      }

      const newTransaction = {
        id: `txn-${Date.now()}`,
        envelopeId: envelopeId,
        amount: amount,
        description: description,
        date: dateTransaction,
        type: 'expense',
      };

      const monthTransactions = transactions[transactionMonth] || [];
      set({
        transactions: {
          ...transactions,
          [transactionMonth]: [...monthTransactions, newTransaction],
        },
      });

      const updatedEnvelopes = targetBudget.envelopes.map(env => {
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
        ...targetBudget,
        envelopes: updatedEnvelopes,
      };

      set({
        monthlyBudgets: {
          ...monthlyBudgets,
          [transactionMonth]: updatedBudget,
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

  updateExpense: async (transactionId, envelopeId, newAmount, newDescription, newDate) => {
    try {
      const { monthlyBudgets, transactions } = get();

      // Chercher la transaction dans tous les mois
      let oldMonth = null;
      let oldTransaction = null;
      for (const [month, txns] of Object.entries(transactions)) {
        const found = txns.find(txn => txn.id === transactionId);
        if (found) { oldMonth = month; oldTransaction = found; break; }
      }

      if (!oldTransaction) {
        console.error('❌ Transaction introuvable');
        return;
      }

      const oldEnvelopeId = oldTransaction.envelopeId;
      const oldAmount = oldTransaction.amount;

      // Dériver le nouveau mois en heure locale
      const _d = new Date(newDate);
      const newMonth = `${_d.getFullYear()}-${String(_d.getMonth() + 1).padStart(2, '0')}`;

      const updatedTransaction = {
        ...oldTransaction,
        envelopeId,
        amount: newAmount,
        description: newDescription,
        date: newDate,
      };

      let updatedTransactions = { ...transactions };
      let updatedMonthlyBudgets = { ...monthlyBudgets };

      if (oldMonth === newMonth) {
        // Même mois — mise à jour sur place
        updatedTransactions[oldMonth] = transactions[oldMonth].map(txn =>
          txn.id === transactionId ? updatedTransaction : txn
        );

        const budget = monthlyBudgets[oldMonth];
        if (budget) {
          updatedMonthlyBudgets[oldMonth] = {
            ...budget,
            envelopes: budget.envelopes.map(env => {
              if (env.id === oldEnvelopeId && oldEnvelopeId === envelopeId) {
                const newSpent = env.spentAmount + (newAmount - oldAmount);
                return { ...env, spentAmount: newSpent, remainingAmount: env.allocatedAmount - newSpent };
              }
              if (env.id === oldEnvelopeId && oldEnvelopeId !== envelopeId) {
                const newSpent = env.spentAmount - oldAmount;
                return { ...env, spentAmount: newSpent, remainingAmount: env.allocatedAmount - newSpent };
              }
              if (env.id === envelopeId && oldEnvelopeId !== envelopeId) {
                const newSpent = env.spentAmount + newAmount;
                return { ...env, spentAmount: newSpent, remainingAmount: env.allocatedAmount - newSpent };
              }
              return env;
            }),
          };
        }
      } else {
        // Mois différent — déplacer la transaction
        updatedTransactions[oldMonth] = (transactions[oldMonth] || []).filter(txn => txn.id !== transactionId);
        updatedTransactions[newMonth] = [...(transactions[newMonth] || []), updatedTransaction];

        // Soustraire du mois source
        const oldBudget = monthlyBudgets[oldMonth];
        if (oldBudget) {
          updatedMonthlyBudgets[oldMonth] = {
            ...oldBudget,
            envelopes: oldBudget.envelopes.map(env => {
              if (env.id === oldEnvelopeId) {
                const newSpent = env.spentAmount - oldAmount;
                return { ...env, spentAmount: newSpent, remainingAmount: env.allocatedAmount - newSpent };
              }
              return env;
            }),
          };
        }

        // Ajouter au mois destination
        const newBudget = monthlyBudgets[newMonth];
        if (newBudget) {
          updatedMonthlyBudgets[newMonth] = {
            ...newBudget,
            envelopes: newBudget.envelopes.map(env => {
              if (env.id === envelopeId) {
                const newSpent = env.spentAmount + newAmount;
                return { ...env, spentAmount: newSpent, remainingAmount: env.allocatedAmount - newSpent };
              }
              return env;
            }),
          };
        }
      }

      set({ transactions: updatedTransactions, monthlyBudgets: updatedMonthlyBudgets });

      await get().saveBudgets();
      await get().saveTransactions();
      console.log('✅ Transaction modifiée');
    } catch (error) {
      console.error('❌ Erreur modification transaction:', error);
    }
  },
  

//  rolloverToNextMonth: async () => {
//   try {
//     const { currentMonth, monthlyBudgets, transactions, closedMonths } = get(); // ✅ Tout récupérer en une fois
    
//     // ✅ Vérifier si déjà clôturé
//     if (closedMonths.includes(currentMonth)) {
//       console.log('⚠️ Mois déjà clôturé, rollover ignoré');
//       return { success: false, message: 'Ce mois est déjà clôturé' };
//     }
    
//     const currentBudget = monthlyBudgets[currentMonth];
//     console.log('🔄 [ROLLOVER] Mois actuel:', currentMonth);
    
//     // ✅ Calcul manuel du mois suivant
//     const [year, month] = currentMonth.split('-').map(Number);
//     let nextYear = year;
//     let nextMonthNum = month + 1;
    
//     if (nextMonthNum > 12) {
//       nextMonthNum = 1;
//       nextYear += 1;
//     }
    
//     const nextMonth = `${nextYear}-${String(nextMonthNum).padStart(2, '0')}`;
//     console.log('🔄 [ROLLOVER] Mois suivant calculé:', nextMonth);
    
    // ✅ Si le mois existe déjà (planifié), ajouter le rollover
    // if (monthlyBudgets[nextMonth]) {
    //   console.log('📋 Le mois', nextMonth, 'existe déjà (planifié), ajout du rollover...');
      
    //   const existingBudget = monthlyBudgets[nextMonth];
    //   const monthTransactions = transactions[nextMonth] || [];
      
    //   const updatedEnvelopesWithRollover = currentBudget.envelopes.map((env) => {
    //     const existingEnv = existingBudget.envelopes.find(e => e.id === env.id);
        
    //     if (!existingEnv) {
    //       // L'enveloppe n'existe pas dans le mois planifié
    //       return {
    //         ...env,
    //         id: env.id,
    //         allocatedAmount: env.rolloverEnabled 
    //           ? env.allocatedAmount + Math.max(0, env.remainingAmount)
    //           : env.allocatedAmount,
    //         spentAmount: 0,
    //         remainingAmount: env.rolloverEnabled 
    //           ? env.allocatedAmount + Math.max(0, env.remainingAmount)
    //           : env.allocatedAmount,
    //         rolloverEnabled: env.rolloverEnabled,
    //       };
    //     }
        
    //     // ✅ Ajouter le rollover au montant planifié
    //     const rolloverAmount = env.rolloverEnabled ? Math.max(0, env.remainingAmount) : 0;
    //     const newAllocated = existingEnv.allocatedAmount + rolloverAmount;
        
    //     // Recalculer avec les transactions
    //     const envTransactions = monthTransactions.filter(txn => txn.envelopeId === env.id);
    //     const spentAmount = envTransactions.reduce((sum, txn) => sum + txn.amount, 0);
        
    //     console.log(`💰 ${env.name}: Planifié ${existingEnv.allocatedAmount}€ + Rollover ${rolloverAmount}€ = ${newAllocated}€`);
        
    //     return {
    //       ...existingEnv,
    //       allocatedAmount: newAllocated,
    //       spentAmount,
    //       remainingAmount: newAllocated - spentAmount,
    //       rolloverEnabled: env.rolloverEnabled,
    //     };
    //   });
      
    //   const nextBudget = {
    //     ...existingBudget,
    //     totalBudget: updatedEnvelopesWithRollover.reduce((sum, env) => sum + env.allocatedAmount, 0),
    //     envelopes: updatedEnvelopesWithRollover,
    //   };
      
    //   console.log('🔄 [ROLLOVER] Budget total:', nextBudget.totalBudget);
      
    //   set({
    //     currentMonth: nextMonth,
    //     monthlyBudgets: {
    //       ...monthlyBudgets,
    //       [nextMonth]: nextBudget,
    //     },
    //   });
    // } else {
    //   // ✅ Mois n'existe pas, créer avec rollover normal
    //   const nextEnvelopes = currentBudget.envelopes.map((env) => ({
    //     ...env,
    //     id: env.id,
    //     allocatedAmount: env.rolloverEnabled 
    //       ? env.allocatedAmount + Math.max(0, env.remainingAmount)
    //       : env.allocatedAmount,
    //     spentAmount: 0,
    //     remainingAmount: env.rolloverEnabled 
    //       ? env.allocatedAmount + Math.max(0, env.remainingAmount)
    //       : env.allocatedAmount,
    //     rolloverEnabled: env.rolloverEnabled,
    //   }));
      
    //   console.log('🔄 [ROLLOVER] Création nouveau mois');
      
    //   const nextBudget = {
    //     id: nextMonth,
    //     month: nextMonth,
    //     totalBudget: nextEnvelopes.reduce((sum, env) => sum + env.allocatedAmount, 0),
    //     envelopes: nextEnvelopes,
    //     createdAt: new Date().toISOString(),
    //   };
      
    //   set({
    //     currentMonth: nextMonth,
    //     monthlyBudgets: {
    //       ...monthlyBudgets,
    //       [nextMonth]: nextBudget,
    //     },
    //   });
    // }

    // ✅ Si le mois existe déjà (planifié), ajouter le rollover
    // if (updatedBudgets[nextMonth]) {
    //   console.log('📋 Le mois', nextMonth, 'existe déjà (planifié), ajout du rollover...');
      
    //   const existingBudget = updatedBudgets[nextMonth];
    //   const monthTransactions = transactions[nextMonth] || [];
      
    //   // 🔄 REMPLACEMENT ICI
    //   const updatedEnvelopesWithRollover = currentBudget.envelopes.map((env) => {
    //     const existingEnv = existingBudget.envelopes.find(e => e.id === env.id);
    //     const mode = env.rolloverMode || (env.rolloverEnabled ? 'both' : 'none');
    //     const addedAmount = get().calculateRolloverAmount(env, mode);

    //     if (!existingEnv) {
    //       return {
    //         ...env,
    //         id: env.id,
    //         allocatedAmount: addedAmount,
    //         spentAmount: 0,
    //         remainingAmount: addedAmount,
    //         rolloverMode: mode,
    //       };
    //     }
        
    //     const newAllocated = existingEnv.allocatedAmount + addedAmount;
    //     const envTransactions = monthTransactions.filter(txn => txn.envelopeId === env.id);
    //     const spentAmount = envTransactions.reduce((sum, txn) => sum + txn.amount, 0);
        
    //     return {
    //       ...existingEnv,
    //       allocatedAmount: newAllocated,
    //       spentAmount,
    //       remainingAmount: newAllocated - spentAmount,
    //       rolloverMode: mode,
    //     };
    //   });
      
    //   updatedBudgets[nextMonth] = {
    //     ...existingBudget,
    //     totalBudget: updatedEnvelopesWithRollover.reduce((sum, env) => sum + env.allocatedAmount, 0),
    //     envelopes: updatedEnvelopesWithRollover,
    //   };
    // } else {
    //   // 🔄 REMPLACEMENT ICI
    //   const nextEnvelopes = currentBudget.envelopes.map((env) => {
    //     const mode = env.rolloverMode || (env.rolloverEnabled ? 'both' : 'none');
    //     const addedAmount = get().calculateRolloverAmount(env, mode);
    //     return {
    //       ...env,
    //       id: env.id,
    //       allocatedAmount: addedAmount,
    //       spentAmount: 0,
    //       remainingAmount: addedAmount,
    //       rolloverMode: mode,
    //     };
    //   });
      
    //   updatedBudgets[nextMonth] = {
    //     id: nextMonth,
    //     month: nextMonth,
    //     totalBudget: nextEnvelopes.reduce((sum, env) => sum + env.allocatedAmount, 0),
    //     envelopes: nextEnvelopes,
    //     createdAt: new Date().toISOString(),
    //   };
    // }
    
    // ✅ Clôturer le mois après rollover réussi
//     await get().closeMonth(currentMonth);
    
//     await get().saveBudgets();
//     await get().saveCurrentMonth();
    
//     console.log('✅ Rollover terminé et mois clôturé:', currentMonth);
//     return { success: true };
//   } catch (error) {
//     console.error('❌ Erreur rollover:', error);
//     return { success: false, error: error.message };
//   }
// },
rolloverToNextMonth: async () => {
    try {
      const { currentMonth, monthlyBudgets, transactions, closedMonths } = get();
      
      if (closedMonths && closedMonths.includes(currentMonth)) {
        console.log('⚠️ Mois déjà clôturé, rollover ignoré');
        return { success: false, message: 'Ce mois est déjà clôturé' };
      }
      
      const currentBudget = monthlyBudgets[currentMonth];
      if (!currentBudget) {
        return { success: false, message: "Aucun budget pour le mois actuel" };
      }

      const [year, month] = currentMonth.split('-').map(Number);
      let nextYear = year;
      let nextMonthNum = month + 1;
      if (nextMonthNum > 12) {
        nextMonthNum = 1;
        nextYear += 1;
      }
      const nextMonth = `${nextYear}-${String(nextMonthNum).padStart(2, '0')}`;
      
      const updatedBudgets = { ...monthlyBudgets };
      
      if (updatedBudgets[nextMonth]) {
        const existingBudget = updatedBudgets[nextMonth];
        const monthTransactions = transactions[nextMonth] || [];
        
        const updatedEnvelopesWithRollover = currentBudget.envelopes.map((env) => {
          const existingEnv = existingBudget.envelopes.find(e => e.id === env.id);
          const mode = env.rolloverMode || (env.rolloverEnabled ? 'both' : 'none');
          
          // Nouveau calcul propre
          const nextAllocatedAmount = get().calculateRolloverAmount(env.allocatedAmount, env.remainingAmount, mode);
          
          const envTransactions = monthTransactions.filter(txn => txn.envelopeId === env.id);
          const spentAmount = envTransactions.reduce((sum, txn) => sum + txn.amount, 0);
          
          return {
            ...(existingEnv || env),
            allocatedAmount: Math.max(0, nextAllocatedAmount),
            spentAmount,
            remainingAmount: Math.max(0, nextAllocatedAmount) - spentAmount,
            rolloverMode: mode,
          };
        });
        
        updatedBudgets[nextMonth] = {
          ...existingBudget,
          totalBudget: updatedEnvelopesWithRollover.reduce((sum, env) => sum + env.allocatedAmount, 0),
          envelopes: updatedEnvelopesWithRollover,
        };
      } else {
        const nextEnvelopes = currentBudget.envelopes.map((env) => {
          const mode = env.rolloverMode || (env.rolloverEnabled ? 'both' : 'none');
          const nextAllocatedAmount = get().calculateRolloverAmount(env.allocatedAmount, env.remainingAmount, mode);

          return {
            ...env,
            id: env.id,
            allocatedAmount: Math.max(0, nextAllocatedAmount),
            spentAmount: 0,
            remainingAmount: Math.max(0, nextAllocatedAmount),
            rolloverMode: mode,
          };
        });
        
        updatedBudgets[nextMonth] = {
          id: nextMonth,
          month: nextMonth,
          totalBudget: nextEnvelopes.reduce((sum, env) => sum + env.allocatedAmount, 0),
          envelopes: nextEnvelopes,
          createdAt: new Date().toISOString(),
        };
      }
      
      set({
        currentMonth: nextMonth,
        monthlyBudgets: updatedBudgets,
      });
      
      if (get().closeMonth) {
        await get().closeMonth(currentMonth);
      }
      
      await get().saveBudgets();
      await get().saveCurrentMonth();
      
      return { success: true };
    } catch (error) {
      console.error('❌ Erreur rollover manuel:', error);
      return { success: false, error: error.message };
    }
  },

  // ===== RESET =====

  resetStore: async () => {
  console.log('RESET EFFECTUE');
  set({
    monthlyBudgets: {},
    transactions: {},
    currentMonth: new Date().toISOString().slice(0, 7),
    closedMonths: [],
    budgetHistory: [],
    // ✅ NE PAS toucher isPremium ici
  });
  await get().initializeMonth();
},
  
  // resetStore: async () => {
  //   console.log('RESET EFFECTUE');
  //   set({
  //     monthlyBudgets: {},
  //     transactions: {},
  //     currentMonth: new Date().toISOString().slice(0, 7),
  //     closedMonths: []

  //   });
  //   console.log("TOUT A DU SE PASSER");
  //   await get().initializeMonth();
  // },

  setSortOrder: (order) => set({ sortOrder: order }),
  
  toggleSortOrder: () => set((state) => ({ 
    sortOrder: state.sortOrder === 'default' ? 'alphabetical' : 'default' 
  })),

  loadClosedMonths: async () => {
  try {
    const saved = await AsyncStorage.getItem(STORAGE_KEYS.CLOSED_MONTHS);
    if (saved) {
      set({ closedMonths: JSON.parse(saved) });
      console.log('✅ Mois clôturés chargés:', saved);
    }
  } catch (error) {
    console.error('❌ Erreur chargement mois clôturés:', error);
  }
},

loadBudgetHistory: async () => {
  try {
    const saved = await AsyncStorage.getItem(STORAGE_KEYS.BUDGET_HISTORY);
    if (saved) set({ budgetHistory: JSON.parse(saved) });
  } catch (error) {
    console.error('❌ Erreur chargement historique budget:', error);
  }
},

saveBudgetHistory: async () => {
  try {
    const { budgetHistory } = get();
    await AsyncStorage.setItem(STORAGE_KEYS.BUDGET_HISTORY, JSON.stringify(budgetHistory));
  } catch (error) {
    console.error('❌ Erreur sauvegarde historique budget:', error);
  }
},

addBudgetHistoryEntry: async (entry) => {
  const { budgetHistory } = get();
  const newEntry = { id: `hist-${Date.now()}`, date: new Date().toISOString(), ...entry };
  const updated = [newEntry, ...budgetHistory].slice(0, 100);
  set({ budgetHistory: updated });
  await get().saveBudgetHistory();
},

saveClosedMonths: async () => {
  try {
    const { closedMonths } = get();
    await AsyncStorage.setItem(STORAGE_KEYS.CLOSED_MONTHS, JSON.stringify(closedMonths));
    console.log('✅ Mois clôturés sauvegardés');
  } catch (error) {
    console.error('❌ Erreur sauvegarde mois clôturés:', error);
  }
},

// closeMonth: async (month) => {
//   const { closedMonths } = get();
  
//   if (closedMonths.includes(month)) {
//     console.log('⚠️ Mois déjà clôturé:', month);
//     return { success: false, message: 'Ce mois est déjà clôturé' };
//   }
  
//   set({ closedMonths: [...closedMonths, month] });
//   await get().saveClosedMonths();
  
//   console.log('🔒 Mois clôturé:', month);
//   return { success: true };
// },

closeMonth: async (month) => {
  const { closedMonths, monthlyBudgets } = get();
  
  if (closedMonths.includes(month)) {
    console.log('⚠️ Mois déjà clôturé:', month);
    return { success: false, message: 'Ce mois est déjà clôturé' };
  }

  // 1. On récupère tous les mois existants dans l'application et on les trie chronologiquement
  const allExistingMonths = Object.keys(monthlyBudgets).sort(); // Ex: ['2026-01', '2026-02', '2026-03']

  // 2. On filtre pour trouver tous les mois antérieurs OU égaux au mois ciblé qui ne sont pas encore clôturés
  const monthsToClose = allExistingMonths.filter(m => m <= month && !closedMonths.includes(m));

  if (monthsToClose.length === 0) {
    // Sécurité au cas où, mais normalement "month" au moins sera dedans
    monthsToClose.push(month); 
  }

  console.log('🔄 [CLÔTURE MULTIPLE] Mois à clôturer en cascade :', monthsToClose);

  // 3. On fusionne les anciens mois clôturés avec la nouvelle liste (en évitant les doublons avec un Set)
  const updatedClosedMonths = Array.from(new Set([...closedMonths, ...monthsToClose]));

  // 4. On met à jour le state et on sauvegarde
  set({ closedMonths: updatedClosedMonths });
  await get().saveClosedMonths();
  
  console.log('🔒 Clôture réussie pour les mois :', monthsToClose);
  
  return { 
    success: true, 
    message: monthsToClose.length > 1 
      // Petit message personnalisé si plusieurs mois ont été verrouillés d'un coup
      ? `${monthsToClose.length} mois ont été clôturés avec succès.`
      : `Le mois de ${month} a bien été clôturé.`
  };
},

isMonthClosed: (month) => {
  const { closedMonths } = get();
  return closedMonths.includes(month);
},
// ===== MISE À JOUR ADAPTATIVE DES ENVELOPPES (Remplacer / Ajouter) =====

updateEnvelopesAllocation: async (allocationsMap) => {
  try {
    const { currentMonth, monthlyBudgets } = get();
    const currentBudget = monthlyBudgets[currentMonth];
    
    if (!currentBudget) return { success: false, message: 'Budget introuvable' };

    // 1. Mettre à jour les enveloppes du mois actuel
    const updatedEnvelopes = currentBudget.envelopes.map(env => {
      const allocation = allocationsMap[env.id];
      
      // Si aucune modification n'a été saisie pour cette enveloppe, on ne change rien
      if (!allocation || !allocation.amount) return env;

      // Nettoyer le montant (remplacer les virgules par des points)
      const inputAmount = parseFloat(allocation.amount.replace(',', '.')) || 0;
      const currentAllocated = env.allocatedAmount || 0;

      // Logique clé : On applique l'opération selon le mode choisi
      const newAllocatedAmount = allocation.mode === 'add' 
        ? currentAllocated + inputAmount 
        : inputAmount;

      return {
        ...env,
        allocatedAmount: newAllocatedAmount,
        remainingAmount: newAllocatedAmount - env.spentAmount,
      };
    });

    // 2. Recalculer le budget total du mois
    const totalBudget = updatedEnvelopes.reduce(
      (sum, env) => sum + env.allocatedAmount, 
      0
    );

    // 3. Mettre à jour le state global de Zustand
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

    // 4. Persister les données dans AsyncStorage
    await get().saveBudgets();

    // 5. Historique : une entrée par enveloppe modifiée
    const historyEntries = currentBudget.envelopes
      .filter(env => {
        const allocation = allocationsMap[env.id];
        if (!allocation || !allocation.amount) return false;
        const inputAmount = parseFloat(allocation.amount.replace(',', '.')) || 0;
        const newAmount = allocation.mode === 'add' ? (env.allocatedAmount || 0) + inputAmount : inputAmount;
        return newAmount !== (env.allocatedAmount || 0);
      })
      .map(env => {
        const allocation = allocationsMap[env.id];
        const inputAmount = parseFloat(allocation.amount.replace(',', '.')) || 0;
        const newAmount = allocation.mode === 'add' ? (env.allocatedAmount || 0) + inputAmount : inputAmount;
        return { type: 'allocation_update', month: currentMonth, envelopeId: env.id, envelopeName: env.name, envelopeIcon: env.icon, envelopeColor: env.color, oldAmount: env.allocatedAmount || 0, newAmount };
      });

    for (const entry of historyEntries) {
      await get().addBudgetHistoryEntry(entry);
    }

    return { success: true };

  } catch (error) {
    console.error('❌ Erreur lors de la mise à jour globale des enveloppes:', error);
    return { success: false, message: 'Erreur lors de la sauvegarde' };
  }


},
  applyManualRollover: async (targetMonth) => {
    try {
      const { monthlyBudgets, transactions } = get();

      const [year, month] = targetMonth.split('-').map(Number);
      let prevYear = year;
      let prevMonthNum = month - 1;
      if (prevMonthNum < 1) { prevMonthNum = 12; prevYear -= 1; }
      const sourceMonth = `${prevYear}-${String(prevMonthNum).padStart(2, '0')}`;

      const sourceBudget = monthlyBudgets[sourceMonth];
      let targetBudget = monthlyBudgets[targetMonth];

      if (!sourceBudget) return { success: false, message: 'Aucun mois précédent trouvé' };

      // Si le mois cible n'existe pas encore, le créer à partir des enveloppes sources avec 0
      if (!targetBudget) {
        targetBudget = {
          id: targetMonth,
          month: targetMonth,
          totalBudget: 0,
          envelopes: sourceBudget.envelopes.map(env => ({
            ...env,
            allocatedAmount: 0,
            spentAmount: 0,
            remainingAmount: 0,
          })),
          createdAt: new Date().toISOString(),
        };
      }

      const targetTransactions = transactions[targetMonth] || [];

      const updatedEnvelopes = targetBudget.envelopes.map((targetEnv) => {
        const sourceEnv = sourceBudget.envelopes.find(e => e.id === targetEnv.id);
        if (!sourceEnv) return targetEnv;

        const mode = sourceEnv.rolloverMode || (sourceEnv.rolloverEnabled ? 'both' : 'none');
        if (mode === 'none') return { ...targetEnv, rolloverMode: 'none' };

        const desiredRollover = get().calculateRolloverAmount(
          sourceEnv.allocatedAmount,
          sourceEnv.remainingAmount,
          mode
        );

        const previouslyApplied = (targetEnv.rolloverSource?.[sourceMonth]) ?? 0;
        const delta = desiredRollover - previouslyApplied;

        const newAllocated = Math.max(0, targetEnv.allocatedAmount + delta);

        const envTransactions = targetTransactions.filter(txn => txn.envelopeId === targetEnv.id);
        const spentAmount = envTransactions.reduce((sum, txn) => sum + txn.amount, 0);

        return {
          ...targetEnv,
          allocatedAmount: newAllocated,
          spentAmount,
          remainingAmount: newAllocated - spentAmount,
          rolloverMode: mode,
          rolloverSource: {
            ...(targetEnv.rolloverSource || {}),
            [sourceMonth]: desiredRollover,
          },
        };
      });

      const updatedBudget = {
        ...targetBudget,
        totalBudget: updatedEnvelopes.reduce((sum, env) => sum + env.allocatedAmount, 0),
        envelopes: updatedEnvelopes,
      };

      set({ monthlyBudgets: { ...monthlyBudgets, [targetMonth]: updatedBudget } });
      await get().saveBudgets();

      console.log(`✅ Report manuel appliqué de ${sourceMonth} vers ${targetMonth}`);
      return { success: true, sourceMonth };

    } catch (error) {
      console.error('❌ Erreur report manuel:', error);
      return { success: false, error: error.message };
    }
  },

  toggleHideEnvelope: (month, envelopeId) => {
  set((state) => {
    const currentMonthBudget = state.monthlyBudgets[month];
    if (!currentMonthBudget) return {};

    const updatedEnvelopes = currentMonthBudget.envelopes.map((env) => {
      if (env.id === envelopeId) {
        // Si isHidden n'existe pas, il passera à true. Sinon, on inverse la valeur.
        return { ...env, isHidden: !env.isHidden };
      }
      return env;
    });

    const updatedBudgets = {
      ...state.monthlyBudgets,
      [month]: {
        ...currentMonthBudget,
        envelopes: updatedEnvelopes,
      },
    };

    // Sauvegarde asynchrone dans le stockage local
    AsyncStorage.setItem('@budgets', JSON.stringify(updatedBudgets)).catch(console.error);

    return { monthlyBudgets: updatedBudgets };
  });
},
toggleTransactionCheck: (month, transactionId) => {
  set((state) => {
    const monthTransactions = state.transactions[month] || [];
    const updatedTransactions = monthTransactions.map((t) =>
      t.id === transactionId ? { ...t, isChecked: !t.isChecked } : t
    );

    return {
      transactions: {
        ...state.transactions,
        [month]: updatedTransactions,
      },
    };
  });
},
// À insérer dans votre "export const useBudgetStore = create((set, get) => ({"

getEnvelopesForMonth: (monthKey) => {
  const { monthlyBudgets, isPremium } = get();
  const budget = monthlyBudgets[monthKey];
  
  if (!budget || !budget.envelopes) return [];
  
  // Si l'utilisateur est Premium, on donne tout. Sinon, on limite STRICTEMENT à 3.
  return isPremium ? budget.envelopes : budget.envelopes.slice(0, 3);
},
}));