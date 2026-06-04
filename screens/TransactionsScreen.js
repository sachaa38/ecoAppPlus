import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useAppNavigation } from '../hooks/useAppNavigation';
import { useBudgetStore } from '../store/budgetStore';
import { useCurrencyFormatter } from '../utils/currency';

const HISTORY_CONFIG = {
  allocation_update: { icon: 'pencil',  color: '#FF9800', label: 'Modification budget' },
  envelope_added:    { icon: 'add',     color: '#4CAF50', label: 'Enveloppe ajoutée'   },
  envelope_deleted:  { icon: 'close',   color: '#F44336', label: 'Enveloppe supprimée' },
};

export default function TransactionsScreen() {
  const theme = useTheme();

  const currentMonth = useBudgetStore(state => state.currentMonth);
  const monthlyBudgets = useBudgetStore(state => state.monthlyBudgets);
  const transactions = useBudgetStore(state => state.transactions);
  const deleteExpense = useBudgetStore(state => state.deleteExpense);
  const budgetHistory = useBudgetStore(state => state.budgetHistory);
  const premium = useBudgetStore(state => state.isPremium);
  const { navigateToAddExpense, navigateToEditExpense } = useAppNavigation();
  const formatCurrency = useCurrencyFormatter();
  const toggleTransactionCheck = useBudgetStore(state => state.toggleTransactionCheck);

  const [searchQuery, setSearchQuery] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [showTransactions, setShowTransactions] = useState(true);
  const [showBudgets, setShowBudgets] = useState(true);

  const currentBudget = monthlyBudgets[currentMonth];

  useEffect(() => {
    setRefreshKey(prev => prev + 1);
  }, [transactions, monthlyBudgets]);

  // ── Transactions enrichies ─────────────────────────────────────────────────
  const allowedEnvelopeIds = currentBudget?.envelopes
    ? (premium ? currentBudget.envelopes : currentBudget.envelopes.slice(0, 3)).map(e => e.id)
    : [];

  const enrichedTransactions = (transactions[currentMonth] || [])
    .filter(txn => allowedEnvelopeIds.includes(txn.envelopeId))
    .map(txn => {
      const envelope = currentBudget?.envelopes.find(e => e.id === txn.envelopeId);
      return {
        ...txn,
        _kind: 'transaction',
        envelopeName: envelope?.name || 'Enveloppe supprimée',
        envelopeIcon: envelope?.icon || '❓',
        envelopeColor: envelope?.color || '#BDBDBD',
        searchableDate: txn.date ? new Date(txn.date).toLocaleDateString('fr-FR') : '',
      };
    });

  // ── Budget history du mois ─────────────────────────────────────────────────
  const monthHistory = budgetHistory
    .filter(e => e.month === currentMonth)
    .map(e => ({ ...e, _kind: 'budget' }));

  // ── Fusion + filtre cases à cocher ────────────────────────────────────────
  const activeItems = [
    ...(showTransactions ? enrichedTransactions : []),
    ...(showBudgets ? monthHistory : []),
  ];

  // ── Filtre recherche ───────────────────────────────────────────────────────
  const filteredItems = activeItems.filter(item => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    if (item._kind === 'transaction') {
      return (
        item.description.toLowerCase().includes(q) ||
        item.envelopeName.toLowerCase().includes(q) ||
        item.searchableDate.includes(q) ||
        item.amount.toString().includes(q)
      );
    }
    // budget history
    const config = HISTORY_CONFIG[item.type];
    return (
      item.envelopeName.toLowerCase().includes(q) ||
      (config?.label.toLowerCase().includes(q) ?? false)
    );
  });

  // ── Tri par date ───────────────────────────────────────────────────────────
  const sortedItems = [...filteredItems].sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  );

  // ── Helpers date ───────────────────────────────────────────────────────────
  const formatDate = (d) =>
    new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });

  const formatFullDate = (d) =>
    new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

  // ── Groupement par date ────────────────────────────────────────────────────
  const grouped = sortedItems.reduce((acc, item) => {
    const key = formatFullDate(item.date);
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});

  const totalSpent = enrichedTransactions
    .filter(t => showTransactions)
    .reduce((s, t) => s + t.amount, 0);

  // ── Render transaction ─────────────────────────────────────────────────────
  const renderTransaction = (transaction) => (
    <View key={transaction.id} style={[styles.transactionCard, { backgroundColor: theme.backgroundCard }]}>
      <TouchableOpacity
        style={styles.checkButtonContainer}
        onPress={() => toggleTransactionCheck(currentMonth, transaction.id)}
        hitSlop={{ top: 15, bottom: 15, left: 15, right: 10 }}
      >
        <Ionicons
          name={transaction.isChecked ? 'checkmark-circle' : 'ellipse-outline'}
          size={22}
          color={transaction.isChecked ? theme.success : theme.textLight}
        />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.transactionMain}
        onPress={() => navigateToEditExpense(transaction.id)}
        activeOpacity={0.7}
      >
        <View style={[styles.transactionLeft, transaction.isChecked && { opacity: 0.5 }]}>
          <View style={[styles.transactionIcon, { backgroundColor: transaction.envelopeColor + '20' }]}>
            <Text style={styles.transactionEmoji}>{transaction.envelopeIcon}</Text>
          </View>
          <View style={styles.transactionInfo}>
            <Text style={[styles.transactionDescription, { color: theme.text }]}>
              {transaction.description}
            </Text>
            <View style={styles.transactionMeta}>
              <Text style={[styles.transactionEnvelope, { color: theme.textSecondary }]}>
                {transaction.envelopeName}
              </Text>
              <Text style={[styles.metaDot, { color: theme.textLight }]}> • </Text>
              <Text style={[styles.transactionDate, { color: theme.textSecondary }]}>
                {formatDate(transaction.date)}
              </Text>
            </View>
          </View>
        </View>
        <View style={[styles.transactionRight, transaction.isChecked && { opacity: 0.5 }]}>
          <Text style={[styles.transactionAmount, { color: transaction.amount > 0 ? theme.error : theme.success }]}>
            {transaction.amount > 0
              ? `-${formatCurrency(Math.abs(transaction.amount))}`
              : `+${formatCurrency(Math.abs(transaction.amount))}`}
          </Text>
          <Ionicons name="chevron-forward" size={16} color={theme.textLight} style={styles.chevron} />
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.deleteButton, { backgroundColor: theme.errorLight }]}
        onPress={() =>
          Alert.alert(
            'Supprimer la transaction',
            `Voulez-vous vraiment supprimer "${transaction.description}" ?`,
            [
              { text: 'Annuler', style: 'cancel' },
              { text: 'Supprimer', onPress: () => deleteExpense(transaction.id, transaction.envelopeId, transaction.amount), style: 'destructive' },
            ]
          )
        }
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Ionicons name="trash-outline" size={18} color={theme.error} />
      </TouchableOpacity>
    </View>
  );

  // ── Render entrée budget history ───────────────────────────────────────────
  const renderHistoryEntry = (entry) => {
    const config = HISTORY_CONFIG[entry.type] ?? { icon: 'ellipse', color: theme.primary, label: '' };
    return (
      <View key={entry.id} style={[styles.historyCard, { backgroundColor: theme.backgroundCard }]}>
        <View style={styles.historyIconContainer}>
          <View style={[styles.historyIconCircle, { backgroundColor: (entry.envelopeColor ?? theme.primary) + '28' }]}>
            <Text style={styles.historyEmoji}>{entry.envelopeIcon ?? '📁'}</Text>
          </View>
          <View style={[styles.historyBadge, { backgroundColor: config.color }]}>
            <Ionicons name={config.icon} size={8} color="#fff" />
          </View>
        </View>

        <View style={styles.historyInfo}>
          <Text style={[styles.historyLabel, { color: theme.textSecondary }]}>{config.label}</Text>
          <Text style={[styles.historyName, { color: theme.text }]}>{entry.envelopeName}</Text>
        </View>

        <View style={styles.historyRight}>
          {entry.type === 'allocation_update' && (
            <Text style={[styles.historyAmount, { color: theme.textSecondary }]}>
              {formatCurrency(entry.oldAmount)} → {formatCurrency(entry.newAmount)}
            </Text>
          )}
          {entry.type === 'envelope_added' && (
            <Text style={[styles.historyAmount, { color: '#4CAF50' }]}>Créée</Text>
          )}
          {entry.type === 'envelope_deleted' && (
            <Text style={[styles.historyAmount, { color: '#F44336' }]}>Supprimée</Text>
          )}
        </View>
      </View>
    );
  };

  // ── Render liste groupée ───────────────────────────────────────────────────
  const renderList = () => {
    const dateKeys = Object.keys(grouped);
    if (dateKeys.length === 0) {
      return (
        <View style={[styles.emptyContainer, { backgroundColor: theme.background }]}>
          <Ionicons name="receipt-outline" size={64} color="#BDBDBD" />
          <Text style={styles.emptyText}>Aucun élément</Text>
          <Text style={styles.emptySubtext}>Vos dépenses et modifications apparaîtront ici</Text>
        </View>
      );
    }
    return (
      <ScrollView contentContainerStyle={styles.listContainer}>
        {dateKeys.map(dateKey => (
          <View key={dateKey} style={styles.dateGroup}>
            <Text style={[styles.dateHeader, { color: theme.textSecondary }]}>{dateKey}</Text>
            {grouped[dateKey].map(item =>
              item._kind === 'transaction'
                ? renderTransaction(item)
                : renderHistoryEntry(item)
            )}
          </View>
        ))}
      </ScrollView>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { backgroundColor: theme.backgroundHeader }]}>
        <Text style={[styles.headerTitle, { color: theme.textInverse }]}>Transactions</Text>

        {sortedItems.length > 0 && showTransactions && (
          <View style={styles.summaryContainer}>
            <Text style={[styles.summaryLabel, { color: theme.primaryLight }]}>Total dépensé ce mois</Text>
            <Text style={styles.summaryAmount}>{formatCurrency(totalSpent)}</Text>
            <Text style={[styles.summaryCount, { color: theme.primaryLight }]}>
              {enrichedTransactions.length} transaction{enrichedTransactions.length > 1 ? 's' : ''}
            </Text>
          </View>
        )}

        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#757575" />
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#BDBDBD"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color="#757575" />
            </TouchableOpacity>
          )}
        </View>

        {/* Filtres */}
        <View style={styles.filterBar}>
          <TouchableOpacity style={styles.filterChip} onPress={() => setShowTransactions(v => !v)}>
            <Ionicons
              name={showTransactions ? 'checkbox' : 'square-outline'}
              size={18}
              color={showTransactions ? '#fff' : 'rgba(255,255,255,0.6)'}
            />
            <Text style={[styles.filterChipText, { color: showTransactions ? '#fff' : 'rgba(255,255,255,0.6)' }]}>
              Transactions
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.filterChip} onPress={() => setShowBudgets(v => !v)}>
            <Ionicons
              name={showBudgets ? 'checkbox' : 'square-outline'}
              size={18}
              color={showBudgets ? '#fff' : 'rgba(255,255,255,0.6)'}
            />
            <Text style={[styles.filterChipText, { color: showBudgets ? '#fff' : 'rgba(255,255,255,0.6)' }]}>
              Budgets
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {renderList()}

      <TouchableOpacity
        style={[styles.addButton, { backgroundColor: theme.primary }]}
        onPress={() => navigateToAddExpense()}
      >
        <Ionicons name="add" size={28} color="#FFF" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: 20, paddingTop: 60, paddingBottom: 16 },
  headerTitle: { fontSize: 28, fontWeight: 'bold', marginBottom: 16 },
  summaryContainer: {
    backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 12, padding: 16,
    marginBottom: 16, alignItems: 'center',
  },
  summaryLabel: { fontSize: 12, marginBottom: 4 },
  summaryAmount: { fontSize: 28, fontWeight: 'bold', color: '#FFF', marginBottom: 4 },
  summaryCount: { fontSize: 13 },
  searchContainer: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF',
    borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 12,
  },
  searchInput: { flex: 1, marginLeft: 8, fontSize: 14, color: '#212121' },
  filterBar: { flexDirection: 'row', gap: 12 },
  filterChip: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  filterChipText: { fontSize: 13, fontWeight: '600' },
  listContainer: { padding: 16, paddingBottom: 100 },
  dateGroup: { marginBottom: 24 },
  dateHeader: { fontSize: 14, fontWeight: '600', marginBottom: 12, textTransform: 'capitalize' },
  // Transaction card
  transactionCard: {
    flexDirection: 'row', alignItems: 'stretch', borderRadius: 12,
    marginBottom: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1, shadowRadius: 2, elevation: 2, overflow: 'hidden',
  },
  checkButtonContainer: { justifyContent: 'center', alignItems: 'center', paddingLeft: 14, paddingRight: 4 },
  transactionMain: {
    flex: 1, flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', padding: 16, paddingLeft: 8, paddingRight: 8,
  },
  transactionLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  transactionIcon: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  transactionEmoji: { fontSize: 20 },
  transactionInfo: { flex: 1, gap: 8 },
  transactionDescription: { fontSize: 15, fontWeight: '600', marginBottom: 4 },
  transactionMeta: { flexDirection: 'row', alignItems: 'center' },
  transactionEnvelope: { fontSize: 12 },
  metaDot: { fontSize: 12, marginHorizontal: 4 },
  transactionDate: { fontSize: 12 },
  transactionRight: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  transactionAmount: { fontSize: 16, fontWeight: 'bold' },
  chevron: { opacity: 0.4 },
  deleteButton: { width: 44, justifyContent: 'center', alignItems: 'center' },
  // Budget history card
  historyCard: {
    flexDirection: 'row', alignItems: 'center', borderRadius: 12, marginBottom: 8,
    padding: 12, paddingLeft: 14, gap: 12,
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
  historyLabel: { fontSize: 11, marginBottom: 2 },
  historyName: { fontSize: 14, fontWeight: '600' },
  historyRight: { alignItems: 'flex-end' },
  historyAmount: { fontSize: 12, fontWeight: '600' },
  // Empty
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 80 },
  emptyText: { fontSize: 18, fontWeight: '600', color: '#757575', marginTop: 16 },
  emptySubtext: { fontSize: 14, color: '#BDBDBD', marginTop: 4 },
  // FAB
  addButton: {
    position: 'absolute', bottom: 24, right: 24, width: 60, height: 60,
    borderRadius: 30, justifyContent: 'center', alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 6, elevation: 8,
  },
});
