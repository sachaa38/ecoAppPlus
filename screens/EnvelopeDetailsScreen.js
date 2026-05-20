// import { Ionicons } from '@expo/vector-icons';
// import React, { useState } from 'react';
// import {
//   Alert,
//   ScrollView,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   View,
// } from 'react-native';
// import { useTheme } from '../contexts/ThemeContext';
// import { useAppNavigation } from '../hooks/useAppNavigation';
// import { useBudgetStore } from '../store/budgetStore';
// import { useCurrencyFormatter } from '../utils/currency';

// export default function EnvelopeDetailsScreen({ navigation, route }) {
//   const theme = useTheme();
//   const { envelopeId } = route.params;
  
//   const currentMonth = useBudgetStore(state => state.currentMonth);
//   const monthlyBudgets = useBudgetStore(state => state.monthlyBudgets);
//   const transactions = useBudgetStore(state => state.transactions);
//   const deleteEnvelope = useBudgetStore(state => state.deleteEnvelope);
//   const modifierEnvelope = useBudgetStore(state => state.updateEnvelope)
//   const toggleEnvelopeRollover = useBudgetStore(state => state.toggleEnvelopeRollover);
//   const deleteExpense = useBudgetStore(state => state.deleteExpense);
//   const formatCurrency = useCurrencyFormatter()
//   const { navigateToAddExpense, navigateToEditExpense } = useAppNavigation();
//   const [handleAllShow, setHandleAllShow] = useState(false)

//   const currentBudget = monthlyBudgets[currentMonth];
//   const envelope = currentBudget?.envelopes.find(e => e.id === envelopeId);
  
//   // Récupérer les transactions de cette enveloppe
//   const currentTransactions = transactions[currentMonth] || [];
//   const envelopeTransactions = currentTransactions
//     .filter(t => t.envelopeId === envelopeId)
//     .sort((a, b) => new Date(b.date) - new Date(a.date));

//   if (!envelope) {
//     return (
//       <View style={[styles.container, { backgroundColor: theme.background }]}>
//         <View style={styles.errorContainer}>
//           <Ionicons name="alert-circle-outline" size={64} color={theme.textLight} />
//           <Text style={[styles.errorText, { color: theme.textSecondary }]}>
//             Enveloppe introuvable
//           </Text>
//           <TouchableOpacity 
//             style={[styles.backButton, { backgroundColor: theme.primary }]}
//             onPress={() => navigation.goBack()}
//           >
//             <Text style={[styles.backButtonText, { color: theme.textInverse }]}>
//               Retour
//             </Text>
//           </TouchableOpacity>
//         </View>
//       </View>
//     );
//   }

//   // const formatCurrency = (amount) => {
//   //   return new Intl.NumberFormat('fr-FR', {
//   //     style: 'currency',
//   //     currency: 'EUR',
//   //   }).format(amount);
//   // };

//   const formatDate = (dateString) => {
//     const date = new Date(dateString);
//     return date.toLocaleDateString('fr-FR', {
//       day: 'numeric',
//       month: 'long',
//     });
//   };

//   const percentage = envelope.allocatedAmount > 0
//     ? (envelope.spentAmount / envelope.allocatedAmount) * 100
//     : 0;

//   const handleDelete = () => {
//     if (envelope.isDefault) {
//       Alert.alert(
//         'Impossible',
//         'Les enveloppes par défaut ne peuvent pas être supprimées.'
//       );
//       return;
//     }

//     Alert.alert(
//       'Supprimer l\'enveloppe',
//       `Êtes-vous sûr de vouloir supprimer "${envelope.name}" ?\n\nToutes les transactions associées seront conservées mais l'enveloppe ne sera plus visible.`,
//       [
//         { text: 'Annuler', style: 'cancel' },
//         {
//           text: 'Supprimer',
//           style: 'destructive',
//           onPress: () => {
//             deleteEnvelope(envelope.id);
//             navigation.goBack();
//           },
//         },
//       ]
//     );
//   };

// const handleModifier = () => {
//   // if (envelope.isDefault) {
//   //   Alert.alert(
//   //     "Action impossible",
//   //     "Les enveloppes par défaut ne peuvent pas être modifiées car elles sont essentielles au fonctionnement de l'application.",
//   //     [{ text: "Compris", style: "default" }]
//   //   );
//   //   return;
//   // }  

//   // Navigation fluide vers l'écran d'édition
//   navigation.navigate('EditEnvelope', { envelopeId: envelope.id });
// };

//   // Calculer les statistiques
//   const averageExpense = envelopeTransactions.length > 0
//     ? envelope.spentAmount / envelopeTransactions.length
//     : 0;

//   const lastTransaction = envelopeTransactions[0];

//  const transactionsOrdered = [...envelopeTransactions];

// // On décide quoi afficher
// const transactionsToDisplay = handleAllShow 
//   ? transactionsOrdered 
//   : transactionsOrdered.slice(0, 3);

//   return (
//     <View style={[styles.container, { backgroundColor: theme.background }]}>
//       <ScrollView showsVerticalScrollIndicator={false}>
//         {/* En-tête avec icône */}
//         <View style={[styles.header, { backgroundColor: envelope.color }]}>
//           <View style={styles.headerContent}>
//             <View style={styles.iconContainer}>
//               <Text style={styles.icon}>{envelope.icon}</Text>
//             </View>
//             <Text style={[styles.headerTitle, { color: theme.textInverse }]}>
//               {envelope.name}
//             </Text>
//           </View>
//         </View>

//         {/* Carte de résumé */}
//         <View style={[styles.summaryCard, { backgroundColor: theme.backgroundCard }]}>
//           <View style={styles.summaryRow}>
//             <View style={styles.summaryItem}>
//               <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>
//                 Budget alloué
//               </Text>
//               <Text style={[styles.summaryAmount, { color: theme.text }]}>
//                 {formatCurrency(envelope.allocatedAmount)}
//               </Text>
//             </View>
            
//             <View style={[styles.summaryDivider, { backgroundColor: theme.divider }]} />
            
//             <View style={styles.summaryItem}>
//               <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>
//                 Dépensé
//               </Text>
//               <Text style={[styles.summaryAmount, { color: theme.error }]}>
//                 {formatCurrency(envelope.spentAmount)}
//               </Text>
//             </View>
//           </View>

//           <View style={[styles.remainingContainer, { borderTopColor: theme.divider }]}>
//             <Text style={[styles.remainingLabel, { color: theme.textSecondary }]}>
//               Reste disponible
//             </Text>
//             <Text style={[
//               styles.remainingAmount,
//               { color: envelope.remainingAmount < 0 ? theme.error : theme.success }
//             ]}>
//               {formatCurrency(envelope.remainingAmount)}
//             </Text>
//           </View>

//           {/* Barre de progression */}
//           <View style={styles.progressSection}>
//             <View style={[styles.progressBar, { backgroundColor: theme.divider }]}>
//               <View style={[
//                 styles.progressFill,
//                 {
//                   width: `${Math.min(percentage, 100)}%`,
//                   backgroundColor: percentage > 100 ? theme.error : envelope.color
//                 }
//               ]} />
//             </View>
//             <Text style={[styles.progressText, { color: theme.textSecondary }]}>
//               {percentage.toFixed(0)}%
//             </Text>
//           </View>

//           {/* Badges */}
//           <View style={styles.badgesContainer}>
           
//               <TouchableOpacity 
//                 style={
//                   envelope.rolloverEnabled 
//                     ? [styles.rolloverBadge, { backgroundColor: theme.successLight }]
//                     : [styles.rolloverDisabledBadge, { backgroundColor: theme.divider }]
//                 }
//                 onPress={() => toggleEnvelopeRollover(envelope.id)}
//               >
//                 <Ionicons 
//                   name="repeat" 
//                   size={12} 
//                   color={envelope.rolloverEnabled ? theme.success : theme.textLight} 
//                 />
//                 <Text style={[
//                   styles.rolloverText, 
//                   { color: envelope.rolloverEnabled ? theme.success : theme.textLight }
//                 ]}>
//                   {envelope.rolloverEnabled ? "Report activé" : "Report désactivé"}
//                 </Text>
//               </TouchableOpacity>
            
//             {envelope.isDefault && (
//               <View style={[styles.badge, { backgroundColor: theme.warningLight }]}>
//                 <Ionicons name="star" size={14} color={theme.warning} />
//                 <Text style={[styles.badgeText, { color: theme.warning }]}>
//                   Par défaut
//                 </Text>
//               </View>
//             )}
//           </View>
//         </View>

//         {/* Bouton d'action rapide */}
//         <TouchableOpacity
//           style={[styles.addExpenseButton, { backgroundColor: theme.primary }]}
//           onPress={() => navigateToAddExpense(envelope.id)}
//         >
//           <Ionicons name="add-circle" size={24} color={theme.textInverse} />
//           <Text style={[styles.addExpenseText, { color: theme.textInverse }]}>
//             Ajouter une dépense
//           </Text>
//         </TouchableOpacity>

//         {/* Statistiques */}
//         <View style={styles.statsSection}>
//           <Text style={[styles.sectionTitle, { color: theme.text }]}>
//             Statistiques
//           </Text>
          
//           <View style={[styles.statsCard, { backgroundColor: theme.backgroundCard }]}>
//             <View style={[styles.statItem, { borderBottomColor: theme.divider }]}>
//               <View style={[styles.statIconContainer, { backgroundColor: theme.background }]}>
//                 <Ionicons name="trending-down" size={20} color={theme.error} />
//               </View>
//               <View style={styles.statContent}>
//                 <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
//                   Dépense moyenne
//                 </Text>
//                 <Text style={[styles.statValue, { color: theme.text }]}>
//                   {formatCurrency(averageExpense)}
//                 </Text>
//               </View>
//             </View>

//             <View style={[styles.statItem, { borderBottomColor: theme.divider }]}>
//               <View style={[styles.statIconContainer, { backgroundColor: theme.background }]}>
//                 <Ionicons name="calendar" size={20} color={theme.info} />
//               </View>
//               <View style={styles.statContent}>
//                 <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
//                   Dépenses ce mois
//                 </Text>
//                 <Text style={[styles.statValue, { color: theme.text }]}>
//                   {envelopeTransactions.length} transaction{envelopeTransactions.length > 1 ? 's' : ''}
//                 </Text>
//               </View>
//             </View>

//             {lastTransaction && (
//               <View style={[styles.statItem, { borderBottomWidth: 0 }]}>
//                 <View style={[styles.statIconContainer, { backgroundColor: theme.background }]}>
//                   <Ionicons name="time" size={20} color={theme.primary} />
//                 </View>
//                 <View style={styles.statContent}>
//                   <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
//                     Dernière dépense
//                   </Text>
//                   <Text style={[styles.statValue, { color: theme.text }]}>
//                     {formatDate(lastTransaction.date)}
//                   </Text>
//                 </View>
//               </View>
//             )}
//           </View>
//         </View>

//         {/* Historique des transactions */}
//         <View style={styles.transactionsSection}>
//           {/* <Text style={[styles.sectionTitle, { color: theme.text }]}>
//             Transactions récentes
//           </Text>
//           <TouchableOpacity
//           style={styles.boutonShowAll}
//           onPress={() => setHandleAllShow(!handleAllShow)}
//           >
//             <Text>{handleAllShow ? "Réduire" : "Tout afficher"}</Text>
//           </TouchableOpacity> */}
//           <View style={styles.sectionHeader}>
//   <Text style={[styles.sectionTitle, { color: theme.text }]}>
//     Transactions récentes
//   </Text>
  
//   {envelopeTransactions.length > 3 && (
//     <TouchableOpacity
//       style={styles.boutonShowAll}
//       onPress={() => setHandleAllShow(!handleAllShow)}
//     >
//       <Text style={[styles.boutonShowAllText, { color: theme.primary }]}>
//         {handleAllShow ? "Réduire" : "Tout afficher"}
//       </Text>
//     </TouchableOpacity>
//   )}
// </View>
          
//           {envelopeTransactions.length > 0 ? (
//   transactionsToDisplay.map((transaction) => (
//     <View 
//       key={transaction.id} 
//       style={[styles.transactionCard, { backgroundColor: theme.backgroundCard }]}
//     >
//       <TouchableOpacity 
//         style={styles.transactionMain}
//         onPress={() => navigateToEditExpense(transaction.id)}
//         activeOpacity={0.7}
//       >
//         <View style={styles.transactionLeft}>
//           <View style={[
//             styles.transactionIcon,
//             { backgroundColor: envelope.color + '20' }  // ✅ Utiliser l'enveloppe actuelle
//           ]}>
//             <Text style={styles.transactionEmoji}>{envelope.icon}</Text>  {/* ✅ Icône de l'enveloppe */}
//           </View>
          
//           <View style={styles.transactionInfo}>
//             <Text style={[styles.transactionDescription, { color: theme.text }]}>
//               {transaction.description}
//             </Text>
//             <View style={styles.transactionMeta}>
//               <Text style={[styles.transactionDate, { color: theme.textSecondary }]}>
//                 {formatDate(transaction.date)}
//               </Text>
//             </View>
//           </View>
//         </View>
  
//         <View style={styles.transactionRight}>
//           <Text style={[styles.transactionAmount, { color: theme.error }]}>
//             -{formatCurrency(transaction.amount)}
//           </Text>
//           <Ionicons name="chevron-forward" size={16} color={theme.textLight} style={styles.chevron} />
//         </View>
//       </TouchableOpacity>
  
//       {/* Bouton supprimer */}
//       <TouchableOpacity 
//         style={[styles.deleteButtonTransaction, { backgroundColor: theme.errorLight }]}  // ✅ Nouveau nom de style
//         onPress={() => {
//           Alert.alert(
//             "Supprimer la transaction",
//             `Voulez-vous vraiment supprimer "${transaction.description}" ?`,
//             [
//               { text: "Annuler", style: "cancel" },
//               {
//                 text: "Supprimer",
//                 onPress: () => deleteExpense(transaction.id, transaction.envelopeId, transaction.amount),
//                 style: "destructive"
//               }
//             ]
//           );
//         }}
//         hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
//       >
//         <Ionicons name="trash-outline" size={18} color={theme.error} />
//       </TouchableOpacity>
//     </View>
//   ))
//           ) : (
//             <View style={[styles.emptyTransactions, { backgroundColor: theme.backgroundCard }]}>
//               <Ionicons name="receipt-outline" size={48} color={theme.textLight} />
//               <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
//                 Aucune transaction
//               </Text>
//               <Text style={[styles.emptySubtext, { color: theme.textLight }]}>
//                 Les dépenses de cette enveloppe apparaîtront ici
//               </Text>
//             </View>
//           )}
//         </View>

//         {/* Actions */}
        
//           <View style={styles.actionsSection}>
//   {!envelope.isDefault && (
//     <TouchableOpacity
//       style={[styles.actionButton, { 
//         backgroundColor: theme.backgroundCard,
//         borderColor: theme.error 
//       }]}
//       onPress={handleDelete}
//     >
//       <Ionicons name="trash-outline" size={20} color={theme.error} />
//       <Text style={[styles.actionButtonText, { color: theme.error }]}>
//         Supprimer cette enveloppe
//       </Text>
//     </TouchableOpacity>
//   )}
  
//   <TouchableOpacity
//     style={[styles.actionButton, { 
//       backgroundColor: theme.backgroundCard,
//       borderColor: theme.success 
//     }]}
//     onPress={handleModifier}
//   >
//     <Ionicons name="create-outline" size={20} color={theme.success} />
//     <Text style={[styles.actionButtonText, { color: theme.success }]}>
//       Modifier cette enveloppe
//     </Text>
//   </TouchableOpacity>
// </View>
        

//         <View style={{ height: 40 }} />
//       </ScrollView>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//   },
//   errorContainer: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     padding: 32,
//   },
//   errorText: {
//     fontSize: 18,
//     fontWeight: '600',
//     marginTop: 16,
//     marginBottom: 24,
//   },
//   backButton: {
//     paddingHorizontal: 24,
//     paddingVertical: 12,
//     borderRadius: 8,
//   },
//   backButtonText: {
//     fontSize: 16,
//     fontWeight: '600',
//   },
//   header: {
//     padding: 32,
//     paddingTop: 60,
//     alignItems: 'center',
//   },
//   headerContent: {
//     alignItems: 'center',
//   },
//   iconContainer: {
//     width: 80,
//     height: 80,
//     borderRadius: 40,
//     backgroundColor: 'rgba(255, 255, 255, 0.3)',
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginBottom: 12,
//   },
//   icon: {
//     fontSize: 40,
//   },
//   headerTitle: {
//     fontSize: 24,
//     fontWeight: 'bold',
//   },
//   summaryCard: {
//     margin: 16,
//     marginTop: -32,
//     padding: 20,
//     borderRadius: 12,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.1,
//     shadowRadius: 8,
//     elevation: 5,
//   },
//   summaryRow: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     marginBottom: 20,
//   },
//   summaryItem: {
//     flex: 1,
//     alignItems: 'center',
//   },
//   summaryDivider: {
//     width: 1,
//     marginHorizontal: 10,
//   },
//   summaryLabel: {
//     fontSize: 12,
//     marginBottom: 5,
//   },
//   summaryAmount: {
//     fontSize: 20,
//     fontWeight: 'bold',
//   },
//   remainingContainer: {
//     alignItems: 'center',
//     marginBottom: 15,
//     paddingTop: 15,
//     borderTopWidth: 1,
//   },
//   remainingLabel: {
//     fontSize: 14,
//     marginBottom: 5,
//   },
//   remainingAmount: {
//     fontSize: 28,
//     fontWeight: 'bold',
//   },
//   progressSection: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     marginBottom: 12,
//   },
//   progressBar: {
//     flex: 1,
//     height: 10,
//     borderRadius: 5,
//     overflow: 'hidden',
//     marginRight: 10,
//   },
//   progressFill: {
//     height: '100%',
//     borderRadius: 5,
//   },
//   progressText: {
//     fontSize: 14,
//     fontWeight: '600',
//     width: 45,
//   },
//   badgesContainer: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     gap: 8,
//   },
//   badge: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingHorizontal: 10,
//     paddingVertical: 6,
//     borderRadius: 16,
//   },
//   badgeText: {
//     fontSize: 12,
//     marginLeft: 4,
//     fontWeight: '500',
//   },
//   addExpenseButton: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//     marginHorizontal: 16,
//     padding: 16,
//     borderRadius: 12,
//     marginBottom: 16,
//   },
//   addExpenseText: {
//     fontSize: 16,
//     fontWeight: '600',
//     marginLeft: 8,
//   },
//   statsSection: {
//     padding: 16,
//   },
//   sectionHeader: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     marginBottom: 12,
//   },
//   sectionTitle: {
//     fontSize: 18,
//     fontWeight: 'bold',
//     // marginBottom: 12,
//   },
//   statsCard: {
//     borderRadius: 12,
//     padding: 16,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.1,
//     shadowRadius: 4,
//     elevation: 3,
//   },
//   statItem: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingVertical: 12,
//     borderBottomWidth: 1,
//   },
//   statIconContainer: {
//     width: 40,
//     height: 40,
//     borderRadius: 20,
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginRight: 12,
//   },
//   statContent: {
//     flex: 1,
//   },
//   statLabel: {
//     fontSize: 13,
//     marginBottom: 2,
//   },
//   statValue: {
//     fontSize: 16,
//     fontWeight: '600',
//   },
  
//   transactionsSection: {
//     padding: 16,
//     paddingTop: 0,
//   },
  
//   transactionCard: {
//     flexDirection: 'row',
//     alignItems: 'stretch',
//     borderRadius: 12,
//     marginBottom: 8,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 1 },
//     shadowOpacity: 0.1,
//     shadowRadius: 2,
//     elevation: 2,
//     overflow: 'hidden',
//   },
  
//   transactionMain: {
//     flex: 1,
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     padding: 16,
//   },
  
//   transactionLeft: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     flex: 1,
//   },
  
//   transactionIcon: {
//     width: 44,
//     height: 44,
//     borderRadius: 22,
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginRight: 12,
//   },
  
//   transactionEmoji: {
//     fontSize: 20,
//   },
  
//   transactionInfo: {
//     flex: 1,
//   },
  
//   transactionDescription: {
//     fontSize: 15,
//     fontWeight: '600',
//     marginBottom: 4,
//   },
  
//   transactionMeta: {
//     flexDirection: 'row',
//     alignItems: 'center',
//   },
  
//   transactionEnvelope: {
//     fontSize: 12,
//   },
  
//   metaDot: {
//     fontSize: 12,
//     marginHorizontal: 4,
//   },
  
//   transactionDate: {
//     fontSize: 12,
//   },
  
//   transactionRight: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 4,
//   },
  
//   transactionAmount: {
//     fontSize: 16,
//     fontWeight: 'bold',
//   },
  
//   chevron: {
//     opacity: 0.4,
//   },
  
//   // Bouton supprimer dans la carte
//  // Dans les styles, remplace deleteButton et ajoute deleteButtonTransaction
// deleteButtonTransaction: {
//    width: 44,
//   // height: '100%',
//   justifyContent: 'center',
//   alignItems: 'center',
//   marginLeft: 'auto',
// },
  
//   emptyTransactions: {
//     borderRadius: 12,
//     padding: 40,
//     alignItems: 'center',
//   },
  
//   emptyText: {
//     fontSize: 14,
//     marginTop: 12,
//     fontWeight: '600',
//   },
  
//   emptySubtext: {
//     fontSize: 12,
//     marginTop: 4,
//     textAlign: 'center',
//   },
  
//   actionsSection: {
//     padding: 16,
//     paddingTop: 0,
//     gap: 10,
//   },
  
//   // Boutons d'action du bas (supprimer/modifier enveloppe)
//   actionButton: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//     padding: 16,
//     borderRadius: 12,
//     borderWidth: 1,
//   },
  
//   actionButtonText: {
//     fontSize: 16,
//     fontWeight: '600',
//     marginLeft: 8,
//   },
  
//   rolloverBadge: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     alignSelf: 'flex-start',
//     paddingHorizontal: 8,
//     paddingVertical: 4,
//     borderRadius: 12,
//   },
  
//   rolloverDisabledBadge: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     alignSelf: 'flex-start',
//     paddingHorizontal: 8,
//     paddingVertical: 4,
//     borderRadius: 12,
//   },
  
//   rolloverText: {
//     fontSize: 11,
//     marginLeft: 4,
//     fontWeight: '500',
//   },
//   boutonShowAll: {
//     paddingVertical: 4,
//     paddingHorizontal: 8,
//   },
//   boutonShowAllText: {
//     fontSize: 14,
//     fontWeight: '600',
//   },

// });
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
  const [handleAllShow, setHandleAllShow] = useState(false)
  const toggleHideEnvelope = useBudgetStore(state => state.toggleHideEnvelope)

  const currentBudget = monthlyBudgets[currentMonth];
  const envelope = currentBudget?.envelopes.find(e => e.id === envelopeId);
  
  // Récupérer les transactions de cette enveloppe
  const currentTransactions = transactions[currentMonth] || [];
  const envelopeTransactions = currentTransactions
    .filter(t => t.envelopeId === envelopeId)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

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
  const transactionsOrdered = [...envelopeTransactions];

  const transactionsToDisplay = handleAllShow 
    ? transactionsOrdered 
    : transactionsOrdered.slice(0, 3);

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
                Budget alloué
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
              <Text style={[styles.summaryAmount, { color: theme.error }]}>
                {formatCurrency(envelope.spentAmount)}
              </Text>
            </View>
          </View>

          <View style={[styles.remainingContainer, { borderTopColor: theme.divider }]}>
            <Text style={[styles.remainingLabel, { color: theme.textSecondary }]}>
              Reste disponible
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
                  width: `${Math.min(percentage, 100)}%`,
                  backgroundColor: percentage > 100 ? theme.error : envelope.color
                }
              ]} />
            </View>
            <Text style={[styles.progressText, { color: theme.textSecondary }]}>
              {percentage.toFixed(0)}%
            </Text>
          </View>

          {/* Badges */}
          <View style={styles.badgesContainer}>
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
              Transactions récentes
            </Text>
            
            {envelopeTransactions.length > 3 && (
              <TouchableOpacity
                style={styles.boutonShowAll}
                onPress={() => setHandleAllShow(!handleAllShow)}
              >
                <Text style={[styles.boutonShowAllText, { color: theme.primary }]}>
                  {handleAllShow ? "Réduire" : "Tout afficher"}
                </Text>
              </TouchableOpacity>
            )}
          </View>
          
          {envelopeTransactions.length > 0 ? (
            transactionsToDisplay.map((transaction) => (
              <View 
                key={transaction.id} 
                style={[styles.transactionCard, { backgroundColor: theme.backgroundCard }]}
              >
                <TouchableOpacity 
                  style={styles.transactionMain}
                  onPress={() => navigateToEditExpense(transaction.id)}
                  activeOpacity={0.7}
                >
                  <View style={styles.transactionLeft}>
                    <View style={[
                      styles.transactionIcon,
                      { backgroundColor: envelope.color + '20' }
                    ]}>
                      <Text style={styles.transactionEmoji}>{envelope.icon}</Text>
                    </View>
                    
                    <View style={styles.transactionInfo}>
                      <Text style={[styles.transactionDescription, { color: theme.text }]}>
                        {transaction.description}
                      </Text>
                      <View style={styles.transactionMeta}>
                        <Text style={[styles.transactionDate, { color: theme.textSecondary }]}>
                          {formatDate(transaction.date)}
                        </Text>
                      </View>
                    </View>
                  </View>
            
                  <View style={styles.transactionRight}>
                    <Text style={[styles.transactionAmount, { color: theme.error }]}>
                      -{formatCurrency(transaction.amount)}
                    </Text>
                    <Ionicons name="chevron-forward" size={16} color={theme.textLight} style={styles.chevron} />
                  </View>
                </TouchableOpacity>
            
                <TouchableOpacity 
                  style={[styles.deleteButtonTransaction, { backgroundColor: theme.errorLight }]}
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
            ))
          ) : (
            <View style={[styles.emptyTransactions, { backgroundColor: theme.backgroundCard }]}>
              <Ionicons name="receipt-outline" size={48} color={theme.textLight} />
              <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                Aucune transaction
              </Text>
              <Text style={[styles.emptySubtext, { color: theme.textLight }]}>
                Les dépenses de cette enveloppe apparaîtront ici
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
    padding: 16,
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
});