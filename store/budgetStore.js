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
};

export const useBudgetStore = create((set, get) => ({
  currentMonth: new Date().toISOString().slice(0, 7),
  monthlyBudgets: {},
  transactions: {},
  isPremium: false,
  autoRolloverEnvelope: true,
  sortOrder: 'default',
  closedMonths: [], // Liste des mois clôturés ['2026-03', '2026-04']

  initStore: async () => {
  console.log('initStore: Début du chargement...');
  await Promise.all([
    get().loadBudgets(),
    get().loadTransactions(),
    get().loadCurrentMonth(),
    get().loadPremiumStatus(),
    get().loadAutoRolloverEnvelope(),
    get().loadClosedMonths(), // ✅ Ajouter le chargement des mois clôturés
  ]);

  const today = new Date();
  const realMonth = today.toISOString().slice(0, 7);
  const dayOfMonth = today.getDate();


  console.log('🧪 TEST - Jour forcé à:', dayOfMonth);
  const { currentMonth, closedMonths, autoRolloverEnvelope, monthlyBudgets } = get();
  
  console.log('🔍 initStore - Mois stocké:', currentMonth, '| Mois réel:', realMonth, '| Jour:', dayOfMonth);

  // ✅ Si on est le 5 ou après ET mois pas clôturé ET rollover activé
  if (dayOfMonth >= 5 && realMonth > currentMonth && !closedMonths.includes(currentMonth) && autoRolloverEnvelope) {
    console.log('📅 Jour >= 5 et mois non clôturé, rollover automatique...');
    
    // Boucle pour gérer plusieurs mois si l'app n'a pas été ouverte longtemps
    let month = currentMonth;
    while (month < realMonth) {
      const result = await get().rolloverToNextMonth();
      if (!result.success) {
        console.error('❌ Rollover échoué:', result.message);
        break;
      }
      month = get().currentMonth;
    }
    console.log('✅ Rollover automatique terminé vers', realMonth);
  } 
  // ✅ Si on est avant le 5 mais mois différent, juste initialiser sans rollover
  else if (realMonth > currentMonth) {
    console.log('📅 Nouveau mois mais avant le 5, pas de rollover auto');
    set({ currentMonth: realMonth });
    await get().saveCurrentMonth();
    await get().initializeMonth();
  }
  // ✅ Même mois, juste initialiser
  else {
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
    const { currentMonth, monthlyBudgets, transactions, autoRolloverEnvelope } = get();
    
    console.log('🔍 initializeMonth - Mois stocké:', currentMonth, '| Mois réel:', realMonth);
    
    // ═══ CAS 1 : Changement de mois détecté ═══
    if (realMonth > currentMonth && autoRolloverEnvelope) {
      console.log('📅 CHANGEMENT DE MOIS DÉTECTÉ ! Rollover automatique...');
      
      // Trouver le dernier mois connu
      const allMonths = Object.keys(monthlyBudgets).sort();
      const lastKnownMonth = allMonths.filter(m => m <= currentMonth).pop() 
        || allMonths[0];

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
          
          // ✅ Si le mois suivant existe déjà (planifié à l'avance)
          if (updatedBudgets[nextMonth]) {
            console.log(`📋 Le mois ${nextMonth} existe déjà (planifié), ajout du rollover...`);
            
            const existingBudget = updatedBudgets[nextMonth];
            const monthTransactions = transactions[nextMonth] || [];
            
            const updatedEnvelopesWithRollover = budget.envelopes.map((env) => {
              // Trouver l'enveloppe correspondante dans le mois planifié
              const existingEnv = existingBudget.envelopes.find(e => e.id === env.id);
              
              if (!existingEnv) {
                // L'enveloppe n'existe pas dans le mois planifié, créer normalement
                return {
                  ...env,
                  id: env.id,
                  allocatedAmount: env.rolloverEnabled 
                    ? env.allocatedAmount + Math.max(0, env.remainingAmount)
                    : env.allocatedAmount,
                  spentAmount: 0,
                  remainingAmount: env.rolloverEnabled 
                    ? env.allocatedAmount + Math.max(0, env.remainingAmount)
                    : env.allocatedAmount,
                };
              }
              
              // ✅ Ajouter le rollover au montant déjà planifié
              const rolloverAmount = env.rolloverEnabled ? Math.max(0, env.remainingAmount) : 0;
              const newAllocated = existingEnv.allocatedAmount + rolloverAmount;
              
              // Recalculer avec les transactions existantes
              const envTransactions = monthTransactions.filter(txn => txn.envelopeId === env.id);
              const spentAmount = envTransactions.reduce((sum, txn) => sum + txn.amount, 0);
              
              console.log(`💰 ${env.name}: Planifié ${existingEnv.allocatedAmount}€ + Rollover ${rolloverAmount}€ = ${newAllocated}€`);
              
              return {
                ...existingEnv,
                allocatedAmount: newAllocated,
                spentAmount,
                remainingAmount: newAllocated - spentAmount,
                rolloverEnabled: env.rolloverEnabled, // Garder le paramètre du mois actuel
              };
            });
            
            updatedBudgets[nextMonth] = {
              ...existingBudget,
              totalBudget: updatedEnvelopesWithRollover.reduce((sum, env) => sum + env.allocatedAmount, 0),
              envelopes: updatedEnvelopesWithRollover,
            };
          } else {
            // ✅ Mois suivant n'existe pas, créer avec rollover normal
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
            
            updatedBudgets[nextMonth] = {
              id: nextMonth,
              month: nextMonth,
              totalBudget: nextEnvelopes.reduce((sum, env) => sum + env.allocatedAmount, 0),
              envelopes: nextEnvelopes,
              createdAt: new Date().toISOString(),
            };
          }
          
          // Logs pour vérifier les montants
          updatedBudgets[nextMonth].envelopes.forEach(env => {
            console.log(`📊 ${env.name} → alloué: ${env.allocatedAmount}€ | dépensé: ${env.spentAmount}€ | restant: ${env.remainingAmount}€`);
          });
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
     const { currentMonth } = get();
  
  // ✅ Bloquer si mois clôturé
  if (get().isMonthClosed(currentMonth)) {
    return { success: false, message: 'Ce mois est clôturé, impossible d\'ajouter une dépense' };
  }
    try {
      const { currentMonth, monthlyBudgets, transactions } = get();
      const currentBudget = monthlyBudgets[currentMonth];
      
      const newTransaction = {
        id: `txn-${Date.now()}`,
        envelopeId: envelopeId,
        amount: amount,
        description: description,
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
        // ✅ CAS 1 : Même enveloppe, juste changer le montant
        if (env.id === oldEnvelopeId && oldEnvelopeId === envelopeId) {
          const difference = newAmount - oldAmount; // Peut être positif ou négatif
          const newSpent = env.spentAmount + difference;
          return {
            ...env,
            spentAmount: newSpent,
            remainingAmount: env.allocatedAmount - newSpent,
          };
        }
        
        // ✅ CAS 2 : Enveloppe différente - Retirer de l'ancienne
        if (env.id === oldEnvelopeId && oldEnvelopeId !== envelopeId) {
          const newSpent = env.spentAmount - oldAmount;
          return {
            ...env,
            spentAmount: newSpent,
            remainingAmount: env.allocatedAmount - newSpent,
          };
        }
        
        // ✅ CAS 3 : Enveloppe différente - Ajouter à la nouvelle
        if (env.id === envelopeId && oldEnvelopeId !== envelopeId) {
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
    const { currentMonth, monthlyBudgets, transactions, closedMonths } = get(); // ✅ Tout récupérer en une fois
    
    // ✅ Vérifier si déjà clôturé
    if (closedMonths.includes(currentMonth)) {
      console.log('⚠️ Mois déjà clôturé, rollover ignoré');
      return { success: false, message: 'Ce mois est déjà clôturé' };
    }
    
    const currentBudget = monthlyBudgets[currentMonth];
    console.log('🔄 [ROLLOVER] Mois actuel:', currentMonth);
    
    // ✅ Calcul manuel du mois suivant
    const [year, month] = currentMonth.split('-').map(Number);
    let nextYear = year;
    let nextMonthNum = month + 1;
    
    if (nextMonthNum > 12) {
      nextMonthNum = 1;
      nextYear += 1;
    }
    
    const nextMonth = `${nextYear}-${String(nextMonthNum).padStart(2, '0')}`;
    console.log('🔄 [ROLLOVER] Mois suivant calculé:', nextMonth);
    
    // ✅ Si le mois existe déjà (planifié), ajouter le rollover
    if (monthlyBudgets[nextMonth]) {
      console.log('📋 Le mois', nextMonth, 'existe déjà (planifié), ajout du rollover...');
      
      const existingBudget = monthlyBudgets[nextMonth];
      const monthTransactions = transactions[nextMonth] || [];
      
      const updatedEnvelopesWithRollover = currentBudget.envelopes.map((env) => {
        const existingEnv = existingBudget.envelopes.find(e => e.id === env.id);
        
        if (!existingEnv) {
          // L'enveloppe n'existe pas dans le mois planifié
          return {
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
          };
        }
        
        // ✅ Ajouter le rollover au montant planifié
        const rolloverAmount = env.rolloverEnabled ? Math.max(0, env.remainingAmount) : 0;
        const newAllocated = existingEnv.allocatedAmount + rolloverAmount;
        
        // Recalculer avec les transactions
        const envTransactions = monthTransactions.filter(txn => txn.envelopeId === env.id);
        const spentAmount = envTransactions.reduce((sum, txn) => sum + txn.amount, 0);
        
        console.log(`💰 ${env.name}: Planifié ${existingEnv.allocatedAmount}€ + Rollover ${rolloverAmount}€ = ${newAllocated}€`);
        
        return {
          ...existingEnv,
          allocatedAmount: newAllocated,
          spentAmount,
          remainingAmount: newAllocated - spentAmount,
          rolloverEnabled: env.rolloverEnabled,
        };
      });
      
      const nextBudget = {
        ...existingBudget,
        totalBudget: updatedEnvelopesWithRollover.reduce((sum, env) => sum + env.allocatedAmount, 0),
        envelopes: updatedEnvelopesWithRollover,
      };
      
      console.log('🔄 [ROLLOVER] Budget total:', nextBudget.totalBudget);
      
      set({
        currentMonth: nextMonth,
        monthlyBudgets: {
          ...monthlyBudgets,
          [nextMonth]: nextBudget,
        },
      });
    } else {
      // ✅ Mois n'existe pas, créer avec rollover normal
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
      
      console.log('🔄 [ROLLOVER] Création nouveau mois');
      
      const nextBudget = {
        id: nextMonth,
        month: nextMonth,
        totalBudget: nextEnvelopes.reduce((sum, env) => sum + env.allocatedAmount, 0),
        envelopes: nextEnvelopes,
        createdAt: new Date().toISOString(),
      };
      
      set({
        currentMonth: nextMonth,
        monthlyBudgets: {
          ...monthlyBudgets,
          [nextMonth]: nextBudget,
        },
      });
    }
    
    // ✅ Clôturer le mois après rollover réussi
    await get().closeMonth(currentMonth);
    
    await get().saveBudgets();
    await get().saveCurrentMonth();
    
    console.log('✅ Rollover terminé et mois clôturé:', currentMonth);
    return { success: true };
  } catch (error) {
    console.error('❌ Erreur rollover:', error);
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
    return { success: true };

  } catch (error) {
    console.error('❌ Erreur lors de la mise à jour globale des enveloppes:', error);
    return { success: false, message: 'Erreur lors de la sauvegarde' };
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
}));