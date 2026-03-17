import { useNavigation } from '@react-navigation/native';
import { useBudgetStore } from '../store/budgetStore';

export const useAppNavigation = () => {
  const navigation = useNavigation();
  const isPremium = useBudgetStore(state => state.isPremium);

  const navigateToAddEnvelope = () => {
    const currentBudget = useBudgetStore.getState().monthlyBudgets[
      useBudgetStore.getState().currentMonth
    ];
    
    const customEnvelopes = currentBudget?.envelopes.filter(
      e => !e.isDefault
    ).length || 0;

    // Vérifier limite version gratuite
    if (!isPremium && customEnvelopes >= 0) {
      navigation.navigate('Premium');
    } else {
      navigation.navigate('AddEnvelope');
    }
  };

  const navigateToAddExpense = (envelopeId = null) => {
    navigation.navigate('AddExpense', { envelopeId });
  };

  const navigateToEnvelopeDetails = (envelopeId) => {
    navigation.navigate('EnvelopeDetails', { envelopeId });
  };

  const navigateToAllocateBudget = () => {
    navigation.navigate('AllocateBudget');
  };

  const navigateToPremium = () => {
    navigation.navigate('Premium');
  };

  const navigateToMonthHistory = () => {
    if (!isPremium) {
      navigation.navigate('Premium');
    } else {
      navigation.navigate('MonthHistory');
    }
  };

  const navigateToEditExpense = (transactionId) => {
  navigation.navigate('EditExpense', { transactionId });
};

  return {
    navigateToAddEnvelope,
    navigateToAddExpense,
    navigateToEnvelopeDetails,
    navigateToAllocateBudget,
    navigateToPremium,
    navigateToMonthHistory,
    navigateToEditExpense
  };
};