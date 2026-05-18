import { Ionicons } from '@expo/vector-icons';
import {
  Alert,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useAppNavigation } from '../hooks/useAppNavigation';
import { useBudgetStore } from '../store/budgetStore';
import { useSettingsStore } from '../store/settingsStore';
import { useCurrencyFormatter } from '../utils/currency';

const { width } = Dimensions.get('window');

export default function DashboardScreen() {
  const theme = useTheme();
  
  const initStore = useBudgetStore(state => state.initStore);
  const currentMonth = useBudgetStore(state => state.currentMonth);
  const monthlyBudgets = useBudgetStore(state => state.monthlyBudgets);
  const initializeMonth = useBudgetStore(state => state.initializeMonth);
  const rolloverToNextMonth = useBudgetStore(state => state.rolloverToNextMonth);
  const goToPreviousMonth = useBudgetStore(state => state.goToPreviousMonth);
  const goToNextMonth = useBudgetStore(state => state.goToNextMonth);
  const goToCurrentMonth = useBudgetStore(state => state.goToCurrentMonth);
  const currency = useSettingsStore(state => state.currency)
  const formatCurrency = useCurrencyFormatter()
  const sortOrder = useBudgetStore(state => state.sortOrder);
  const toggleSort = useBudgetStore(state => state.toggleSortOrder);
   const isCurrentMonthClosed = useBudgetStore(state => state.isMonthClosed(state.currentMonth));


  const {
    navigateToAddExpense,
    navigateToAllocateBudget,
    navigateToEnvelopeDetails,
  } = useAppNavigation();

  const currentBudget = useBudgetStore(
    state => state.monthlyBudgets[state.currentMonth]
  );
    const envelopes = currentBudget?.envelopes || [];

 // ✅ Fonction de tri
  const getSortedEnvelopes = () => {
    if (sortOrder === 'alphabetical') {
      return [...envelopes].sort((a, b) => a.name.localeCompare(b.name));
    }
    // Ordre par défaut : enveloppes par défaut d'abord, puis personnalisées
    return [...envelopes].sort((a, b) => {
      if (a.isDefault && !b.isDefault) return -1;
      if (!a.isDefault && b.isDefault) return 1;
      return 0;
    });
  };

  const sortedEnvelopes = getSortedEnvelopes();



  if (!currentBudget) {
    return (
      <View style={[styles.container, { 
        backgroundColor: theme.background,
        justifyContent: 'center', 
        alignItems: 'center' 
      }]}>
        <Text style={{ fontSize: 18, color: theme.textSecondary }}>
          Initialisation du mois...
        </Text>
      </View>
    );
  }

  const totalAllocated = currentBudget.envelopes.reduce(
    (sum, env) => sum + env.allocatedAmount,
    0
  );
  const totalSpent = currentBudget.envelopes.reduce(
    (sum, env) => sum + env.spentAmount,
    0
  );
  const totalRemaining = currentBudget.envelopes.reduce(
    (sum, env) => sum + env.remainingAmount,
    0
  );

  // const formatCurrency = (amount) => {
  //   return new Intl.NumberFormat('fr-FR', {
  //     style: 'currency',
  //     currency: "EUR",
  //   }).format(amount);
  // };

  const formatMonth = (monthStr) => {
    const date = new Date(monthStr + '-01');
    return date.toLocaleDateString('fr-FR', { 
      year: 'numeric', 
      month: 'long' 
    });
  };

  const getProgressPercentage = (spent, allocated) => {
    if (allocated === 0) return 0;
    return Math.min((spent / allocated) * 100, 100);
  };

const handleNextMonth = async () => {
  const today = new Date().toISOString().slice(0, 7);
  
  if (!isCurrentMonthClosed) {
    if (currentMonth === today) {
      // ✅ Alerte avec explication détaillée de la clôture
      Alert.alert(
        "Passer au mois suivant",
        "Voulez-vous clôturer ce mois et passer au suivant ?\n\n⚠️ Attention :\n• Le mois sera verrouillé\n• Vous ne pourrez plus ajouter de dépenses\n• Les montants restants seront reportés automatiquement\n• Cette action est irréversible",
        [
          {
            text: "Annuler",
            style: "cancel"
          },
          {
            text: "Juste voir le mois suivant",
            onPress: async () => {
              const result = await goToNextMonth();
              if (result && !result.success) {
                Alert.alert("Information", result.message);
              }
            },
            style: "default"
          },
          {
            text: "Clôturer et reporter",
            onPress: () => {
              // ✅ Deuxième confirmation pour être vraiment sûr
              Alert.alert(
                "Confirmer la clôture",
                "Êtes-vous certain de vouloir clôturer définitivement le mois de " + 
                new Date(currentMonth + '-01').toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }) + 
                " ?\n\nVous ne pourrez plus rien y modifier.",
                [
                  {
                    text: "Non, annuler",
                    style: "cancel"
                  },
                  {
                    text: "Oui, clôturer",
                    onPress: async () => {
                      try {
                        const result = await rolloverToNextMonth();
                        if (result && result.success) {
                          Alert.alert(
                            "✅ Mois clôturé",
                            "Le mois a été clôturé et les reliquats ont été reportés automatiquement."
                          );
                        } else if (result && !result.success) {
                          Alert.alert("Erreur", result.message || "Impossible de clôturer le mois");
                        }
                      } catch (error) {
                        console.error("Erreur lors du report :", error);
                        Alert.alert("Erreur", "Une erreur est survenue lors du report des montants.");
                      }
                    },
                    style: "destructive" // ✅ Rouge pour montrer que c'est irréversible
                  }
                ]
              );
            },
            style: "default"
          }
        ]
      );
    } else {
      // Navigation simple vers le mois suivant (mois passé non clôturé)
      const result = await goToNextMonth();
      if (result && !result.success) {
        Alert.alert("Information", result.message);
      }
    }
  } else {
    // Mois déjà clôturé, navigation simple
    const result = await goToNextMonth();
    if (result && !result.success) {
      Alert.alert("Information", result.message);
    }
  }
};

  const handlePreviousMonth = async () => {
    const result = await goToPreviousMonth();
    if (!result.success) {
      Alert.alert('Limite atteinte', result.message);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* En-tête du mois avec navigation */}
        <View style={[styles.header, { backgroundColor: theme.backgroundHeader }]}>
          <View style={styles.monthNavigation}>
            <TouchableOpacity 
              style={styles.navButton}
              onPress={handlePreviousMonth}
            >
              <Ionicons name="chevron-back" size={24} color={theme.textInverse} />
            </TouchableOpacity>
            
            <View style={styles.monthTitleContainer}>
              <Text style={[styles.monthTitle, { color: theme.textInverse }]}>
                {formatMonth(currentMonth)}
              </Text>
              <TouchableOpacity onPress={goToCurrentMonth}>
                <Text style={[styles.todayText, { color: theme.primaryLight }]}>
                  Aujourd'hui
                </Text>
              </TouchableOpacity>
          
            </View>
            
            <TouchableOpacity 
              style={styles.navButton}
              onPress={handleNextMonth}
            >
              <Ionicons name="chevron-forward" size={24} color={theme.textInverse} />
            </TouchableOpacity>
          </View>
              {isCurrentMonthClosed && (
            <View style={[styles.closedBanner, { backgroundColor: theme.warningLight || '#FFF3CD',borderLeftColor: theme.warning || '#FFC107',}]}>
              <Ionicons name="lock-closed" size={20} color={theme.textSecondary} />
              <Text style={[styles.closedText, {color: theme.text,}]}>
                Ce mois est clôturé. Les modifications ne sont plus possibles.
              </Text>
            </View>
)}
        </View>

        {/* Carte récapitulatif */}
        <View style={[styles.summaryCard, { backgroundColor: theme.backgroundCard }]}>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>
                Budget alloué
              </Text>
              <Text style={[styles.summaryAmount, { color: theme.text }]}>
                {formatCurrency(totalAllocated)}
              </Text>
            </View>
            <View style={[styles.summaryDivider, { backgroundColor: theme.divider }]} />
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>
                Dépensé
              </Text>
              <Text style={[styles.summaryAmount, { color: theme.error }]}>
                {formatCurrency(totalSpent)}
              </Text>
            </View>
          </View>
          
          <View style={[styles.remainingContainer, { borderTopColor: theme.divider }]}>
            <Text style={[styles.remainingLabel, { color: theme.textSecondary }]}>
              Reste à dépenser
            </Text>
            <Text style={[
              styles.remainingAmount,
              { color: totalRemaining < 0 ? theme.error : theme.success }
            ]}>
              {formatCurrency(totalRemaining)}
            </Text>
          </View>

          {/* Barre de progression globale */}
          <View style={styles.progressBarContainer}>
            <View style={[styles.progressBarBackground, { backgroundColor: theme.divider }]}>
              <View 
                style={[
                  styles.progressBarFill,
                  { 
                    width: `${getProgressPercentage(totalSpent, totalAllocated)}%`,
                    backgroundColor: totalSpent > totalAllocated ? theme.error : theme.success
                  }
                ]} 
              />
            </View>
            <Text style={[styles.progressText, { color: theme.textSecondary }]}>
              {getProgressPercentage(totalSpent, totalAllocated).toFixed(0)}%
            </Text>
          </View>
        </View>

        {/* Actions rapides */}
        <View style={styles.quickActions}>
          <TouchableOpacity 
            style={[styles.actionButton, styles.primaryAction, { backgroundColor: theme.primary }]}
            onPress={() => navigateToAddExpense()}
          >
            <Ionicons name="add-circle" size={24} color={theme.textInverse} />
            <Text style={[styles.actionButtonText, { color: theme.textInverse }]}>
              Ajouter dépense
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.actionButton, styles.secondaryAction, { 
              backgroundColor: theme.backgroundCard,
              borderColor: theme.primary 
            }]}
            onPress={navigateToAllocateBudget}
          >
            <Ionicons name="wallet" size={24} color={theme.primary} />
            <Text style={[styles.actionButtonText, { color: theme.primary }]}>
              Allouer budget
            </Text>
          </TouchableOpacity>
        </View>

        {/* Liste des enveloppes */}
        <View style={styles.envelopesSection}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Mes enveloppes
          </Text>
              {/* ✅ Barre de tri */}
                <View style={[styles.sortBar, { backgroundColor: theme.backgroundCard }]}>
                  <Text style={[styles.sortLabel, { color: theme.textSecondary }]}>
                    Tri : {sortOrder === 'default' ? 'Par défaut' : 'Alphabétique'}
                  </Text>
                  <TouchableOpacity
                    style={[styles.sortButton, { backgroundColor: theme.primaryLight + '20' }]}
                    onPress={toggleSort}
                  >
                    <Ionicons 
                      name={sortOrder === 'default' ? 'apps' : 'text'} 
                      size={18} 
                      color={theme.primary} 
                    />
                    <Text style={[styles.sortButtonText, { color: theme.primary }]}>
                      {sortOrder === 'default' ? 'Trier A-Z' : 'Ordre défaut'}
                    </Text>
                  </TouchableOpacity>
                </View>
          
          {sortedEnvelopes.map((envelope) => {
            const percentage = getProgressPercentage(
              envelope.spentAmount,
              envelope.allocatedAmount
            );
            
            return (
              <TouchableOpacity
                key={envelope.id}
                style={[styles.envelopeCard, { backgroundColor: theme.backgroundCard }]}
                onPress={() => navigateToEnvelopeDetails(envelope.id)}
              >
                <View style={styles.envelopeHeader}>
                  <View style={styles.envelopeInfo}>
                    <View style={[
                      styles.envelopeIcon,
                      { backgroundColor: envelope.color + '20' }
                    ]}>
                      <Text style={styles.envelopeEmoji}>{envelope.icon}</Text>
                    </View>
                    <View style={styles.envelopeTitleContainer}>
                      <Text style={[styles.envelopeName, { color: theme.text }]}>
                        {envelope.name}
                      </Text>
                      <Text style={[styles.envelopeSubtitle, { color: theme.textSecondary }]}>
                        {formatCurrency(envelope.spentAmount)} / {formatCurrency(envelope.allocatedAmount)}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.envelopeAmounts}>
                    <Text style={[
                      styles.envelopeRemaining,
                      { color: envelope.remainingAmount < 0 ? theme.error : theme.success }
                    ]}>
                      {formatCurrency(envelope.remainingAmount)}
                    </Text>
                    <Text style={[styles.envelopeRemainingLabel, { color: theme.textSecondary }]}>
                      restant
                    </Text>
                  </View>
                </View>
                
                {/* Barre de progression de l'enveloppe */}
                <View style={[styles.envelopeProgressBar, { backgroundColor: theme.divider }]}>
                  <View 
                    style={[
                      styles.envelopeProgressFill,
                      { 
                        width: `${percentage}%`,
                        backgroundColor: envelope.color
                      }
                    ]} 
                  />
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
       
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingTop: 60,
  },
  monthNavigation: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  monthTitleContainer: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 12,
  },
  monthTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    textTransform: 'capitalize',
  },
  todayText: {
    fontSize: 12,
    marginTop: 4,
  },
  summaryCard: {
    margin: 16,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryDivider: {
    width: 1,
    marginHorizontal: 10,
  },
  summaryLabel: {
    fontSize: 12,
    marginBottom: 5,
  },
  summaryAmount: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  remainingContainer: {
    alignItems: 'center',
    marginBottom: 15,
    paddingTop: 15,
    borderTopWidth: 1,
  },
  remainingLabel: {
    fontSize: 14,
    marginBottom: 5,
  },
  remainingAmount: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  progressBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  progressBarBackground: {
    flex: 1,
    height: 10,
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 5,
  },
  progressText: {
    marginLeft: 10,
    fontSize: 12,
    fontWeight: '600',
    width: 40,
  },
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  primaryAction: {
    // backgroundColor dynamique
  },
  secondaryAction: {
    borderWidth: 2,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  envelopesSection: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  envelopeCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  envelopeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  envelopeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  envelopeIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  envelopeEmoji: {
    fontSize: 24,
  },
  envelopeTitleContainer: {
    flex: 1,
  },
  envelopeName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  envelopeSubtitle: {
    fontSize: 12,
  },
  envelopeAmounts: {
    alignItems: 'flex-end',
  },
  envelopeRemaining: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  envelopeRemainingLabel: {
    fontSize: 11,
  },
  envelopeProgressBar: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  envelopeProgressFill: {
    height: '100%',
    borderRadius: 3,
  },
   sortBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 8,
  },
  sortLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 6,
  },
  sortButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
  closedBanner: {
  flexDirection: 'row',
  alignItems: 'center',
  padding: 16,
  marginHorizontal: 16,
  marginTop: 8,
  borderRadius: 12,
  borderLeftWidth: 4,
  
},
closedText: {
  flex: 1,
  fontSize: 14,
  
  marginLeft: 12,
  fontWeight: '500',
},
});