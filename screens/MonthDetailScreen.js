import { Ionicons } from '@expo/vector-icons';
import {
  ScrollView,
  StyleSheet,
  Text,
  View
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useBudgetStore } from '../store/budgetStore';
import { useCurrencyFormatter } from '../utils/currency';

export default function MonthDetailScreen({ navigation, route }) {
  const theme = useTheme();
  const { month } = route.params;

  const monthlyBudgets = useBudgetStore(state => state.monthlyBudgets);
  const transactions = useBudgetStore(state => state.transactions);
  const formatCurrency = useCurrencyFormatter();

  const budget = monthlyBudgets[month];
  const monthTransactions = transactions[month] || [];
  const envelopes = budget?.envelopes || [];

  const formatMonth = (monthStr) => {
    const date = new Date(monthStr + '-01');
    return date.toLocaleDateString('fr-FR', { year: 'numeric', month: 'long' });
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
    });
  };

  const totalAllocated = envelopes.reduce((sum, env) => sum + env.allocatedAmount, 0);
  const totalSpent = envelopes.reduce((sum, env) => sum + env.spentAmount, 0);
  const totalRemaining = totalAllocated - totalSpent;
  const usagePercent = totalAllocated > 0
    ? Math.min((totalSpent / totalAllocated) * 100, 100)
    : 0;

  const envelopesWithSpending = envelopes
    .filter(env => env.allocatedAmount > 0 || env.spentAmount > 0)
    .sort((a, b) => b.spentAmount - a.spentAmount);

  const getEnvelopeName = (envelopeId) => {
    const env = envelopes.find(e => e.id === envelopeId);
    return env ? `${env.icon} ${env.name}` : 'Inconnu';
  };

  const getEnvelopeColor = (envelopeId) => {
    const env = envelopes.find(e => e.id === envelopeId);
    return env?.color || '#999';
  };

  // Trier les transactions par date décroissante
  const sortedTransactions = [...monthTransactions].sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  );

  if (!budget) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
          Aucune donnée pour ce mois
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Résumé global */}
        <View style={[styles.summaryCard, { backgroundColor: theme.backgroundHeader }]}>
          <Text style={[styles.summaryMonth, { color: theme.textInverse }]}>
            {formatMonth(month)}
          </Text>

          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryLabel, { color: theme.primaryLight }]}>Alloué</Text>
              <Text style={[styles.summaryValue, { color: theme.textInverse }]}>
                {formatCurrency(totalAllocated)}
              </Text>
            </View>
            <View style={[styles.summaryDivider, { backgroundColor: theme.primaryLight + '40' }]} />
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryLabel, { color: theme.primaryLight }]}>Dépensé</Text>
              <Text style={[styles.summaryValue, { color: theme.textInverse }]}>
                {formatCurrency(totalSpent)}
              </Text>
            </View>
            <View style={[styles.summaryDivider, { backgroundColor: theme.primaryLight + '40' }]} />
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryLabel, { color: theme.primaryLight }]}>Reste</Text>
              <Text style={[
                styles.summaryValue,
                { color: totalRemaining < 0 ? '#FF6B6B' : '#69F0AE' }
              ]}>
                {formatCurrency(totalRemaining)}
              </Text>
            </View>
          </View>

          {/* Barre globale */}
          <View style={styles.globalProgressContainer}>
            <View style={[styles.globalProgressBar, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
              <View style={[
                styles.globalProgressFill,
                {
                  width: usagePercent < 0 ? 0 : `${usagePercent}%`,
                  backgroundColor: totalSpent > totalAllocated ? '#FF6B6B' : '#69F0AE',
                }
              ]} />
            </View>
            <Text style={[styles.globalProgressText, { color: theme.textInverse }]}>
              {usagePercent.toFixed(0)}%
            </Text>
          </View>
        </View>

        {/* Détail par enveloppe */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Par enveloppe
          </Text>

          {envelopesWithSpending.map((env) => {
            const envPercent = env.allocatedAmount > 0
              ? Math.min((env.spentAmount / env.allocatedAmount) * 100, 100)
              : 0;
            const isOver = env.spentAmount > env.allocatedAmount;

            return (
              <View
                key={env.id}
                style={[styles.envelopeCard, { backgroundColor: theme.backgroundCard }]}
              >
                <View style={styles.envelopeHeader}>
                  <View style={[
                    styles.envelopeIcon,
                    { backgroundColor: env.color + '20' }
                  ]}>
                    <Text style={styles.envelopeEmoji}>{env.icon}</Text>
                  </View>
                  <View style={styles.envelopeInfo}>
                    <Text style={[styles.envelopeName, { color: theme.text }]}>
                      {env.name}
                    </Text>
                    <Text style={[styles.envelopeSubtext, { color: theme.textSecondary }]}>
                      {formatCurrency(env.spentAmount)} / {formatCurrency(env.allocatedAmount)}
                    </Text>
                  </View>
                  <View style={[
                    styles.envelopeBadge,
                    { backgroundColor: isOver ? theme.errorLight : theme.successLight }
                  ]}>
                    <Text style={[
                      styles.envelopeBadgeText,
                      { color: isOver ? theme.error : theme.success }
                    ]}>
                      {isOver ? '' : ''}{formatCurrency(env.remainingAmount)}
                    </Text>
                  </View>
                </View>

                <View style={styles.envelopeProgressContainer}>
                  <View style={[styles.envelopeProgressBar, { backgroundColor: theme.divider }]}>
                    <View style={[
                      styles.envelopeProgressFill,
                      {
                        width: envPercent < 0 ? 0 : `${envPercent}%`,
                        backgroundColor: isOver ? theme.error : env.color,
                      }
                    ]} />
                  </View>
                  <Text style={[styles.envelopeProgressText, { color: theme.textSecondary }]}>
                    {envPercent.toFixed(0)}%
                  </Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* Transactions du mois */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Transactions ({sortedTransactions.length})
          </Text>

          {sortedTransactions.length === 0 ? (
            <View style={[styles.emptyCard, { backgroundColor: theme.backgroundCard }]}>
              <Ionicons name="receipt-outline" size={40} color={theme.textLight} />
              <Text style={[styles.emptyCardText, { color: theme.textSecondary }]}>
                Aucune transaction ce mois
              </Text>
            </View>
          ) : (
            sortedTransactions.map((txn) => (
              <View
                key={txn.id}
                style={[styles.transactionItem, { backgroundColor: theme.backgroundCard }]}
              >
                <View style={[
                  styles.transactionDot,
                  { backgroundColor: getEnvelopeColor(txn.envelopeId) }
                ]} />
                <View style={styles.transactionInfo}>
                  <Text style={[styles.transactionDescription, { color: theme.text }]}>
                    {txn.description}
                  </Text>
                  <Text style={[styles.transactionEnvelope, { color: theme.textSecondary }]}>
                    {getEnvelopeName(txn.envelopeId)}
                  </Text>
                </View>
                <View style={styles.transactionRight}>
                  {/* <Text style={[styles.transactionAmount, { color: theme.error }]}>
                    -{formatCurrency(txn.amount)}
                  </Text> */}
                  <Text 
                    style={[
                      styles.transactionAmount, 
                      { color: txn.amount < 0 ? theme.success : theme.error } // Vert si négatif (gain), Rouge si positif (dépense)
                    ]}
                  >
                    {(() => {
                      const positiveAmount = Math.abs(txn.amount);
                      const formatted = formatCurrency(positiveAmount);
                      
                      // Si le montant d'origine est négatif (< 0), c'est une rentrée d'argent / remboursement (+)
                      // Si le montant d'origine est positif (> 0), c'est une sortie / dépense (-)
                      return txn.amount < 0 ? `+${formatted}` : `-${formatted}`;
                    })()}
                  </Text>
                  <Text style={[styles.transactionDate, { color: theme.textLight }]}>
                    {formatDate(txn.date)}
                  </Text>
                </View>
              </View>
            ))
          )}
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 40,
    fontSize: 16,
  },
  // Résumé
  summaryCard: {
    padding: 24,
    paddingTop: 20,
  },
  summaryMonth: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
    textTransform: 'capitalize',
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
    marginVertical: 4,
  },
  summaryLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  globalProgressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  globalProgressBar: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  globalProgressFill: {
    height: '100%',
    borderRadius: 4,
  },
  globalProgressText: {
    fontSize: 13,
    fontWeight: 'bold',
    width: 40,
    textAlign: 'right',
  },
  // Sections
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  // Enveloppes
  envelopeCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  envelopeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  envelopeIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  envelopeEmoji: {
    fontSize: 22,
  },
  envelopeInfo: {
    flex: 1,
  },
  envelopeName: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 2,
  },
  envelopeSubtext: {
    fontSize: 12,
  },
  envelopeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  envelopeBadgeText: {
    fontSize: 13,
    fontWeight: 'bold',
  },
  envelopeProgressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  envelopeProgressBar: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  envelopeProgressFill: {
    height: '100%',
    borderRadius: 3,
  },
  envelopeProgressText: {
    fontSize: 12,
    fontWeight: '600',
    width: 36,
    textAlign: 'right',
  },
  // Transactions
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 10,
    marginBottom: 8,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
  },
  transactionDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 12,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionDescription: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 2,
  },
  transactionEnvelope: {
    fontSize: 12,
  },
  transactionRight: {
    alignItems: 'flex-end',
  },
  transactionAmount: {
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  transactionDate: {
    fontSize: 11,
  },
  // Empty state
  emptyCard: {
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
  },
  emptyCardText: {
    fontSize: 14,
    marginTop: 12,
  },
  bottomSpacer: {
    height: 24,
  },
});