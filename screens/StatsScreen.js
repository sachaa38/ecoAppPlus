// import { Ionicons } from '@expo/vector-icons';
// import { useState } from 'react';
// import {
//   Dimensions,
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

// const { width } = Dimensions.get('window');

// export default function StatsScreen({ navigation }) {
//   const theme = useTheme();

//     const [showAllMonths, setShowAllMonths] = useState(false);
  
//   const currentMonth = useBudgetStore(state => state.currentMonth);
//   const monthlyBudgets = useBudgetStore(state => state.monthlyBudgets);
//   const isPremium = useBudgetStore(state => state.isPremium);
//   const { navigateToPremium } = useAppNavigation();
//   const formatCurrency = useCurrencyFormatter()

//   const currentBudget = monthlyBudgets[currentMonth];
//   const envelopesExtract = currentBudget?.envelopes || [];
//   const envelopes = isPremium ? envelopesExtract : envelopesExtract.slice(0, 3);


//   const formatMonth = (monthStr) => {
//     const date = new Date(monthStr + '-01');
//     return date.toLocaleDateString('fr-FR', { 
//       year: 'numeric', 
//       month: 'long' 
//     });
//   };

//   // Calculer les statistiques
//   const totalAllocated = envelopes.reduce((sum, env) => sum + env.allocatedAmount, 0);
//   const totalSpent = envelopes.reduce((sum, env) => sum + env.spentAmount, 0);
//   const totalRemaining = envelopes.reduce((sum, env) => sum + env.remainingAmount, 0);

//   // Enveloppe la plus dépensée
//   const mostSpentEnvelope = envelopes.reduce((max, env) => 
//     env.spentAmount > max.spentAmount ? env : max, envelopes[0] || {}
//   );

//   // Enveloppe avec le plus de reste
//   const mostRemainingEnvelope = envelopes.reduce((max, env) => 
//     env.remainingAmount > max.remainingAmount ? env : max, envelopes[0] || {}
//   );

//   // Enveloppes en dépassement
//   const overbudgetEnvelopes = envelopes.filter(env => env.remainingAmount < 0);

//   // // Répartition des dépenses par enveloppe
//   // const spendingByEnvelope = envelopes
//   //   .filter(env => env.spentAmount > 0)
//   //   .sort((a, b) => b.spentAmount - a.spentAmount);

// // Répartition des dépenses par enveloppe (gère aussi les remboursements !)
//   const spendingByEnvelope = envelopes
//     .filter(env => env.spentAmount !== 0) // On garde tout ce qui a bougé (positif OU négatif)
//     .sort((a, b) => Math.abs(b.spentAmount) - Math.abs(a.spentAmount)); // Tri par volume d'activité (valeur absolue)

//   // Historique mensuel
//   const today = new Date().toISOString().slice(0, 7);

// // ✅ Filtrer : seulement les mois passés + mois en cours (pas les futurs)
// const months = Object.keys(monthlyBudgets)
//   .filter(month => month <= today)
//   .sort()
//   .reverse();

// // Gratuit : 3 derniers mois max | Premium : tout l'historique
// const availableMonths = isPremium ? months : months.slice(0, 3);

//   return (
//     <View style={[styles.container, { backgroundColor: theme.background }]}>
//       <ScrollView showsVerticalScrollIndicator={false}>
//         {/* En-tête */}
//         <View style={[styles.header, { backgroundColor: theme.backgroundHeader }]}>
//           <Text style={[styles.headerTitle, { color: theme.textInverse }]}>Statistiques</Text>
//           <Text style={[styles.headerSubtitle, { color: theme.primaryLight }]}>
//             {formatMonth(currentMonth)}
//           </Text>
//         </View>

//         {/* Vue d'ensemble */}
//         <View style={[styles.section, { backgroundColor: theme.background }]}>
//           <Text style={[styles.sectionTitle, { color: theme.text }]}>Vue d'ensemble</Text>
          
//           <View style={[styles.overviewCard, { backgroundColor: theme.backgroundCard }]}>
//             <View style={styles.overviewItem}>
//               <Ionicons name="wallet" size={24} color={theme.primary} />
//               <Text style={[styles.overviewLabel, { color: theme.textSecondary }]}>
//                 Budget total
//               </Text>
//               <Text style={[styles.overviewValue, { color: theme.text }]}>
//                 {formatCurrency(totalAllocated)}
//               </Text>
//             </View>
            
//             <View style={[styles.overviewDivider, { backgroundColor: theme.divider }]} />
            
//             <View style={styles.overviewItem}>
//               <Ionicons name="trending-down" size={24} color={totalSpent > 0 ? theme.error : theme.success} />
//               <Text style={[styles.overviewLabel, { color: theme.textSecondary }]}>
//                 Total dépensé
//               </Text>
//               <Text style={[styles.overviewValue, { color: totalSpent > 0 ? theme.error : theme.success }]}>
//                 {formatCurrency(totalSpent)}
//               </Text>
//             </View>
            
//             <View style={[styles.overviewDivider, { backgroundColor: theme.divider }]} />
            
//             <View style={styles.overviewItem}>
//               <Ionicons name="cash" size={24} color={theme.success} />
//               <Text style={[styles.overviewLabel, { color: theme.textSecondary }]}>
//                 Reste disponible
//               </Text>
//               <Text style={[
//                 styles.overviewValue,
//                 { color: totalRemaining < 0 ? theme.error : theme.success }
//               ]}>
//                 {formatCurrency(totalRemaining)}
//               </Text>
//             </View>
//           </View>

//           {/* Taux d'utilisation global */}
//           <View style={[styles.usageCard, { backgroundColor: theme.backgroundCard }]}>
//             <Text style={[styles.usageLabel, { color: theme.text }]}>
//               Taux d'utilisation du budget
//             </Text>
//             <View style={styles.usageBarContainer}>
//               <View style={[styles.usageBar, { backgroundColor: theme.divider }]}>
//                 <View style={[
//                   styles.usageBarFill,
//                   {
//                     width: (totalSpent / totalAllocated) < 0 ? 0 : `${Math.min((totalSpent / totalAllocated) * 100, 100)}%`,
//                     backgroundColor: totalSpent > totalAllocated ? theme.error : theme.primary,
//                   }
//                 ]} />
//               </View>
//               <Text style={[styles.usagePercentage, { color: theme.text }]}>
//                 {totalAllocated > 0 ? ((totalSpent / totalAllocated) * 100).toFixed(0) : 0}%
//               </Text>
//             </View>
//           </View>
//         </View>

//         {/* Points clés */}
//         <View style={[styles.section, { backgroundColor: theme.background }]}>
//           <Text style={[styles.sectionTitle, { color: theme.text }]}>Points clés</Text>
          
//           {mostSpentEnvelope.name && (
//             <View style={[styles.highlightCard, { backgroundColor: theme.backgroundCard }]}>
//               <View style={[
//                 styles.highlightIcon,
//                 { backgroundColor: mostSpentEnvelope.color + '20' }
//               ]}>
//                 <Text style={styles.highlightEmoji}>{mostSpentEnvelope.icon}</Text>
//               </View>
//               <View style={styles.highlightContent}>
//                 <Text style={[styles.highlightLabel, { color: theme.textSecondary }]}>
//                   Catégorie la plus dépensée
//                 </Text>
//                 <Text style={[styles.highlightTitle, { color: theme.text }]}>
//                   {mostSpentEnvelope.name}
//                 </Text>
//                 <Text style={[styles.highlightAmount, { color: theme.error }]}>
//                   {formatCurrency(mostSpentEnvelope.spentAmount)}
//                 </Text>
//               </View>
//             </View>
//           )}

//           {mostRemainingEnvelope.name && mostRemainingEnvelope.remainingAmount > 0 && (
//             <View style={[styles.highlightCard, { backgroundColor: theme.backgroundCard }]}>
//               <View style={[
//                 styles.highlightIcon,
//                 { backgroundColor: mostRemainingEnvelope.color + '20' }
//               ]}>
//                 <Text style={styles.highlightEmoji}>{mostRemainingEnvelope.icon}</Text>
//               </View>
//               <View style={styles.highlightContent}>
//                 <Text style={[styles.highlightLabel, { color: theme.textSecondary }]}>
//                   Plus grosse économie
//                 </Text>
//                 <Text style={[styles.highlightTitle, { color: theme.text }]}>
//                   {mostRemainingEnvelope.name}
//                 </Text>
//                 <Text style={[styles.highlightAmount, { color: theme.success }]}>
//                   {formatCurrency(mostRemainingEnvelope.remainingAmount)}
//                 </Text>
//               </View>
//             </View>
//           )}

//           {overbudgetEnvelopes.length > 0 && (
//             <View style={[styles.highlightCard, { backgroundColor: theme.errorLight }]}>
//               <Ionicons name="warning" size={32} color={theme.error} />
//               <View style={styles.highlightContent}>
//                 <Text style={[styles.highlightLabel, { color: theme.textSecondary }]}>
//                   Dépassements de budget
//                 </Text>
//                 <Text style={[styles.highlightTitle, { color: theme.text }]}>
//                   {overbudgetEnvelopes.length} enveloppe{overbudgetEnvelopes.length > 1 ? 's' : ''}
//                 </Text>
//                 <Text style={[styles.warningText, { color: theme.textSecondary }]}>
//                   {overbudgetEnvelopes.map(env => env.name).join(', ')}
//                 </Text>
//               </View>
//             </View>
//           )}
//         </View>

//         {/* Répartition des dépenses */}
//         <View style={[styles.section, { backgroundColor: theme.background }]}>
//           <Text style={[styles.sectionTitle, { color: theme.text }]}>
//             Répartition des dépenses
//           </Text>
          

//        {(() => {
//   // 1. On recalcule la base des dépenses pour que le graphique reste cohérent
//   const totalPureExpenses = spendingByEnvelope.reduce(
//     (sum, env) => sum + (env.spentAmount > 0 ? env.spentAmount : 0), 
//     0
//   );

//   return spendingByEnvelope.map((envelope) => {
//     const isRefundNet = envelope.spentAmount < 0;
    
//     // On estime la dépense ou on protège la valeur pour le pourcentage
//     const displayAmount = isRefundNet ? 0 : envelope.spentAmount;
    
//     const percentage = totalPureExpenses > 0 
//       ? (displayAmount / totalPureExpenses) * 100 
//       : 0;

//     return (
//       <View 
//         key={envelope.id} 
//         style={[styles.distributionItem, { backgroundColor: theme.backgroundCard }]}
//       >
//         <View style={styles.distributionHeader}>
//           <View style={styles.distributionLeft}>
//             <View style={[
//               styles.distributionIcon,
//               { backgroundColor: envelope.color + '20' }
//             ]}>
//               <Text style={styles.distributionEmoji}>{envelope.icon}</Text>
//             </View>
//             <Text style={[styles.distributionName, { color: theme.text }]}>
//               {envelope.name}
//             </Text>
//           </View>
          
//           {/* On affiche le montant net actuel (positif ou négatif avec son signe) */}
//           <Text style={[
//             styles.distributionAmount, 
//             { color: isRefundNet ? theme.success : theme.textSecondary, fontWeight: isRefundNet ? 'bold' : 'normal' }
//           ]}>
//             {isRefundNet ? '+' : ''}{formatCurrency(isRefundNet ? Math.abs(envelope.spentAmount) : envelope.spentAmount)}
//           </Text>
//         </View>
        
//         <View style={styles.distributionBarContainer}>
//           <View style={[styles.distributionBar, { backgroundColor: theme.divider }]}>
//             <View style={[
//               styles.distributionBarFill,
//               { 
//                 width: `${Math.min(Math.max(0, percentage), 100)}%`,
//                 backgroundColor: envelope.color 
//               }
//             ]} />
//           </View>
//           <Text style={[
//             styles.distributionPercentage, 
//             { color: theme.textSecondary }
//           ]}>
//             {percentage.toFixed(0)}%
//           </Text>
//         </View>

//         {/* La mention demandée : s'affiche si l'enveloppe a un solde positif de remboursement */}
//         {isRefundNet && (
//           <Text style={{ 
//             color: theme.success, 
//             fontSize: 12, 
//             fontWeight: '500',
//             marginTop: 4, 
//             paddingLeft: 46 
//           }}>
//             ℹ️ Remboursement reçu
//           </Text>
//         )}
//       </View>
//     );
//   });
// })()}

//         </View>   

//        {/* Historique mensuel */}
//       <View style={[styles.section, { backgroundColor: theme.background }]}>
//         <View style={styles.sectionHeader}>
//           <View>
//             <Text style={[styles.sectionTitle, { color: theme.text }]}>
//               Historique mensuel
//             </Text>
//             <Text style={[styles.sectionSubtitle, { color: theme.textSecondary }]}>
//               {isPremium && showAllMonths ? 'Tout l’historique' : '3 derniers mois'}
//             </Text>
//           </View>
          
//           {/* 🔘 Bouton de bascule ou de verrouillage Premium */}
//           <TouchableOpacity 
//             onPress={() => {
//               if (isPremium) {
//                 setShowAllMonths(!showAllMonths);
//               } else {
//                 // Bloqué si non-premium : on redirige vers l'achat
//                 navigateToPremium();
//               }
//             }}
//             style={styles.showMoreButton}
//             activeOpacity={0.7}
//           >
//             <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
//               {!isPremium && <Ionicons name="lock-closed" size={12} color={theme.primary} />}
//               <Text style={{ color: theme.primary, fontWeight: '600', fontSize: 14 }}>
//                 {isPremium && showAllMonths ? '3 derniers mois' : 'Tout afficher'}
//               </Text>
//             </View>
//           </TouchableOpacity>
//         </View>

//         {/* ✂️ Filtrage strict : Seul un Premium ayant activé l'état voit tout. Sinon, c'est bloqué à 3. */}
//         {availableMonths
//           .slice(0, (isPremium && showAllMonths) ? availableMonths.length : 3)
//           .map((month) => {
//             const budget = monthlyBudgets[month];
//             const monthTotalAllocated = budget.envelopes.reduce(
//               (sum, env) => sum + env.allocatedAmount, 0
//             );
//             const monthTotalSpent = budget.envelopes.reduce(
//               (sum, env) => sum + env.spentAmount, 0
//             );
//             const isCurrentMonth = month === currentMonth;
//             const usagePercent = monthTotalAllocated > 0
//               ? Math.min((monthTotalSpent / monthTotalAllocated) * 100, 100)
//               : 0;
//             const isOverBudget = monthTotalSpent > monthTotalAllocated;

//             return (
//               <TouchableOpacity
//                 key={month}
//                 style={[
//                   styles.monthCard,
//                   { backgroundColor: theme.backgroundCard },
//                   isCurrentMonth && { borderColor: theme.primary, borderWidth: 2 }
//                 ]}
//                 onPress={() => navigation.navigate('MonthDetail', { month })}
//                 activeOpacity={0.7}
//               >
//                 <View style={styles.monthHeader}>
//                   <View>
//                     <Text style={[styles.monthTitle, { color: theme.text }]}>
//                       {formatMonth(month)}
//                     </Text>
//                     {isCurrentMonth && (
//                       <Text style={[styles.currentMonthBadge, { color: theme.primary }]}>
//                         Mois actuel
//                       </Text>
//                     )}
//                   </View>
//                   <Ionicons name="chevron-forward" size={20} color={theme.textLight} />
//                 </View>
                
//                 <View style={styles.monthStats}>
//                   <View style={styles.monthStat}>
//                     <Text style={[styles.monthStatLabel, { color: theme.textSecondary }]}>
//                       Budget
//                     </Text>
//                     <Text style={[styles.monthStatValue, { color: theme.text }]}>
//                       {formatCurrency(monthTotalAllocated)}
//                     </Text>
//                   </View>
//                   <View style={styles.monthStat}>
//                     <Text style={[styles.monthStatLabel, { color: theme.textSecondary }]}>
//                       Dépensé
//                     </Text>
//                     <Text style={[styles.monthStatValue, { color: monthTotalSpent > 0 ? theme.error : theme.success }]}>
//                       {formatCurrency(monthTotalSpent)}
//                     </Text>
//                   </View>
//                   <View style={styles.monthStat}>
//                     <Text style={[styles.monthStatLabel, { color: theme.textSecondary }]}>
//                       Solde
//                     </Text>
//                     <Text style={[
//                       styles.monthStatValue,
//                       { color: isOverBudget ? theme.error : theme.success }
//                     ]}>
//                       {formatCurrency(monthTotalAllocated - monthTotalSpent)}
//                     </Text>
//                   </View>
//                 </View>

//                 {/* Barre de progression */}
//                 <View style={styles.monthProgressContainer}>
//                   <View style={[styles.monthProgressBar, { backgroundColor: theme.divider }]}>
//                     <View style={[
//                       styles.monthProgressFill,
//                       {
//                         width: `${usagePercent}%`,
//                         backgroundColor: isOverBudget ? theme.error : theme.success,
//                       }
//                     ]} />
//                   </View>
//                   <Text style={[styles.monthProgressText, { color: theme.textSecondary }]}>
//                     {usagePercent.toFixed(0)}%
//                   </Text>
//                 </View>
//               </TouchableOpacity>
//             );
//           })}

//         {/* Le grand bandeau du bas reste visible uniquement pour les non-premiums pour maximiser la conversion */}
//         {!isPremium && availableMonths.length > 3 && (
//           <TouchableOpacity 
//             style={[styles.premiumPrompt, { backgroundColor: theme.primaryLight + '20' }]}
//             onPress={navigateToPremium}
//           >
//             <Ionicons name="lock-closed" size={32} color={theme.primary} />
//             <Text style={[styles.premiumPromptText, { color: theme.primary }]}>
//               Passez à Premium pour accéder à tout l'historique
//             </Text>
//             <Ionicons name="chevron-forward" size={20} color={theme.primary} />
//           </TouchableOpacity>
//         )}
//       </View>

//         {/* Statistiques Premium */}
//         {isPremium && (
//           <TouchableOpacity 
//             style={[styles.advancedStatsButton, { backgroundColor: theme.primary }]}
//             onPress={() => navigation.navigate('AdvancedStats')}
//           >
//             <Ionicons name="analytics" size={24} color={theme.textInverse} />
//             <Text style={[styles.advancedStatsButtonText, { color: theme.textInverse }]}>
//               Voir les statistiques avancées
//             </Text>
//             <Ionicons name="chevron-forward" size={24} color={theme.textInverse} />
//           </TouchableOpacity>
//         )}

//         {/* Fonctionnalités Premium */}
//         {!isPremium && (
//           <TouchableOpacity 
//             style={[styles.premiumCard, { backgroundColor: theme.backgroundCard }]}
//             onPress={navigateToPremium}
//           >
//             <View style={styles.premiumContent}>
//               <Ionicons name="analytics" size={48} color="#FFD700" />
//               <View style={styles.premiumText}>
//                 <Text style={[styles.premiumTitle, { color: theme.text }]}>
//                   Débloquez les statistiques avancées
//                 </Text>
//                 <Text style={[styles.premiumDescription, { color: theme.textSecondary }]}>
//                   • Graphiques détaillés{'\n'}
//                   • Comparaisons mensuelles{'\n'}
//                   • Tendances et prévisions{'\n'}
//                   • Export des données
//                 </Text>
//               </View>
//               <Ionicons name="chevron-forward" size={24} color={theme.primary} />
//             </View>
//           </TouchableOpacity>
//         )}
//       </ScrollView>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//   },
//   header: {
//     padding: 20,
//     paddingTop: 60,
//     paddingBottom: 24,
//   },
//   headerTitle: {
//     fontSize: 28,
//     fontWeight: 'bold',
//     marginBottom: 4,
//   },
//   headerSubtitle: {
//     fontSize: 14,
//     textTransform: 'capitalize',
//   },
//   section: {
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
//   },
//   sectionSubtitle: {
//     fontSize: 12,
//   },
//   overviewCard: {
//     borderRadius: 12,
//     padding: 20,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.1,
//     shadowRadius: 4,
//     elevation: 3,
//     marginBottom: 12,
//   },
//   overviewItem: {
//     alignItems: 'center',
//     paddingVertical: 12,
//   },
//   overviewDivider: {
//     height: 1,
//     marginVertical: 8,
//   },
//   overviewLabel: {
//     fontSize: 12,
//     marginTop: 8,
//     marginBottom: 4,
//   },
//   overviewValue: {
//     fontSize: 24,
//     fontWeight: 'bold',
//   },
//   usageCard: {
//     borderRadius: 12,
//     padding: 16,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.1,
//     shadowRadius: 4,
//     elevation: 3,
//   },
//   usageLabel: {
//     fontSize: 14,
//     fontWeight: '600',
//     marginBottom: 12,
//   },
//   usageBarContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//   },
//   usageBar: {
//     flex: 1,
//     height: 12,
//     borderRadius: 6,
//     overflow: 'hidden',
//     marginRight: 12,
//   },
//   usageBarFill: {
//     height: '100%',
//     borderRadius: 6,
//   },
//   usagePercentage: {
//     fontSize: 16,
//     fontWeight: 'bold',
//     width: 50,
//     textAlign: 'right',
//   },
//   highlightCard: {
//     borderRadius: 12,
//     padding: 16,
//     marginBottom: 12,
//     flexDirection: 'row',
//     alignItems: 'center',
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.1,
//     shadowRadius: 4,
//     elevation: 3,
//   },
//   highlightIcon: {
//     width: 56,
//     height: 56,
//     borderRadius: 28,
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginRight: 16,
//   },
//   highlightEmoji: {
//     fontSize: 28,
//   },
//   highlightContent: {
//     flex: 1,
//   },
//   highlightLabel: {
//     fontSize: 12,
//     marginBottom: 4,
//   },
//   highlightTitle: {
//     fontSize: 16,
//     fontWeight: '600',
//     marginBottom: 4,
//   },
//   highlightAmount: {
//     fontSize: 18,
//     fontWeight: 'bold',
//   },
//   warningText: {
//     fontSize: 12,
//     marginTop: 4,
//   },
//   distributionItem: {
//     borderRadius: 12,
//     padding: 16,
//     marginBottom: 12,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 1 },
//     shadowOpacity: 0.1,
//     shadowRadius: 2,
//     elevation: 2,
//   },
//   distributionHeader: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     marginBottom: 12,
//   },
//   distributionLeft: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     flex: 1,
//   },
//   distributionIcon: {
//     width: 36,
//     height: 36,
//     borderRadius: 18,
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginRight: 12,
//   },
//   distributionEmoji: {
//     fontSize: 18,
//   },
//   distributionName: {
//     fontSize: 15,
//     fontWeight: '600',
//   },
//   distributionAmount: {
//     fontSize: 15,
//     fontWeight: 'bold',
//   },
//   distributionBarContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//   },
//   distributionBar: {
//     flex: 1,
//     height: 8,
//     borderRadius: 4,
//     overflow: 'hidden',
//     marginRight: 8,
//   },
//   distributionBarFill: {
//     height: '100%',
//     borderRadius: 4,
//   },
//   distributionPercentage: {
//     fontSize: 12,
//     fontWeight: '600',
//     width: 40,
//     textAlign: 'right',
//   },
//   monthCard: {
//     borderRadius: 12,
//     padding: 16,
//     marginBottom: 12,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.1,
//     shadowRadius: 4,
//     elevation: 3,
//   },
//   monthHeader: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     marginBottom: 12,
//   },
//   monthTitle: {
//     fontSize: 16,
//     fontWeight: '600',
//     textTransform: 'capitalize',
//   },
//   currentMonthBadge: {
//     fontSize: 11,
//     fontWeight: '600',
//     marginTop: 2,
//   },
//   monthStats: {
//     flexDirection: 'row',
//     gap: 16,
//     marginBottom: 12,
//   },
//   monthStat: {
//     flex: 1,
//   },
//   monthStatLabel: {
//     fontSize: 12,
//     marginBottom: 4,
//   },
//   monthStatValue: {
//     fontSize: 16,
//     fontWeight: 'bold',
//   },
//   monthProgressBar: {
//     height: 6,
//     borderRadius: 3,
//     overflow: 'hidden',
//   },
//   monthProgressFill: {
//     height: '100%',
//     borderRadius: 3,
//   },
//   premiumPrompt: {
//     borderRadius: 12,
//     padding: 20,
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//   },
//   premiumPromptText: {
//     flex: 1,
//     fontSize: 14,
//     fontWeight: '600',
//     marginLeft: 12,
//     marginRight: 12,
//   },
//   advancedStatsButton: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     padding: 20,
//     margin: 16,
//     marginTop: 0,
//     borderRadius: 12,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.3,
//     shadowRadius: 6,
//     elevation: 8,
//   },
//   advancedStatsButtonText: {
//     flex: 1,
//     fontSize: 16,
//     fontWeight: 'bold',
//     marginLeft: 12,
//   },
//   premiumCard: {
//     borderRadius: 12,
//     padding: 20,
//     margin: 16,
//     marginTop: 0,
//     borderWidth: 2,
//     borderColor: '#FFD700',
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.2,
//     shadowRadius: 6,
//     elevation: 5,
//   },
//   premiumContent: {
//     flexDirection: 'row',
//     alignItems: 'center',
//   },
//   premiumText: {
//     flex: 1,
//     marginLeft: 16,
//   },
//   premiumTitle: {
//     fontSize: 16,
//     fontWeight: 'bold',
//     marginBottom: 8,
//   },
//   premiumDescription: {
//     fontSize: 13,
//     lineHeight: 20,
//   },
//   monthProgressContainer: {
//   flexDirection: 'row',
//   alignItems: 'center',
//   gap: 8,
// },
// monthProgressText: {
//   fontSize: 12,
//   fontWeight: '600',
//   width: 36,
//   textAlign: 'right',
// },
// });

import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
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
import { useCurrencyFormatter } from '../utils/currency';

const { width } = Dimensions.get('window');

export default function StatsScreen({ navigation }) {
  const theme = useTheme();
  const [showAllMonths, setShowAllMonths] = useState(false);
  
  // ✅ États et fonctions récupérés du store Zustand
  const currentMonth = useBudgetStore(state => state.currentMonth);
  const monthlyBudgets = useBudgetStore(state => state.monthlyBudgets || {});
  const isPremium = useBudgetStore(state => state.isPremium);
  const getEnvelopesForMonth = useBudgetStore(state => state.getEnvelopesForMonth);
  const { navigateToPremium } = useAppNavigation();
  const formatCurrency = useCurrencyFormatter();

  // Enveloppes du mois en cours
  const currentBudget = monthlyBudgets[currentMonth];
  const envelopesExtract = currentBudget?.envelopes || [];
  const envelopes = isPremium ? envelopesExtract : envelopesExtract.slice(0, 3);

  const formatMonth = (monthStr) => {
    if (!monthStr) return '';
    const date = new Date(monthStr + '-01');
    return date.toLocaleDateString('fr-FR', { 
      year: 'numeric', 
      month: 'long' 
    });
  };

  // Calculer les statistiques globales du mois en cours
  const totalAllocated = envelopes.reduce((sum, env) => sum + (env.allocatedAmount || 0), 0);
  const totalSpent = envelopes.reduce((sum, env) => sum + (env.spentAmount || 0), 0);
  const totalRemaining = envelopes.reduce((sum, env) => sum + (env.remainingAmount || 0), 0);

  // Enveloppe la plus dépensée (sécurisée contre les objets vides)
  const mostSpentEnvelope = envelopes.reduce((max, env) => 
    (env.spentAmount || 0) > (max.spentAmount || 0) ? env : max, envelopes[0] || { spentAmount: 0 }
  );

  // Enveloppe avec le plus de reste
  const mostRemainingEnvelope = envelopes.reduce((max, env) => 
    (env.remainingAmount || 0) > (max.remainingAmount || 0) ? env : max, envelopes[0] || { remainingAmount: 0 }
  );

  // Enveloppes en dépassement
  const overbudgetEnvelopes = envelopes.filter(env => (env.remainingAmount || 0) < 0);

  // Répartition des dépenses par enveloppe (gère aussi les remboursements !)
  const spendingByEnvelope = envelopes
    .filter(env => (env.spentAmount || 0) !== 0)
    .sort((a, b) => Math.abs(b.spentAmount || 0) - Math.abs(a.spentAmount || 0));

  // Historique mensuel (Filtre : mois passés + mois en cours)
  const today = new Date().toISOString().slice(0, 7);
  const months = Object.keys(monthlyBudgets)
    .filter(month => month <= today)
    .sort()
    .reverse();

  const availableMonths = isPremium ? months : months.slice(0, 3);

  // Protection contre la division par zéro (NaN) pour le taux global
  const globalUsageRatio = totalAllocated > 0 ? totalSpent / totalAllocated : 0;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* En-tête */}
        <View style={[styles.header, { backgroundColor: theme.backgroundHeader }]}>
          <Text style={[styles.headerTitle, { color: theme.textInverse }]}>Statistiques</Text>
          <Text style={[styles.headerSubtitle, { color: theme.primaryLight }]}>
            {formatMonth(currentMonth)}
          </Text>
        </View>

        {/* Vue d'ensemble */}
        <View style={[styles.section, { backgroundColor: theme.background }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Vue d'ensemble</Text>
          
          <View style={[styles.overviewCard, { backgroundColor: theme.backgroundCard }]}>
            <View style={styles.overviewItem}>
              <Ionicons name="wallet" size={24} color={theme.primary} />
              <Text style={[styles.overviewLabel, { color: theme.textSecondary }]}>
                Budget total
              </Text>
              <Text style={[styles.overviewValue, { color: theme.text }]}>
                {formatCurrency(totalAllocated)}
              </Text>
            </View>
            
            <View style={[styles.overviewDivider, { backgroundColor: theme.divider }]} />
            
            <View style={styles.overviewItem}>
              <Ionicons name="trending-down" size={24} color={totalSpent > 0 ? theme.error : theme.success} />
              <Text style={[styles.overviewLabel, { color: theme.textSecondary }]}>
                Total dépensé
              </Text>
              <Text style={[styles.overviewValue, { color: totalSpent > 0 ? theme.error : theme.success }]}>
                {formatCurrency(totalSpent)}
              </Text>
            </View>
            
            <View style={[styles.overviewDivider, { backgroundColor: theme.divider }]} />
            
            <View style={styles.overviewItem}>
              <Ionicons name="cash" size={24} color={theme.success} />
              <Text style={[styles.overviewLabel, { color: theme.textSecondary }]}>
                Reste disponible
              </Text>
              <Text style={[
                styles.overviewValue,
                { color: totalRemaining < 0 ? theme.error : theme.success }
              ]}>
                {formatCurrency(totalRemaining)}
              </Text>
            </View>
          </View>

          {/* Taux d'utilisation global */}
          <View style={[styles.usageCard, { backgroundColor: theme.backgroundCard }]}>
            <Text style={[styles.usageLabel, { color: theme.text }]}>
              Taux d'utilisation du budget
            </Text>
            <View style={styles.usageBarContainer}>
              <View style={[styles.usageBar, { backgroundColor: theme.divider }]}>
                <View style={[
                  styles.usageBarFill,
                  {
                    width: globalUsageRatio < 0 ? '0%' : `${Math.min(globalUsageRatio * 100, 100)}%`,
                    backgroundColor: totalSpent > totalAllocated ? theme.error : theme.primary,
                  }
                ]} />
              </View>
              <Text style={[styles.usagePercentage, { color: theme.text }]}>
                {(globalUsageRatio * 100).toFixed(0)}%
              </Text>
            </View>
          </View>
        </View>

        {/* Points clés */}
        <View style={[styles.section, { backgroundColor: theme.background }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Points clés</Text>
          
          {mostSpentEnvelope?.name && (
            <View style={[styles.highlightCard, { backgroundColor: theme.backgroundCard }]}>
              <View style={[
                styles.highlightIcon,
                { backgroundColor: (mostSpentEnvelope.color || '#000') + '20' }
              ]}>
                <Text style={styles.highlightEmoji}>{mostSpentEnvelope.icon}</Text>
              </View>
              <View style={styles.highlightContent}>
                <Text style={[styles.highlightLabel, { color: theme.textSecondary }]}>
                  Catégorie la plus dépensée
                </Text>
                <Text style={[styles.highlightTitle, { color: theme.text }]}>
                  {mostSpentEnvelope.name}
                </Text>
                <Text style={[styles.highlightAmount, { color: theme.error }]}>
                  {formatCurrency(mostSpentEnvelope.spentAmount)}
                </Text>
              </View>
            </View>
          )}

          {mostRemainingEnvelope?.name && (mostRemainingEnvelope?.remainingAmount || 0) > 0 && (
            <View style={[styles.highlightCard, { backgroundColor: theme.backgroundCard }]}>
              <View style={[
                styles.highlightIcon,
                { backgroundColor: (mostRemainingEnvelope.color || '#000') + '20' }
              ]}>
                <Text style={styles.highlightEmoji}>{mostRemainingEnvelope.icon}</Text>
              </View>
              <View style={styles.highlightContent}>
                <Text style={[styles.highlightLabel, { color: theme.textSecondary }]}>
                  Plus grosse économie
                </Text>
                <Text style={[styles.highlightTitle, { color: theme.text }]}>
                  {mostRemainingEnvelope.name}
                </Text>
                <Text style={[styles.highlightAmount, { color: theme.success }]}>
                  {formatCurrency(mostRemainingEnvelope.remainingAmount)}
                </Text>
              </View>
            </View>
          )}

          {overbudgetEnvelopes.length > 0 && (
            <View style={[styles.highlightCard, { backgroundColor: theme.errorLight }]}>
              <Ionicons name="warning" size={32} color={theme.error} />
              <View style={styles.highlightContent}>
                <Text style={[styles.highlightLabel, { color: theme.textSecondary }]}>
                  Dépassements de budget
                </Text>
                <Text style={[styles.highlightTitle, { color: theme.text }]}>
                  {overbudgetEnvelopes.length} enveloppe{overbudgetEnvelopes.length > 1 ? 's' : ''}
                </Text>
                <Text style={[styles.warningText, { color: theme.textSecondary }]}>
                  {overbudgetEnvelopes.map(env => env.name).join(', ')}
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Répartition des dépenses */}
        <View style={[styles.section, { backgroundColor: theme.background }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Répartition des dépenses
          </Text>
          
          {(() => {
            const totalPureExpenses = spendingByEnvelope.reduce(
              (sum, env) => sum + (env.spentAmount > 0 ? env.spentAmount : 0), 
              0
            );

            return spendingByEnvelope.map((envelope) => {
              const isRefundNet = envelope.spentAmount < 0;
              const displayAmount = isRefundNet ? 0 : envelope.spentAmount;
              const percentage = totalPureExpenses > 0 ? (displayAmount / totalPureExpenses) * 100 : 0;

              return (
                <View 
                  key={envelope.id} 
                  style={[styles.distributionItem, { backgroundColor: theme.backgroundCard }]}
                >
                  <View style={styles.distributionHeader}>
                    <View style={styles.distributionLeft}>
                      <View style={[
                        styles.distributionIcon,
                        { backgroundColor: (envelope.color || '#000') + '20' }
                      ]}>
                        <Text style={styles.distributionEmoji}>{envelope.icon}</Text>
                      </View>
                      <Text style={[styles.distributionName, { color: theme.text }]}>
                        {envelope.name}
                      </Text>
                    </View>
                    
                    <Text style={[
                      styles.distributionAmount, 
                      { color: isRefundNet ? theme.success : theme.textSecondary, fontWeight: isRefundNet ? 'bold' : 'normal' }
                    ]}>
                      {isRefundNet ? '+' : ''}{formatCurrency(isRefundNet ? Math.abs(envelope.spentAmount) : envelope.spentAmount)}
                    </Text>
                  </View>
                  
                  <View style={styles.distributionBarContainer}>
                    <View style={[styles.distributionBar, { backgroundColor: theme.divider }]}>
                      <View style={[
                        styles.distributionBarFill,
                        { 
                          width: `${Math.min(Math.max(0, percentage), 100)}%`,
                          backgroundColor: envelope.color 
                        }
                      ]} />
                    </View>
                    <Text style={[
                      styles.distributionPercentage, 
                      { color: theme.textSecondary }
                    ]}>
                      {percentage.toFixed(0)}%
                    </Text>
                  </View>

                  {isRefundNet && (
                    <Text style={{ 
                      color: theme.success, 
                      fontSize: 12, 
                      fontWeight: '500',
                      marginTop: 4, 
                      paddingLeft: 46 
                    }}>
                      ℹ️ Remboursement reçu
                    </Text>
                  )}
                </View>
              );
            });
          })()}
        </View>   

        {/* Historique mensuel */}
        <View style={[styles.section, { backgroundColor: theme.background }]}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>
                Historique mensuel
              </Text>
              <Text style={[styles.sectionSubtitle, { color: theme.textSecondary }]}>
                {isPremium && showAllMonths ? 'Tout l’historique' : '3 derniers mois'}
              </Text>
            </View>
            
            <TouchableOpacity 
              onPress={() => {
                if (isPremium) {
                  setShowAllMonths(!showAllMonths);
                } else {
                  navigateToPremium();
                }
              }}
              style={styles.showMoreButton}
              activeOpacity={0.7}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                {!isPremium && <Ionicons name="lock-closed" size={12} color={theme.primary} />}
                <Text style={{ color: theme.primary, fontWeight: '600', fontSize: 14 }}>
                  {isPremium && showAllMonths ? '3 derniers mois' : 'Tout afficher'}
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          {availableMonths
            .slice(0, (isPremium && showAllMonths) ? availableMonths.length : 3)
            .map((month) => {
              // ✅ CORRECTION : Récupération sécurisée via getEnvelopesForMonth
              const monthEnvelopes = getEnvelopesForMonth(month) || [];
              
              const monthTotalAllocated = monthEnvelopes.reduce(
                (sum, env) => sum + (env.allocatedAmount || 0), 0
              );
              const monthTotalSpent = monthEnvelopes.reduce(
                (sum, env) => sum + (env.spentAmount || 0), 0
              );
              const isCurrentMonth = month === currentMonth;
              const usagePercent = monthTotalAllocated > 0
                ? Math.min((monthTotalSpent / monthTotalAllocated) * 100, 100)
                : 0;
              const isOverBudget = monthTotalSpent > monthTotalAllocated;

              return (
                <TouchableOpacity
                  key={month}
                  style={[
                    styles.monthCard,
                    { backgroundColor: theme.backgroundCard },
                    isCurrentMonth && { borderColor: theme.primary, borderWidth: 2 }
                  ]}
                  onPress={() => navigation.navigate('MonthDetail', { month })}
                  activeOpacity={0.7}
                >
                  <View style={styles.monthHeader}>
                    <View>
                      <Text style={[styles.monthTitle, { color: theme.text }]}>
                        {formatMonth(month)}
                      </Text>
                      {isCurrentMonth && (
                        <Text style={[styles.currentMonthBadge, { color: theme.primary }]}>
                          Mois actuel
                        </Text>
                      )}
                    </View>
                    <Ionicons name="chevron-forward" size={20} color={theme.textLight} />
                  </View>
                  
                  <View style={styles.monthStats}>
                    <View style={styles.monthStat}>
                      <Text style={[styles.monthStatLabel, { color: theme.textSecondary }]}>
                        Budget
                      </Text>
                      <Text style={[styles.monthStatValue, { color: theme.text }]}>
                        {formatCurrency(monthTotalAllocated)}
                      </Text>
                    </View>
                    <View style={styles.monthStat}>
                      <Text style={[styles.monthStatLabel, { color: theme.textSecondary }]}>
                        Dépensé
                      </Text>
                      <Text style={[styles.monthStatValue, { color: monthTotalSpent > 0 ? theme.error : theme.success }]}>
                        {formatCurrency(monthTotalSpent)}
                      </Text>
                    </View>
                    <View style={styles.monthStat}>
                      <Text style={[styles.monthStatLabel, { color: theme.textSecondary }]}>
                        Solde
                      </Text>
                      <Text style={[
                        styles.monthStatValue,
                        { color: isOverBudget ? theme.error : theme.success }
                      ]}>
                        {formatCurrency(monthTotalAllocated - monthTotalSpent)}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.monthProgressContainer}>
                    <View style={[styles.monthProgressBar, { backgroundColor: theme.divider }]}>
                      <View style={[
                        styles.monthProgressFill,
                        {
                          width: `${usagePercent}%`,
                          backgroundColor: isOverBudget ? theme.error : theme.success,
                        }
                      ]} />
                    </View>
                    <Text style={[styles.monthProgressText, { color: theme.textSecondary }]}>
                      {usagePercent.toFixed(0)}%
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}

          {!isPremium && availableMonths.length > 3 && (
            <TouchableOpacity 
              style={[styles.premiumPrompt, { backgroundColor: theme.primaryLight + '20' }]}
              onPress={navigateToPremium}
            >
              <Ionicons name="lock-closed" size={32} color={theme.primary} />
              <Text style={[styles.premiumPromptText, { color: theme.primary }]}>
                Passez à Premium pour accéder à tout l'historique
              </Text>
              <Ionicons name="chevron-forward" size={20} color={theme.primary} />
            </TouchableOpacity>
          )}
        </View>

        {/* Statistiques Premium */}
        {isPremium && (
          <TouchableOpacity 
            style={[styles.advancedStatsButton, { backgroundColor: theme.primary }]}
            onPress={() => navigation.navigate('AdvancedStats')}
          >
            <Ionicons name="analytics" size={24} color={theme.textInverse} />
            <Text style={[styles.advancedStatsButtonText, { color: theme.textInverse }]}>
              Voir les statistiques avancées
            </Text>
            <Ionicons name="chevron-forward" size={24} color={theme.textInverse} />
          </TouchableOpacity>
        )}

        {/* Fonctionnalités Premium */}
        {!isPremium && (
          <TouchableOpacity 
            style={[styles.premiumCard, { backgroundColor: theme.backgroundCard }]}
            onPress={navigateToPremium}
          >
            <View style={styles.premiumContent}>
              <Ionicons name="analytics" size={48} color="#FFD700" />
              <View style={styles.premiumText}>
                <Text style={[styles.premiumTitle, { color: theme.text }]}>
                  Débloquez les statistiques avancées
                </Text>
                <Text style={[styles.premiumDescription, { color: theme.textSecondary }]}>
                  • Graphiques détaillés{'\n'}
                  • Comparaisons mensuelles{'\n'}
                  • Tendances et prévisions{'\n'}
                  • Export des données
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={24} color={theme.primary} />
            </View>
          </TouchableOpacity>
        )}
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
    paddingBottom: 24,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    textTransform: 'capitalize',
  },
  section: {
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
  sectionSubtitle: {
    fontSize: 12,
  },
  overviewCard: {
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 12,
  },
  overviewItem: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  overviewDivider: {
    height: 1,
    marginVertical: 8,
  },
  overviewLabel: {
    fontSize: 12,
    marginTop: 8,
    marginBottom: 4,
  },
  overviewValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  usageCard: {
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  usageLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
  },
  usageBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  usageBar: {
    flex: 1,
    height: 12,
    borderRadius: 6,
    overflow: 'hidden',
    marginRight: 12,
  },
  usageBarFill: {
    height: '100%',
    borderRadius: 6,
  },
  usagePercentage: {
    fontSize: 16,
    fontWeight: 'bold',
    width: 50,
    textAlign: 'right',
  },
  highlightCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  highlightIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  highlightEmoji: {
    fontSize: 28,
  },
  highlightContent: {
    flex: 1,
  },
  highlightLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  highlightTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  highlightAmount: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  warningText: {
    fontSize: 12,
    marginTop: 4,
  },
  distributionItem: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  distributionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  distributionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  distributionIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  distributionEmoji: {
    fontSize: 18,
  },
  distributionName: {
    fontSize: 15,
    fontWeight: '600',
  },
  distributionAmount: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  distributionBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  distributionBar: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    marginRight: 8,
  },
  distributionBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  distributionPercentage: {
    fontSize: 12,
    fontWeight: '600',
    width: 40,
    textAlign: 'right',
  },
  monthCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  monthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  monthTitle: {
    fontSize: 16,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  currentMonthBadge: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  monthStats: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
  },
  monthStat: {
    flex: 1,
  },
  monthStatLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  monthStatValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  monthProgressBar: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  monthProgressFill: {
    height: '100%',
    borderRadius: 3,
  },
  premiumPrompt: {
    borderRadius: 12,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  premiumPromptText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 12,
    marginRight: 12,
  },
  advancedStatsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    margin: 16,
    marginTop: 0,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  advancedStatsButtonText: {
    flex: 1,
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 12,
  },
  premiumCard: {
    borderRadius: 12,
    padding: 20,
    margin: 16,
    marginTop: 0,
    borderWidth: 2,
    borderColor: '#FFD700',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 5,
  },
  premiumContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  premiumText: {
    flex: 1,
    marginLeft: 16,
  },
  premiumTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  premiumDescription: {
    fontSize: 13,
    lineHeight: 20,
  },
  monthProgressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  monthProgressText: {
    fontSize: 12,
    fontWeight: '600',
    width: 36,
    textAlign: 'right',
  },
});