import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useAppNavigation } from '../hooks/useAppNavigation';
import { useBudgetStore } from '../store/budgetStore';
import { useCurrencyFormatter } from '../utils/currency';

export default function EnvelopesScreen() {
  const theme = useTheme();
  
  const currentMonth = useBudgetStore(state => state.currentMonth);
  const monthlyBudgets = useBudgetStore(state => state.monthlyBudgets);
  const deleteEnvelope = useBudgetStore(state => state.deleteEnvelope);
  const toggleEnvelopeRollover = useBudgetStore(state => state.toggleEnvelopeRollover);
  const isPremium = useBudgetStore(state => state.isPremium);
  const formatCurrency = useCurrencyFormatter();
  const sortOrder = useBudgetStore(state => state.sortOrder);
  const toggleSort = useBudgetStore(state => state.toggleSortOrder);
  
  const { navigateToAddEnvelope, navigateToEnvelopeDetails } = useAppNavigation();
  
  const [selectedEnvelope, setSelectedEnvelope] = useState(null);
  // ✅ État pour le tri

  const currentBudget = monthlyBudgets[currentMonth];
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



  const handleDeleteEnvelope = (envelope) => {
    if (envelope.isDefault) {
      Alert.alert(
        "Action impossible",
        "Les enveloppes par défaut sont nécessaires au bon fonctionnement de l'application et ne peuvent pas être supprimées.",
        [{ text: "Compris", style: "cancel" }]
      );
      return;
    }

    Alert.alert(
      "Supprimer l'enveloppe",
      `Êtes-vous sûr de vouloir supprimer "${envelope.name}" ?\n\nCette action est irréversible et supprimera également l'historique lié.`,
      [
        {
          text: "Annuler",
          style: "cancel",
        },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: async () => {
            const result = await deleteEnvelope(envelope.id);
            if (result && !result.success) {
              Alert.alert('Action requise', result.message);
            }
          },
        },
      ],
      { cancelable: true }
    );
  };

  const renderEnvelope = ({ item: envelope }) => {
    const percentage = envelope.allocatedAmount > 0
      ? (envelope.spentAmount / envelope.allocatedAmount) * 100
      : 0;

    return (
      <TouchableOpacity
        style={[styles.envelopeCard, { backgroundColor: theme.backgroundCard }]}
        onPress={() => navigateToEnvelopeDetails(envelope.id)}
        onLongPress={() => setSelectedEnvelope(envelope.id)}
      >
        <View style={styles.envelopeContent}>
          <View style={[
            styles.iconContainer,
            { backgroundColor: envelope.color + '20' }
          ]}>
            <Text style={styles.icon}>{envelope.icon}</Text>
          </View>

          <View style={styles.envelopeInfo}>
            <View style={styles.envelopeHeader}>
              <Text style={[styles.envelopeName, { color: theme.text }]}>
                {envelope.name}
              </Text>
              {!envelope.isDefault && (
                <TouchableOpacity
                  onPress={() => handleDeleteEnvelope(envelope)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons name="trash-outline" size={20} color={theme.error} />
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.amounts}>
              <View style={styles.amountItem}>
                <Text style={[styles.amountLabel, { color: theme.textSecondary }]}>
                  Budget
                </Text>
                <Text style={[styles.amountValue, { color: theme.text }]}>
                  {formatCurrency(envelope.allocatedAmount)}
                </Text>
              </View>
              
              <View style={styles.amountItem}>
                <Text style={[styles.amountLabel, { color: theme.textSecondary }]}>
                  Dépensé
                </Text>
                <Text style={[styles.amountValue, { color: theme.error }]}>
                  {formatCurrency(envelope.spentAmount)}
                </Text>
              </View>
              
              <View style={styles.amountItem}>
                <Text style={[styles.amountLabel, { color: theme.textSecondary }]}>
                  Solde
                </Text>
                <Text style={[
                  styles.amountValue,
                  { color: envelope.remainingAmount < 0 ? theme.error : theme.success }
                ]}>
                  {formatCurrency(envelope.remainingAmount)}
                </Text>
              </View>
            </View>

            {/* Barre de progression */}
            <View style={styles.progressContainer}>
              <View style={[styles.progressBar, { backgroundColor: theme.divider }]}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${Math.min(percentage, 100)}%`,
                      backgroundColor: envelope.color,
                    },
                  ]}
                />
              </View>
              <Text style={[styles.progressText, { color: theme.textSecondary }]}>
                {percentage.toFixed(0)}%
              </Text>
            </View>

            {/* Badge de report automatique */}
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
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const customEnvelopes = envelopes.filter(e => !e.isDefault);
  const canAddMore = isPremium;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* En-tête */}
      <View style={[styles.header, { backgroundColor: theme.backgroundHeader }]}>
        <Text style={[styles.headerTitle, { color: theme.textInverse }]}>
          Mes Enveloppes
        </Text>
        <Text style={[styles.headerSubtitle, { color: theme.primaryLight }]}>
          {envelopes.length} enveloppe{envelopes.length > 1 ? 's' : ''}
        </Text>
      </View>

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

      {/* Liste des enveloppes */}
      <FlatList
        data={sortedEnvelopes}
        renderItem={renderEnvelope}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />

      {/* Bouton d'ajout */}
      <TouchableOpacity
        style={[styles.addButton, { backgroundColor: theme.primary }]}
        onPress={navigateToAddEnvelope}
      >
        <Ionicons name="add" size={28} color={theme.textInverse} />
      </TouchableOpacity>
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
    paddingBottom: 24,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
  },
  // ✅ Styles pour la barre de tri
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
  listContainer: {
    padding: 16,
    paddingBottom: 100,
  },
  envelopeCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  envelopeContent: {
    flexDirection: 'row',
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  icon: {
    fontSize: 30,
  },
  envelopeInfo: {
    flex: 1,
  },
  envelopeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  envelopeName: {
    fontSize: 18,
    fontWeight: '600',
  },
  amounts: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  amountItem: {
    flex: 1,
  },
  amountLabel: {
    fontSize: 11,
    marginBottom: 2,
  },
  amountValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressBar: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    marginRight: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    fontWeight: '600',
    width: 40,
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
  addButton: {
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
    shadowRadius: 6,
    elevation: 8,
    zIndex: 1
  },
  limitMessage: {
    position: 'absolute',
    bottom: 27,
    left: 16,
    right: 16,
    padding: 12,
    zIndex: 0,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  limitText: {
    marginLeft: 8,
    fontSize: 12,
    flex: 1,
  },
});