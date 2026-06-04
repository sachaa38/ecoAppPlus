import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useAppNavigation } from '../hooks/useAppNavigation';
import { useBudgetStore } from '../store/budgetStore';
import { useCurrencyFormatter } from '../utils/currency';

export default function EnvelopeDetailsScreen({ navigation, route }) {
  const theme = useTheme();
  const { envelopeId } = route.params;
  
  const currentMonth = useBudgetStore(state => state.currentMonth);
  const monthlyBudgets = useBudgetStore(state => state.monthlyBudgets);
  const transactions = useBudgetStore(state => state.transactions);
  const deleteEnvelope = useBudgetStore(state => state.deleteEnvelope);
  const modifierEnvelope = useBudgetStore(state => state.updateEnvelope)
  const toggleEnvelopeRollover = useBudgetStore(state => state.toggleEnvelopeRollover);
  const deleteExpense = useBudgetStore(state => state.deleteExpense);
  const formatCurrency = useCurrencyFormatter()
  const { navigateToAddExpense, navigateToEditExpense } = useAppNavigation();
  const [handleAllShow, setHandleAllShow] = useState(false);
  const [showTransactions, setShowTransactions] = useState(true);
  const [showBudgets, setShowBudgets] = useState(true);
  const toggleHideEnvelope = useBudgetStore(state => state.toggleHideEnvelope);
  const toggleTransactionCheck = useBudgetStore(state => state.toggleTransactionCheck);
  const setEnvelopeRolloverMode = useBudgetStore(state => state.setEnvelopeRolloverMode);
  const budgetHistory = useBudgetStore(state => state.budgetHistory);

  const currentBudget = monthlyBudgets[currentMonth];
  const envelope = currentBudget?.envelopes.find(e => e.id === envelopeId);

  const [isRolloverOpen, setIsRolloverOpen] = useState(false);

  // 🔽 AJOUTER CETTE LISTE DE MODES AVANT LES CALCULS DE STATISTIQUES
  const rolloverModes = [
    { id: 'remaining', label: 'Solde restant', icon: 'arrow-forward-outline' },
    { id: 'budget', label: 'Budget initial', icon: 'wallet-outline' },
    { id: 'both', label: 'Cumuler les deux', icon: 'add-circle-outline' },
    { id: 'none', label: 'Ne rien reporter', icon: 'close-circle-outline' },
  ];

  const activeMode = envelope.rolloverMode || (envelope.rolloverEnabled ? 'both' : 'none');
  const currentModeObj = rolloverModes.find(m => m.id === activeMode) || rolloverModes[2];
  
  const HISTORY_CONFIG = {
    allocation_update: { icon: 'pencil',  color: '#FF9800', label: 'Modification budget' },
    envelope_added:    { icon: 'add',     color: '#4CAF50', label: 'Enveloppe ajoutée'   },
    envelope_deleted:  { icon: 'close',   color: '#F44336', label: 'Enveloppe supprimée' },
  };

  // Récupérer les transactions de cette enveloppe
  const currentTransactions = transactions[currentMonth] || [];
  const envelopeTransactions = currentTransactions
    .filter(t => t.envelopeId === envelopeId)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  // Historique budget pour cette enveloppe (tous les mois)
  const envelopeHistory = budgetHistory
    .filter(e => e.envelopeId === envelopeId)
    .map(e => ({ ...e, _kind: 'budget' }));

  // Liste fusionnée avec filtres
  const mergedItems = [
    ...(showTransactions ? envelopeTransactions.map(t => ({ ...t, _kind: 'transaction' })) : []),
    ...(showBudgets ? envelopeHistory : []),
  ].sort((a, b) => new Date(b.date) - new Date(a.date));

  if (!envelope) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={64} color={theme.textLight} />
          <Text style={[styles.errorText, { color: theme.textSecondary }]}>
            Enveloppe introuvable
          </Text>
          <TouchableOpacity 
            style={[styles.backButton, { backgroundColor: theme.primary }]}
            onPress={() => navigation.goBack()}
          >
            <Text style={[styles.backButtonText, { color: theme.textInverse }]}>
              Retour
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
    });
  };

  const percentage = envelope.allocatedAmount > 0
    ? (envelope.spentAmount / envelope.allocatedAmount) * 100
    : 0;

  const handleDelete = () => {
    if (envelope.isDefault) {
      Alert.alert(
        'Impossible',
        'Les enveloppes par défaut ne peuvent pas être supprimées.'
      );
      return;
    }
   Alert.alert(
      'Supprimer l’enveloppe',
      `Êtes-vous sûr de vouloir supprimer définitivement l'enveloppe "${envelope.name}" ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            // On envoie la demande de suppression au store
            const result = await deleteEnvelope(envelope.id);

            // Si le store dit "success: false" (parce qu'il y a des transactions)
            if (result && !result.success) {
              Alert.alert(
                'Action requise',
                result.message, // Affichera le message du store : "Impossible de supprimer une enveloppe avec des transactions..."
                [{ text: 'Compris', style: 'cancel' }]
              );
            } else {
              // Si le store dit que c'est OK, on ferme l'écran
              navigation.goBack();
            }
          },
        },
      ]
    );
  };

  const handleHide = () => {
    Alert.alert(
      "Masquer l'enveloppe",
      "Cette enveloppe par défaut sera masquée de votre vue principale. Vous pourrez la réafficher à tout moment.",
      [
        { text: "Annuler", style: "cancel" },
        { 
          text: "Masquer", 
          style: "destructive",
          onPress: () => {
            toggleHideEnvelope(currentMonth, envelope.id); // 'month' correspond à l'ID du mois actuel (ex: '2026-05')
            navigation.goBack(); // Retour à l'écran précédent après masquage
          }
        }
      ]
    );
  };

  const handleModifier = () => {
    navigation.navigate('EditEnvelope', { envelopeId: envelope.id });
  };


  const handleDefinirBudget = () => {
    navigation.navigate('BudgetAllocation', { focusEnvelopeId: envelope.id });
  };

  // Calculer les statistiques
  const averageExpense = envelopeTransactions.length > 0
    ? envelope.spentAmount / envelopeTransactions.length
    : 0;

  const lastTransaction = envelopeTransactions[0];
  const itemsToDisplay = handleAllShow ? mergedItems : mergedItems.slice(0, 5);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* En-tête avec icône */}
        <View style={[styles.header, { backgroundColor: envelope.color }]}>
          <View style={styles.headerContent}>
            <View style={styles.iconContainer}>
              <Text style={styles.icon}>{envelope.icon}</Text>
            </View>
            <Text style={[styles.headerTitle, { color: theme.textInverse }]}>
              {envelope.name}
            </Text>
          </View>
        </View>

        {/* Carte de résumé */}
        <View style={[styles.summaryCard, { backgroundColor: theme.backgroundCard }]}>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>
                Budget
              </Text>
              <Text style={[styles.summaryAmount, { color: theme.text }]}>
                {formatCurrency(envelope.allocatedAmount)}
              </Text>
            </View>
            
            <View style={[styles.summaryDivider, { backgroundColor: theme.divider }]} />
            
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>
                Dépensé
              </Text>
              <Text style={[styles.summaryAmount, { color: envelope.spentAmount < 0 ? theme.success : theme.error }]}>
                {formatCurrency(envelope.spentAmount)}
              </Text>
            </View>
          </View>

          <View style={[styles.remainingContainer, { borderTopColor: theme.divider }]}>
            <Text style={[styles.remainingLabel, { color: theme.textSecondary }]}>
              Solde
            </Text>
            <Text style={[
              styles.remainingAmount,
              { color: envelope.remainingAmount < 0 ? theme.error : theme.success }
            ]}>
              {formatCurrency(envelope.remainingAmount)}
            </Text>
          </View>

          {/* Barre de progression */}
          <View style={styles.progressSection}>
            <View style={[styles.progressBar, { backgroundColor: theme.divider }]}>
              <View style={[
                styles.progressFill,
                {
                  width: percentage < 0 ?  0 :`${Math.min(percentage, 100)}%`,
                  backgroundColor: percentage > 100 ? theme.error : envelope.color
                }
              ]} />
            </View>
            <Text style={[styles.progressText, { color: theme.textSecondary }]}>
              {percentage.toFixed(0)}%
            </Text>
          </View>

          {/* Badges */}
          {/* <View style={styles.badgesContainer}>
            <TouchableOpacity 
              style={
                envelope.rolloverEnabled 
                  ? [styles.rolloverBadge, { backgroundColor: theme.successLight }]
                  : [styles.rolloverDisabledBadge, { backgroundColor: theme.divider }]
              }
              onPress={() => toggleEnvelopeRollover(envelope.id)}
            >
              <Ionicons 
                name="repeat" 
                size={12} 
                color={envelope.rolloverEnabled ? theme.success : theme.textLight} 
              />
              <Text style={[
                styles.rolloverText, 
                { color: envelope.rolloverEnabled ? theme.success : theme.textLight }
              ]}>
                {envelope.rolloverEnabled ? "Report activé" : "Report désactivé"}
              </Text>
            </TouchableOpacity>
            
            {envelope.isDefault && (
              <View style={[styles.badge, { backgroundColor: theme.warningLight }]}>
                <Ionicons name="star" size={14} color={theme.warning} />
                <Text style={[styles.badgeText, { color: theme.warning }]}>
                  Par défaut
                </Text>
              </View>
            )}
          </View> */}

        {/* BLOC ACCORDÉON : Mode de Report (Rollover) */}
        <View style={styles.rolloverSection}>
         <View style={styles.sectionHeaderContainer}>
            <Ionicons name="sync-outline" size={18} color={theme.primary} />
            <Text style={[styles.sectionTitleReport, { color: theme.text }]}>
              Mode de report mensuel
            </Text>
          </View>
          
          {/* Bouton principal qui affiche le mode actif */}
          <TouchableOpacity 
            style={[styles.rolloverTrigger, { backgroundColor: theme.backgroundCard, borderColor: theme.divider }]}
            onPress={() => setIsRolloverOpen(!isRolloverOpen)}
          >
            <View style={styles.rolloverTriggerLeft}>
              <Ionicons name={currentModeObj.icon} size={20} color={theme.primary} />
              <Text style={[styles.rolloverTriggerText, { color: theme.text }]}>
                {currentModeObj.label}
              </Text>
            </View>
            <Ionicons 
              name={isRolloverOpen ? "chevron-up-outline" : "chevron-down-outline"} 
              size={18} 
              color={theme.textSecondary} 
            />
          </TouchableOpacity>

          {/* Les choix s'ouvrent uniquement si isRolloverOpen est vrai */}
          {isRolloverOpen && (
            <View style={[styles.rolloverGrid, { backgroundColor: theme.backgroundCard, borderColor: theme.divider }]}>
              {rolloverModes.map((mode) => {
                const isSelected = activeMode === mode.id;
                return (
                  <TouchableOpacity
                    key={mode.id}
                    style={[
                      styles.rolloverOption,
                      { borderColor: theme.divider },
                      isSelected && { 
                        backgroundColor: theme.primary + '15', 
                        borderColor: theme.primary 
                      }
                    ]}
                    onPress={() => {
                      setEnvelopeRolloverMode(envelope.id, mode.id);
                      setIsRolloverOpen(false); // Referme automatiquement après sélection
                    }}
                  >
                    <Ionicons 
                      name={mode.icon} 
                      size={18} 
                      color={isSelected ? theme.primary : theme.textSecondary} 
                    />
                    <Text style={[
                      styles.rolloverOptionText, 
                      { color: isSelected ? theme.primary : theme.text },
                      isSelected && { fontWeight: '700' }
                    ]}>
                      {mode.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>
        </View>

        {/* BLOC MODIFIÉ : Boutons alignés côte à côte (flexDirection: 'row') */}
        <View style={styles.quickActionsContainer}>
          <TouchableOpacity
            style={[styles.addExpenseButton, { backgroundColor: theme.primary }]}
            onPress={() => navigateToAddExpense(envelope.id)}
          >
            <Ionicons name="add-circle" size={20} color={theme.textInverse} />
            <Text style={[styles.addExpenseText, { color: theme.textInverse }]} numberOfLines={1}>
              Dépense
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.addExpenseButton, { backgroundColor: theme.success }]}
            onPress={handleDefinirBudget}
          >
            <Ionicons name="wallet-outline" size={18} color={theme.textInverse} />
            <Text style={[styles.addExpenseText, { color: theme.textInverse }]} numberOfLines={1}>
              Budget
            </Text>
          </TouchableOpacity>
        </View>

        {/* Statistiques */}
        <View style={styles.statsSection}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Statistiques
          </Text>
          
          <View style={[styles.statsCard, { backgroundColor: theme.backgroundCard }]}>
            <View style={[styles.statItem, { borderBottomColor: theme.divider }]}>
              <View style={[styles.statIconContainer, { backgroundColor: theme.background }]}>
                <Ionicons name="trending-down" size={20} color={theme.error} />
              </View>
              <View style={styles.statContent}>
                <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                  Dépense moyenne
                </Text>
                <Text style={[styles.statValue, { color: theme.text }]}>
                  {formatCurrency(averageExpense)}
                </Text>
              </View>
            </View>

            <View style={[styles.statItem, { borderBottomColor: theme.divider }]}>
              <View style={[styles.statIconContainer, { backgroundColor: theme.background }]}>
                <Ionicons name="calendar" size={20} color={theme.info} />
              </View>
              <View style={styles.statContent}>
                <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                  Dépenses ce mois
                </Text>
                <Text style={[styles.statValue, { color: theme.text }]}>
                  {envelopeTransactions.length} transaction{envelopeTransactions.length > 1 ? 's' : ''}
                </Text>
              </View>
            </View>

            {lastTransaction && (
              <View style={[styles.statItem, { borderBottomWidth: 0 }]}>
                <View style={[styles.statIconContainer, { backgroundColor: theme.background }]}>
                  <Ionicons name="time" size={20} color={theme.primary} />
                </View>
                <View style={styles.statContent}>
                  <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                    Dernière dépense
                  </Text>
                  <Text style={[styles.statValue, { color: theme.text }]}>
                    {formatDate(lastTransaction.date)}
                  </Text>
                </View>
              </View>
            )}
          </View>
        </View>

        {/* Historique des transactions */}
        <View style={styles.transactionsSection}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              Activité récente
            </Text>
            {mergedItems.length > 5 && (
              <TouchableOpacity style={styles.boutonShowAll} onPress={() => setHandleAllShow(!handleAllShow)}>
                <Text style={[styles.boutonShowAllText, { color: theme.primary }]}>
                  {handleAllShow ? 'Réduire' : 'Tout afficher'}
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Filtres */}
          <View style={styles.filterBar}>
            <TouchableOpacity style={styles.filterChip} onPress={() => setShowTransactions(v => !v)}>
              <Ionicons
                name={showTransactions ? 'checkbox' : 'square-outline'}
                size={16}
                color={showTransactions ? theme.primary : theme.textLight}
              />
              <Text style={[styles.filterChipText, { color: showTransactions ? theme.text : theme.textLight }]}>
                Transactions
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.filterChip} onPress={() => setShowBudgets(v => !v)}>
              <Ionicons
                name={showBudgets ? 'checkbox' : 'square-outline'}
                size={16}
                color={showBudgets ? theme.primary : theme.textLight}
              />
              <Text style={[styles.filterChipText, { color: showBudgets ? theme.text : theme.textLight }]}>
                Budgets
              </Text>
            </TouchableOpacity>
          </View>
          
          {itemsToDisplay.length > 0 ? (
            itemsToDisplay.map((item) => item._kind === 'transaction' ? (
  <View
    key={item.id}
    style={[styles.transactionCard, { backgroundColor: theme.backgroundCard }]}
  >
    <TouchableOpacity
      style={styles.checkButtonContainer}
      onPress={() => toggleTransactionCheck(currentMonth, item.id)}
      hitSlop={{ top: 15, bottom: 15, left: 15, right: 10 }}
    >
      <Ionicons
        name={item.isChecked ? 'checkmark-circle' : 'ellipse-outline'}
        size={22}
        color={item.isChecked ? theme.success : theme.textLight}
      />
    </TouchableOpacity>
    <TouchableOpacity
      style={styles.transactionMain}
      onPress={() => navigateToEditExpense(item.id)}
      activeOpacity={0.7}
    >
      <View style={[styles.transactionLeft, item.isChecked && { opacity: 0.5 }]}>
        <View style={[styles.transactionIcon, { backgroundColor: envelope.color + '20' }]}>
          <Text style={styles.transactionEmoji}>{envelope.icon}</Text>
        </View>
        <View style={styles.transactionInfo}>
          <Text style={[styles.transactionDescription, { color: theme.text }]}>{item.description}</Text>
          <Text style={[styles.transactionDate, { color: theme.textSecondary }]}>{formatDate(item.date)}</Text>
        </View>
      </View>
      <View style={[styles.transactionRight, item.isChecked && { opacity: 0.5 }]}>
        <Text style={[styles.transactionAmount, { color: item.amount < 0 ? theme.success : theme.error }]}>
          {item.amount < 0 ? '+ ' : '- '}{formatCurrency(Math.abs(item.amount))}
        </Text>
        <Ionicons name="chevron-forward" size={16} color={theme.textLight} style={styles.chevron} />
      </View>
    </TouchableOpacity>
    <TouchableOpacity
      style={[styles.deleteButtonTransaction, { backgroundColor: theme.errorLight }]}
      onPress={() => Alert.alert('Supprimer la transaction', `Voulez-vous vraiment supprimer "${item.description}" ?`, [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Supprimer', onPress: () => deleteExpense(item.id, item.envelopeId, item.amount), style: 'destructive' },
      ])}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
    >
      <Ionicons name="trash-outline" size={18} color={theme.error} />
    </TouchableOpacity>
  </View>
) : (() => {
  const cfg = HISTORY_CONFIG[item.type] ?? { icon: 'ellipse', color: theme.primary, label: '' };
  return (
    <View key={item.id} style={[styles.historyCard, { backgroundColor: theme.backgroundCard }]}>
      <View style={styles.historyIconContainer}>
        <View style={[styles.historyIconCircle, { backgroundColor: (item.envelopeColor ?? envelope.color) + '28' }]}>
          <Text style={styles.historyEmoji}>{item.envelopeIcon ?? envelope.icon}</Text>
        </View>
        <View style={[styles.historyBadge, { backgroundColor: cfg.color }]}>
          <Ionicons name={cfg.icon} size={8} color="#fff" />
        </View>
      </View>
      <View style={styles.historyInfo}>
        <Text style={[styles.historyLabel, { color: theme.textSecondary }]}>{cfg.label}</Text>
        <Text style={[styles.historyMois, { color: theme.textLight }]}>
          {new Date(item.month + '-01').toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
        </Text>
      </View>
      <View style={styles.historyRight}>
        {item.type === 'allocation_update' && (
          <Text style={[styles.historyAmount, { color: theme.textSecondary }]}>
            {formatCurrency(item.oldAmount)} → {formatCurrency(item.newAmount)}
          </Text>
        )}
        {item.type === 'envelope_added' && <Text style={[styles.historyAmount, { color: '#4CAF50' }]}>Créée</Text>}
        {item.type === 'envelope_deleted' && <Text style={[styles.historyAmount, { color: '#F44336' }]}>Supprimée</Text>}
      </View>
    </View>
  );
})())
            // legacy commented block removed
            //         ]}>
            //           <Text style={styles.transactionEmoji}>{envelope.icon}</Text>
            //         </View>
                    
            //         <View style={styles.transactionInfo}>
            //           <Text style={[styles.transactionDescription, { color: theme.text }]}>
            //             {transaction.description}
            //           </Text>
            //           <View style={styles.transactionMeta}>
            //             <Text style={[styles.transactionDate, { color: theme.textSecondary }]}>
            //               {formatDate(transaction.date)}
            //             </Text>
            //           </View>
            //         </View>
            //       </View>
            
            //       <View style={styles.transactionRight}>
            //         <Text style={[
            //           styles.transactionAmount, 
            //           { color: transaction.amount < 0 ? theme.success : theme.error } // 🟢 Vert si remboursement, 🔴 Rouge si dépense
            //         ]}>
            //           {transaction.amount < 0 ? '+ ' : '- '}
            //           {formatCurrency(Math.abs(transaction.amount))}
            //         </Text>
            //         <Ionicons name="chevron-forward" size={16} color={theme.textLight} style={styles.chevron} />
            //       </View>
            //     </TouchableOpacity>
            
            //     <TouchableOpacity 
            //       style={[styles.deleteButtonTransaction, { backgroundColor: theme.errorLight }]}
            //       onPress={() => {
            //         Alert.alert(
            //           "Supprimer la transaction",
            //           `Voulez-vous vraiment supprimer "${transaction.description}" ?`,
            //           [
            //             { text: "Annuler", style: "cancel" },
            //             {
            //               text: "Supprimer",
            //               onPress: () => deleteExpense(transaction.id, transaction.envelopeId, transaction.amount),
            //               style: "destructive"
            //             }
            //           ]
            //         );
            //       }}
            //       hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            //     >
            //       <Ionicons name="trash-outline" size={18} color={theme.error} />
            //     </TouchableOpacity>
            //   </View>
          ) : (
            <View style={[styles.emptyTransactions, { backgroundColor: theme.backgroundCard }]}>
              <Ionicons name="receipt-outline" size={48} color={theme.textLight} />
              <Text style={[styles.emptyText, { color: theme.textSecondary }]}>Aucune activité</Text>
              <Text style={[styles.emptySubtext, { color: theme.textLight }]}>
                Les dépenses et modifications apparaîtront ici
              </Text>
            </View>
          )}
        </View>

        {/* Actions du bas */}
        <View style={styles.actionsSection}>
          {!envelope.isDefault && (
            <TouchableOpacity
              style={[styles.actionButton, { 
                backgroundColor: theme.backgroundCard,
                borderColor: theme.error 
              }]}
              onPress={handleDelete}
            >
              <Ionicons name="trash-outline" size={20} color={theme.error} />
              <Text style={[styles.actionButtonText, { color: theme.error }]}>
                Supprimer cette enveloppe
              </Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={[styles.actionButton, { 
              backgroundColor: theme.backgroundCard,
              borderColor: theme.textSecondary // Couleur plus neutre que du rouge erreur pour masquer
            }]}
            onPress={handleHide} // 👈 Appelle la nouvelle fonction ici
          >
            <Ionicons name="eye-off-outline" size={20} color={theme.textSecondary} />
            <Text style={[styles.actionButtonText, { color: theme.textSecondary }]}>
              {envelope.isHidden ? "Réafficher cette enveloppe" : "Masquer cette enveloppe"}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.actionButton, { 
              backgroundColor: theme.backgroundCard,
              borderColor: theme.success 
            }]}
            onPress={handleModifier}
          >
            <Ionicons name="create-outline" size={20} color={theme.success} />
            <Text style={[styles.actionButtonText, { color: theme.success }]}>
              Modifier cette enveloppe
            </Text>
          </TouchableOpacity>
        </View>
        
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  errorText: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 24,
  },
  backButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    padding: 32,
    paddingTop: 60,
    alignItems: 'center',
  },
  headerContent: {
    alignItems: 'center',
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  icon: {
    fontSize: 40,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  summaryCard: {
    margin: 16,
    marginTop: -32,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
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
  progressSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  progressBar: {
    flex: 1,
    height: 10,
    borderRadius: 5,
    overflow: 'hidden',
    marginRight: 10,
  },
  progressFill: {
    height: '100%',
    borderRadius: 5,
  },
  progressText: {
    fontSize: 14,
    fontWeight: '600',
    width: 45,
  },
  badgesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
  },
  badgeText: {
    fontSize: 12,
    marginLeft: 4,
    fontWeight: '500',
  },
  // CHANGEMENT : Conteneur horizontal pour aligner les boutons côte à côte
  quickActionsContainer: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 16,
    gap: 12, 
  },
  // CHANGEMENT : flex: 1 permet aux boutons de prendre la même largeur
  addExpenseButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
  },
  addExpenseText: {
    fontSize: 15,
    fontWeight: '600',
    marginLeft: 6,
  },
  statsSection: {
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  statsCard: {
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  statIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  statContent: {
    flex: 1,
  },
  statLabel: {
    fontSize: 13,
    marginBottom: 2,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  transactionsSection: {
    padding: 16,
    paddingTop: 0,
  },
  transactionCard: {
    flexDirection: 'row',
    alignItems: 'stretch',
    borderRadius: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
    overflow: 'hidden',
  },
  transactionMain: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 8,
  },
  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  transactionIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  transactionEmoji: {
    fontSize: 20,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionDescription: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  transactionMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  transactionDate: {
    fontSize: 12,
  },
  transactionRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  chevron: {
    opacity: 0.4,
  },
  deleteButtonTransaction: {
    width: 44,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 'auto',
  },
  emptyTransactions: {
    borderRadius: 12,
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    marginTop: 12,
    fontWeight: '600',
  },
  emptySubtext: {
    fontSize: 12,
    marginTop: 4,
    textAlign: 'center',
  },
  actionsSection: {
    padding: 16,
    paddingTop: 0,
    gap: 10,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  rolloverBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  rolloverDisabledBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  rolloverText: {
    fontSize: 11,
    marginLeft: 4,
    fontWeight: '500',
  },
  boutonShowAll: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  boutonShowAllText: {
    fontSize: 14,
    fontWeight: '600',
  },
  // À AJOUTER dans ton StyleSheet.create
  checkButtonContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingLeft: 14,
    paddingRight: 4,
  },
  rolloverSection: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  rolloverTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  rolloverTriggerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  rolloverTriggerText: {
    fontSize: 15,
    fontWeight: '600',
  },
  rolloverGrid: {
    borderRadius: 12,
    padding: 10,
    marginTop: 8,
    borderWidth: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  rolloverOption: {
    flex: 1,
    minWidth: '45%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 8,
    borderWidth: 1,
    gap: 6,
  },
  rolloverOptionText: {
    fontSize: 12,
    fontWeight: '500',
  },
  sectionHeaderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,          // Espace entre l'icône et le texte
    marginBottom: 8, // Espace avant le bouton de sélection
    marginTop: 6,    // Léger espace au-dessus pour décoller du bloc précédent
  },
  sectionTitleReport: {
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'uppercase', // Optionnel : donne un look "titre de catégorie" très propre
    letterSpacing: 0.5,         // Donne de l'air aux lettres en majuscules
    opacity: 0.9,
  },
  filterBar: { flexDirection: 'row', gap: 16, paddingHorizontal: 16, paddingBottom: 12 },
  filterChip: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  filterChipText: { fontSize: 13, fontWeight: '600' },
  historyCard: {
    flexDirection: 'row', alignItems: 'center', borderRadius: 12, marginBottom: 8,
    marginHorizontal: 16, padding: 12, gap: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06, shadowRadius: 2, elevation: 1,
  },
  historyIconContainer: { width: 44, height: 44, flexShrink: 0 },
  historyIconCircle: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  historyEmoji: { fontSize: 20 },
  historyBadge: {
    position: 'absolute', bottom: 0, right: 0, width: 17, height: 17,
    borderRadius: 9, justifyContent: 'center', alignItems: 'center',
    borderWidth: 1.5, borderColor: '#fff',
  },
  historyInfo: { flex: 1 },
  historyLabel: { fontSize: 11, marginBottom: 1 },
  historyMois: { fontSize: 12 },
  historyRight: { alignItems: 'flex-end' },
  historyAmount: { fontSize: 12, fontWeight: '600' },
});