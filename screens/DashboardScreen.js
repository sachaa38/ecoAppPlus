import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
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
  const goToPreviousMonth = useBudgetStore(state => state.goToPreviousMonth);
  const goToNextMonth = useBudgetStore(state => state.goToNextMonth);
  const goToCurrentMonth = useBudgetStore(state => state.goToCurrentMonth);
  const currency = useSettingsStore(state => state.currency);
  const formatCurrency = useCurrencyFormatter();
  const sortOrder = useBudgetStore(state => state.sortOrder);
  const toggleSort = useBudgetStore(state => state.toggleSortOrder);
  const isCurrentMonthClosed = useBudgetStore(state => state.isMonthClosed(state.currentMonth));
  const toggleHideEnvelope = useBudgetStore(state => state.toggleHideEnvelope);
  const applyManualRollover = useBudgetStore(state => state.applyManualRollover);
  const premium = useBudgetStore(state => state.isPremium);

  const [showPremiumMessage, setShowPremiumMessage] = useState(false);
  const [showHiddenList, setShowHiddenList] = useState(false);

  // Mois suivant (cible du report)
  const [cmYear, cmMonth] = currentMonth.split('-').map(Number);
  const nextMonthNum = cmMonth === 12 ? 1 : cmMonth + 1;
  const nextYear = cmMonth === 12 ? cmYear + 1 : cmYear;
  const nextMonth = `${nextYear}-${String(nextMonthNum).padStart(2, '0')}`;

  const currentBudget = useBudgetStore(
    state => state.monthlyBudgets[state.currentMonth]
  );

  // 1. On sécurise les enveloppes brutes selon le statut Premium
  const safeEnvelopes = currentBudget && currentBudget.envelopes 
    ? (premium ? currentBudget.envelopes : currentBudget.envelopes.slice(0, 3)) 
    : [];

  // 2. On isole les enveloppes masquées
  const hiddenEnvelopes = safeEnvelopes.filter(env => env && env.isHidden);

  // 3. On extrait les enveloppes visibles AVANT de leur appliquer le tri dynamique
  const unorderedVisibleEnvelopes = safeEnvelopes.filter(env => env && !env.isHidden);

  // 4. On applique la fonction de tri dynamique sur les enveloppes visibles uniquement
  const getSortedVisibleEnvelopes = () => {
    if (sortOrder === 'alphabetical') {
      return [...unorderedVisibleEnvelopes].sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    }
    return [...unorderedVisibleEnvelopes].sort((a, b) => {
      if (a.isDefault && !b.isDefault) return -1;
      if (!a.isDefault && b.isDefault) return 1;
      return 0;
    });
  };

  // 5. Variable finale utilisée pour le .map()
  const visibleEnvelopes = getSortedVisibleEnvelopes();

  const {
    navigateToAddExpense,
    navigateToAllocateBudget,
    navigateToEnvelopeDetails,
    navigateToAddEnvelope
  } = useAppNavigation();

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

  // Calculs basés sur safeEnvelopes pour respecter les restrictions Premium à l'écran
  const totalAllocated = safeEnvelopes.reduce((sum, env) => sum + (env.allocatedAmount || 0), 0);
  const totalSpent = safeEnvelopes.reduce((sum, env) => sum + (env.spentAmount || 0), 0);
  const totalRemaining = safeEnvelopes.reduce((sum, env) => sum + (env.remainingAmount || 0), 0);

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
    const result = await goToNextMonth();
    if (result && !result.success) {
      Alert.alert("Information", result.message);
    }
  };

  const displayMessage = () => {
    setShowPremiumMessage(true);
    setTimeout(() => {
      setShowPremiumMessage(false);
    }, 3000);
  };

  const handlePreviousMonth = async () => {
    const result = await goToPreviousMonth();
    if (!result.success) {
      Alert.alert('Limite atteinte', result.message);
    }
  };

  const handleManualRollover = () => {
    Alert.alert(
      'Reporter le solde',
      `Reporter le solde de ${formatMonth(currentMonth)} vers ${formatMonth(nextMonth)} ?\n\nLe montant ajouté/soustrait dépend du mode de report configuré sur chaque enveloppe.\n\nVous pouvez répéter cette action après avoir ajouté une dépense oubliée.`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Reporter',
          onPress: async () => {
            try {
              const result = await applyManualRollover(nextMonth);
              if (result.success) {
                Alert.alert('Report effectué', `Le solde de ${formatMonth(currentMonth)} a été reporté sur ${formatMonth(nextMonth)}.`);
              } else {
                Alert.alert('Erreur', result.message || 'Impossible d\'effectuer le report');
              }
            } catch {
              Alert.alert('Erreur', 'Une erreur est survenue lors du report.');
            }
          }
        }
      ]
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* En-tête du mois avec navigation */}
        <View style={[styles.header, { backgroundColor: theme.backgroundHeader }]}>
          <View style={styles.monthNavigation}>
            <TouchableOpacity style={styles.navButton} onPress={handlePreviousMonth}>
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
            
            <TouchableOpacity style={styles.navButton} onPress={handleNextMonth}>
              <Ionicons name="chevron-forward" size={24} color={theme.textInverse} />
            </TouchableOpacity>
          </View>

          {isCurrentMonthClosed && (
            <View style={[styles.closedBanner, { backgroundColor: theme.warningLight || '#FFF3CD', borderLeftColor: theme.warning || '#FFC107' }]}>
              <Ionicons name="lock-closed" size={20} color={theme.textSecondary} />
              <Text style={[styles.closedText, { color: theme.text }]}>
                Ce mois est clôturé. Les dépenses ajoutées après la clôture ne seront pas prises en compte dans le report.
              </Text>
            </View>
          )}
        </View>

        {/* Carte récapitulative */}
        <View style={[styles.summaryCard, { backgroundColor: theme.backgroundCard }]}>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>Budget</Text>
              <Text style={[styles.summaryAmount, { color: theme.text }]}>
                {formatCurrency(totalAllocated)}
              </Text>
            </View>
            <View style={[styles.summaryDivider, { backgroundColor: theme.divider }]} />
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>Dépensé</Text>
              <Text style={[styles.summaryAmount, { color: totalSpent > 0 ? theme.error : theme.success }]}>
                {formatCurrency(totalSpent)}
              </Text>
            </View>
          </View>
          
          <View style={[styles.remainingContainer, { borderTopColor: theme.divider }]}>
            <Text style={[styles.remainingLabel, { color: theme.textSecondary }]}>Solde</Text>
            <Text style={[styles.remainingAmount, { color: totalRemaining < 0 ? theme.error : theme.success }]}>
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
                    width: getProgressPercentage(totalSpent, totalAllocated) < 0 ? 0 : `${getProgressPercentage(totalSpent, totalAllocated)}%`,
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
            <Text style={[styles.actionButtonText, { color: theme.textInverse }]}>Ajouter dépense</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.actionButton, styles.secondaryAction, { backgroundColor: theme.backgroundCard, borderColor: theme.primary }]}
            onPress={navigateToAllocateBudget}
          >
            <Ionicons name="wallet" size={24} color={theme.primary} />
            <Text style={[styles.actionButtonText, { color: theme.primary }]}>Définir budget</Text>
          </TouchableOpacity>
        </View>

        {/* Bouton Report manuel */}
        <View style={styles.rolloverActionContainer}>
          <TouchableOpacity
            style={[styles.rolloverActionButton, { backgroundColor: theme.backgroundCard, borderColor: theme.primary + '50' }]}
            onPress={handleManualRollover}
          >
            <Ionicons name="sync-outline" size={18} color={theme.primary} />
            <Text style={[styles.rolloverActionText, { color: theme.primary }]}>
              Reporter vers {formatMonth(nextMonth)}
            </Text>
            <Ionicons name="chevron-forward" size={16} color={theme.primary + '80'} />
          </TouchableOpacity>
        </View>

        {/* Liste des enveloppes */}
        <View style={[styles.envelopesSection, { marginBottom: hiddenEnvelopes.length > 0 ? 0 : 65 }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Mes enveloppes</Text>
          
          {/* Barre de tri */}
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
          
          {visibleEnvelopes.map((envelope) => {
            const percentage = getProgressPercentage(envelope.spentAmount, envelope.allocatedAmount);
            
            return (
              <TouchableOpacity
                key={envelope.id}
                style={[styles.envelopeCard, { backgroundColor: theme.backgroundCard }]}
                onPress={() => navigateToEnvelopeDetails(envelope.id)}
              >
                <View style={styles.envelopeHeader}>
                  <View style={styles.envelopeInfo}>
                    <View style={[styles.envelopeIcon, { backgroundColor: envelope.color + '20' }]}>
                      <Text style={styles.envelopeEmoji}>{envelope.icon}</Text>
                    </View>
                    <View style={styles.envelopeTitleContainer}>
                      <Text style={[styles.envelopeName, { color: theme.text }]}>{envelope.name}</Text>
                      <Text style={[styles.envelopeSubtitle, { color: theme.textSecondary }]}>
                        {formatCurrency(envelope.spentAmount)} / {formatCurrency(envelope.allocatedAmount)}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.envelopeAmounts}>
                    <Text style={[styles.envelopeRemaining, { color: envelope.remainingAmount < 0 ? theme.error : theme.success }]}>
                      {formatCurrency(envelope.remainingAmount)}
                    </Text>
                    <Text style={[styles.envelopeRemainingLabel, { color: theme.textSecondary }]}>restant</Text>
                  </View>
                </View>
                
                <View style={[styles.envelopeProgressBar, { backgroundColor: theme.divider }]}>
                  <View 
                    style={[
                      styles.envelopeProgressFill,
                      { 
                        width: percentage < 0 ? 0 : `${percentage}%`,
                        backgroundColor: envelope.color
                      }
                    ]} 
                  />
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Section Enveloppes masquées */}
        {hiddenEnvelopes.length > 0 && (
          <View style={styles.hiddenSection}>
            <TouchableOpacity 
              onPress={() => setShowHiddenList(!showHiddenList)}
              activeOpacity={0.7}
              style={{ paddingVertical: 10 }}
            >
              <Text style={[styles.hiddenSectionTitle, { color: theme.textSecondary }]}>
                Enveloppes masquées ({hiddenEnvelopes.length})
              </Text>
            </TouchableOpacity>
           
            {showHiddenList && (
              <View style={styles.hiddenChipsContainer}>
                {hiddenEnvelopes.map((env) => (
                  <TouchableOpacity
                    key={env.id}
                    style={[styles.hiddenChip, { backgroundColor: theme.divider }]}
                    onPress={() => {
                      Alert.alert(
                        "Réafficher l'enveloppe",
                        `Voulez-vous réafficher l'enveloppe "${env.name}" sur votre tableau de bord ?`,
                        [
                          { text: "Annuler", style: "cancel" },
                          { text: "Réafficher", onPress: () => toggleHideEnvelope(currentMonth, env.id) }
                        ]
                      );
                    }}
                  >
                    <Text style={{ marginRight: 4 }}>{env.icon}</Text>
                    <Text style={[styles.hiddenChipText, { color: theme.textSecondary }]}>{env.name}</Text>
                    <Ionicons name="eye-outline" size={14} color={theme.textLight} style={{ marginLeft: 6 }} />
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {showPremiumMessage && (
        <View style={[styles.premiumAlertBadge, { backgroundColor: theme.backgroundCard, borderColor: theme.error }]}>
          <Ionicons name="lock-closed" size={16} color={theme.error} style={{ marginRight: 8 }} />
          <Text style={[styles.premiumAlertText, { color: theme.error }]}>
            Passez Premium pour créer plus de 3 enveloppes.
          </Text>
        </View>
      )}
   
      <TouchableOpacity
        style={[styles.addEnvButton, { backgroundColor: theme.primary }]}
        onPress={safeEnvelopes.length >= 3 && !premium ? displayMessage : navigateToAddEnvelope}
      >
        <Ionicons name="add" size={28} color={theme.textInverse} />
      </TouchableOpacity>
    </View>
  );
}

// Les styles restent inchangés...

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
  rolloverActionContainer: {
    paddingHorizontal: 16,
    marginTop: 4,
    marginBottom: 4,
  },
  rolloverActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    gap: 8,
  },
  rolloverActionText: {
    flex: 1,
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
// addEnvButton: {
//   flexDirection: 'row',
//   alignItems: 'center',
//   justifyContent: 'center',
//   // padding: 16, // Vous pouvez retirer ou baisser le padding si l'icône n'est pas centrée
//   borderWidth: 1,
  
//   // Pour un rond parfait de 60px par exemple (plus adapté pour un bouton '+' que 100px)
//   width: 60,
//   height: 60,
//   borderRadius: 30, // Moitié de la largeur/hauteur
// },

addEnvButton: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 8,
    zIndex: 1
  },

premiumAlertBadge: {
    position: 'absolute',
    bottom: 90, // Ajuste cette valeur pour le placer pile au-dessus de ton bouton Add
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3, // Ombre pour Android
    zIndex: 999,  // S'assure qu'il passe au-dessus du ScrollView
  },
  premiumAlertText: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1, // Permet au texte de passer à la ligne proprement si l'écran est petit
  },
  hiddenSection: {
    marginTop: 0,
    paddingHorizontal: 15,
    marginBottom: 75,
  },
  hiddenSectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  hiddenChipsContainer: {
    flexDirection: 'column',
    flexWrap: 'wrap',
    gap: 8,
  },
  hiddenChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  hiddenChipText: {
    fontSize: 13,
    fontWeight: '500',
  },

});