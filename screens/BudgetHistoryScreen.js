import { Ionicons } from '@expo/vector-icons';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../contexts/ThemeContext';
import { useBudgetStore } from '../store/budgetStore';
import { useCurrencyFormatter } from '../utils/currency';

const TYPE_CONFIG = {
  allocation_update: { icon: 'pencil',       label: 'Modification budget',  badgeColor: '#FF9800' },
  envelope_added:    { icon: 'add',          label: 'Enveloppe ajoutée',    badgeColor: '#4CAF50' },
  envelope_deleted:  { icon: 'close',        label: 'Enveloppe supprimée',  badgeColor: '#F44336' },
};

export default function BudgetHistoryScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const budgetHistory = useBudgetStore(state => state.budgetHistory);
  const formatCurrency = useCurrencyFormatter();

  const formatDate = (iso) => {
    const d = new Date(iso);
    return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) +
      ' à ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  };

  const formatMonth = (monthStr) =>
    new Date(monthStr + '-01').toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });

  const renderDetail = (entry) => {
    if (entry.type === 'allocation_update') {
      return `${formatCurrency(entry.oldAmount)} → ${formatCurrency(entry.newAmount)}`;
    }
    if (entry.type === 'envelope_added') return 'Nouvelle enveloppe';
    if (entry.type === 'envelope_deleted') return `Budget : ${formatCurrency(entry.oldAmount)}`;
    return '';
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom, 16) + 16 }]}
        showsVerticalScrollIndicator={false}
      >
        {budgetHistory.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="time-outline" size={48} color={theme.textLight} />
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              Aucune modification enregistrée pour le moment.
            </Text>
          </View>
        ) : (
          budgetHistory.map((entry) => {
            const config = TYPE_CONFIG[entry.type] ?? { icon: 'ellipse-outline', label: entry.type };
            return (
              <View key={entry.id} style={[styles.card, { backgroundColor: theme.backgroundCard, borderLeftColor: config.badgeColor }]}>
                <View style={styles.iconContainer}>
                  <View style={[styles.iconWrapper, { backgroundColor: (entry.envelopeColor ?? theme.primary) + '28' }]}>
                    <Text style={styles.iconEmoji}>{entry.envelopeIcon ?? '📁'}</Text>
                  </View>
                  <View style={[styles.badge, { backgroundColor: config.badgeColor }]}>
                    <Ionicons name={config.icon} size={9} color="#fff" />
                  </View>
                </View>
                <View style={styles.cardBody}>
                  <View style={styles.cardTop}>
                    <Text style={[styles.label, { color: theme.text }]}>{config.label}</Text>
                    <Text style={[styles.month, { color: theme.textSecondary }]}>
                      {formatMonth(entry.month)}
                    </Text>
                  </View>
                  <Text style={[styles.envelopeName, { color: theme.primary }]}>
                    {entry.envelopeName}
                  </Text>
                  <Text style={[styles.detail, { color: theme.textSecondary }]}>
                    {renderDetail(entry)}
                  </Text>
                  <Text style={[styles.date, { color: theme.textLight }]}>
                    {formatDate(entry.date)}
                  </Text>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 12 },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80, gap: 12 },
  emptyText: { fontSize: 15, textAlign: 'center', maxWidth: 260 },
  card: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 14,
    gap: 12,
    borderLeftWidth: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  iconContainer: { width: 44, height: 44, flexShrink: 0 },
  iconWrapper: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  iconEmoji: { fontSize: 20 },
  badge: { position: 'absolute', bottom: 0, right: 0, width: 18, height: 18, borderRadius: 9, justifyContent: 'center', alignItems: 'center', borderWidth: 1.5, borderColor: '#fff' },
  cardBody: { flex: 1, gap: 2 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { fontSize: 14, fontWeight: '600' },
  month: { fontSize: 12 },
  envelopeName: { fontSize: 15, fontWeight: '700' },
  detail: { fontSize: 14 },
  date: { fontSize: 12, marginTop: 2 },
});
