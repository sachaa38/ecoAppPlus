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

export default function TransactionsScreen() {
  const theme = useTheme()

  const currentMonth = useBudgetStore(state => state.currentMonth);
  const monthlyBudgets = useBudgetStore(state => state.monthlyBudgets);
  const transactions = useBudgetStore(state => state.transactions);
  const deleteExpense = useBudgetStore(state => state.deleteExpense);
  const { navigateToAddExpense, navigateToEditExpense } = useAppNavigation();
  const formatCurrency = useCurrencyFormatter()
  
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshKey, setRefreshKey] = useState(0); // ← Ajouter

  const currentBudget = monthlyBudgets[currentMonth];
  const currentTransactions = transactions[currentMonth] || [];
  const toggleTransactionCheck = useBudgetStore(state => state.toggleTransactionCheck);

  // ← Ajouter cet effet pour détecter les changements
  useEffect(() => {
    setRefreshKey(prev => prev + 1);
  }, [transactions, monthlyBudgets]);


  // 1. Enrichir les transactions avec les infos de l'enveloppe
  const enrichedTransactions = currentTransactions.map(transaction => {
    const envelope = currentBudget?.envelopes.find(e => e.id === transaction.envelopeId);
    
    // On pré-formate la date au format local (ex: "15/05/2026") pour faciliter la recherche textuelle
    const formattedDateStr = transaction.date 
      ? new Date(transaction.date).toLocaleDateString('fr-FR') 
      : '';

    return {
      ...transaction,
      envelopeName: envelope?.name || 'Enveloppe supprimée',
      envelopeIcon: envelope?.icon || '❓',
      envelopeColor: envelope?.color || '#BDBDBD',
      searchableDate: formattedDateStr, // On la stocke pour le filtre juste en dessous
    };
  });

  // 2. Filtrer par recherche (Description, Enveloppe, Date et Montant)
  const filteredTransactions = enrichedTransactions.filter(transaction => {
    const query = searchQuery.toLowerCase().trim();
    
    // Si la recherche est vide, on affiche tout
    if (!query) return true;

    // Critère 1 : Description (ex: "Macdo")
    const matchDescription = transaction.description.toLowerCase().includes(query);
    
    // Critère 2 : Nom de l'enveloppe (ex: "Alimentation")
    const matchEnvelope = transaction.envelopeName.toLowerCase().includes(query);
    
    // Critère 3 : Date textuelle (ex: cherche "20" ou "05" ou "2026")
    const matchDate = transaction.searchableDate.includes(query);
    
    // Critère 4 : Montant (on cherche si le montant contient les chiffres tapés)
    // Ex: Si le montant est 45.50, taper "45" ou "5" ou "45.5" fonctionnera
    const matchAmount = transaction.amount.toString().includes(query) || 
                        formatCurrency(transaction.amount).toLowerCase().includes(query);

    // On garde la transaction si ELLE CORRESPOND À L'UN des critères
    return matchDescription || matchEnvelope || matchDate || matchAmount;
  });

  // 3. Trier par date (plus récent en premier)
  const sortedTransactions = filteredTransactions.sort((a, b) => 
    new Date(b.date) - new Date(a.date)
  );

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
    });
  };

  const formatFullDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  // Grouper par date
  const groupedTransactions = sortedTransactions.reduce((groups, transaction) => {
    const dateKey = formatFullDate(transaction.date);
    
    if (!groups[dateKey]) {
      groups[dateKey] = [];
    }
    groups[dateKey].push(transaction);
    return groups;
  }, {});


// const renderTransaction = ({ item: transaction }) => (
//   <View style={[styles.transactionCard, { backgroundColor: theme.backgroundCard }]}>
//     {/* Contenu principal */}
//     <TouchableOpacity 
//       style={styles.transactionMain}
//       onPress={() => navigateToEditExpense(transaction.id)}
//       activeOpacity={0.7}
//     >
//       <View style={styles.transactionLeft}>
//         <View style={[
//           styles.transactionIcon,
//           { backgroundColor: transaction.envelopeColor + '20' }
//         ]}>
//           <Text style={styles.transactionEmoji}>{transaction.envelopeIcon}</Text>
//         </View>
        
//         <View style={styles.transactionInfo}>
//           <Text style={[styles.transactionDescription, { color: theme.text }]}>
//             {transaction.description}
//           </Text>
//           <View style={styles.transactionMeta}>
//             <Text style={[styles.transactionEnvelope, { color: theme.textSecondary }]}>
//               {transaction.envelopeName}
//             </Text>
//             <Text style={[styles.metaDot, { color: theme.textLight }]}> • </Text>
//             <Text style={[styles.transactionDate, { color: theme.textSecondary }]}>
//               {formatDate(transaction.date)}
//             </Text>
//           </View>
//         </View>
//       </View>

//       {/* <View style={styles.transactionRight}>
//   <Text style={[styles.transactionAmount, { color: theme.error }]}>
//     {formatCurrency ? formatCurrency(transaction.amount) : `${transaction.amount} €`}
//   </Text>
//   <Ionicons name="chevron-forward" size={16} color={theme.textLight} style={styles.chevron} />
// </View> */}
// <View style={styles.transactionRight}>
//   <Text style={[styles.transactionAmount, { color: transaction.amount > 0 ? theme.error : theme.success }]}>
//     {(() => {
//       // 1. On force le montant en positif pour supprimer le signe automatique du système
//       const positiveAmount = Math.abs(transaction.amount);
      
//       // 2. On formate ce chiffre positif
//       const formatted = formatCurrency ? formatCurrency(positiveAmount) : `${positiveAmount} €`;
      
//       // 3. On met le BON signe manuellement
//       return transaction.amount > 0 ? `-${formatted}` : `+${formatted}`;
//     })()}
//   </Text>
//   <Ionicons name="chevron-forward" size={16} color={theme.textLight} style={styles.chevron} />
// </View>
//     </TouchableOpacity>

//     {/* Bouton supprimer (discret) */}
//     <TouchableOpacity 
//       style={[styles.deleteButton, { backgroundColor: theme.errorLight }]}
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
// );

const renderTransaction = ({ item: transaction }) => (
  <View style={[styles.transactionCard, { backgroundColor: theme.backgroundCard }]}>
    {/* 1. AJOUT : Bouton Check (Pointage) à gauche de la transaction */}
    <TouchableOpacity
      style={styles.checkButtonContainer}
      onPress={() => toggleTransactionCheck(currentMonth, transaction.id)}
      hitSlop={{ top: 15, bottom: 15, left: 15, right: 10 }}
    >
      <Ionicons 
        name={transaction.isChecked ? "checkmark-circle" : "ellipse-outline"} 
        size={22} 
        color={transaction.isChecked ? theme.success : theme.textLight} 
      />
    </TouchableOpacity>

    {/* Contenu principal */}
    <TouchableOpacity 
      style={styles.transactionMain}
      onPress={() => navigateToEditExpense(transaction.id)}
      activeOpacity={0.7}
    >
      {/* MODIFICATION : Ajout de l'opacité si coché */}
      <View style={[styles.transactionLeft, transaction.isChecked && { opacity: 0.5 }]}>
        <View style={[
          styles.transactionIcon,
          { backgroundColor: transaction.envelopeColor + '20' }
        ]}>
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

      {/* MODIFICATION : Ajout de l'opacité ici aussi */}
      <View style={[styles.transactionRight, transaction.isChecked && { opacity: 0.5 }]}>
        <Text style={[styles.transactionAmount, { color: transaction.amount > 0 ? theme.error : theme.success }]}>
          {(() => {
            const positiveAmount = Math.abs(transaction.amount);
            const formatted = formatCurrency ? formatCurrency(positiveAmount) : `${positiveAmount} €`;
            return transaction.amount > 0 ? `-${formatted}` : `+${formatted}`;
          })()}
        </Text>
        <Ionicons name="chevron-forward" size={16} color={theme.textLight} style={styles.chevron} />
      </View>
    </TouchableOpacity>

    {/* Bouton supprimer (discret) */}
    <TouchableOpacity 
      style={[styles.deleteButton, { backgroundColor: theme.errorLight }]}
      onPress={() => {
        Alert.alert(
          "Supprimer la transaction",
          `Voulez-vous vraiment supprimer "${transaction.description}" ?`,
          [
            { text: "Annuler", style: "cancel" },
            {
              text: "Supprimer",
              onPress: () => deleteExpense(transaction.id, transaction.envelopeId, transaction.amount),
              style: "destructive"
            }
          ]
        );
      }}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
    >
      <Ionicons name="trash-outline" size={18} color={theme.error} />
    </TouchableOpacity>
  </View>
);


const renderGroupedTransactions = () => {
  const dateKeys = Object.keys(groupedTransactions);
  
  if (dateKeys.length === 0) {
    return (
      <View style={[styles.emptyContainer, { backgroundColor: theme.background }]}>
        <Ionicons name="receipt-outline" size={64} color="#BDBDBD" />
        <Text style={styles.emptyText}>Aucune transaction</Text>
        <Text style={styles.emptySubtext}>
          Vos dépenses apparaîtront ici
        </Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.listContainer}>
      {dateKeys.map(dateKey => (
        <View key={dateKey} style={styles.dateGroup}>
          <Text style={[styles.dateHeader, { color: theme.textSecondary }]}>
            {dateKey}
          </Text>
          {groupedTransactions[dateKey].map(transaction => 
            renderTransaction({ item: transaction })  // ✅ RETIRE le View wrapper
          )}
        </View>
      ))}
    </ScrollView>
  );
};

  // Calculer le total des dépenses
  const totalSpent = sortedTransactions.reduce(
    (sum, transaction) => sum + transaction.amount, 
    0
  );

  return (
    <View style={[styles.container, {backgroundColor: theme.background}]}>
      {/* En-tête */}
      <View style={[styles.header, {backgroundColor: theme.backgroundHeader }]}>
        <Text style={[styles.headerTitle, {color: theme.textInverse}]}>Transactions</Text>
        
        {/* Résumé du mois */}
        {sortedTransactions.length > 0 && (
          <View style={styles.summaryContainer}>
            <Text style={[styles.summaryLabel, { color: theme.primaryLight }]}>Total dépensé ce mois</Text>
            <Text style={styles.summaryAmount}>
              {formatCurrency(totalSpent)}
            </Text>
            <Text style={[styles.summaryCount, { color: theme.primaryLight }]}>
              {sortedTransactions.length} transaction{sortedTransactions.length > 1 ? 's' : ''}
            </Text>
          </View>
        )}
        
        {/* Barre de recherche */}
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#757575" />
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher une transaction..."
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
      </View>

      {/* Liste des transactions */}
      {renderGroupedTransactions()}

      {/* Bouton d'ajout */}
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
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: '#6200EE',
    padding: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 16,
  },
  summaryContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#E1BEE7',
    marginBottom: 4,
  },
  summaryAmount: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 4,
  },
  summaryCount: {
    fontSize: 13,
    color: '#E1BEE7',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 14,
    color: '#212121',
  },
  listContainer: {
    padding: 16,
    paddingBottom: 100,
  },
dateGroup: {
  marginBottom: 24, // ✅ Espacement entre les groupes de dates
},
dateHeader: {
  fontSize: 14,
  fontWeight: '600',
  color: '#757575',
  marginBottom: 12, // ✅ Espacement entre le header et les cartes
  textTransform: 'capitalize',
},

  transactionCard: {
  flexDirection: 'row',
  alignItems: 'stretch',
  backgroundColor: '#FFF',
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
    padding: 16,
    paddingLeft: 8,
    paddingRight: 12,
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

  transactionEnvelope: {
  fontSize: 12,
 
},
metaDot: {
  fontSize: 12,
  marginHorizontal: 4,
},
  // transactionRight: {
  //   alignItems: 'flex-end',
  // },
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

  transactionDate: {
  fontSize: 12,
},
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#757575',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#BDBDBD',
    marginTop: 4,
  },
  addButton: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#6200EE',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
//   deleteButton: {
//   width: 36,
//   height: 36,
//   borderRadius: 18,
//   backgroundColor: '#FFEBEE',
//   justifyContent: 'center',
//   alignItems: 'center',
//   marginLeft: 8,
// },
deleteButton: {
  width: 44,
  // height: '100%',
  justifyContent: 'center',
  alignItems: 'center',
  marginLeft: 'auto',
},
checkButtonContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingLeft: 14,
    paddingRight: 4,
  },

});