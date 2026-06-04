// import { Ionicons } from '@expo/vector-icons';
// import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
// import { useBudgetStore } from '../store/budgetStore';
// import { useCurrencyFormatter } from '../utils/currency';

// export default function MonthHistoryScreen() {
//   const monthlyBudgets = useBudgetStore(state => state.monthlyBudgets);
//   const isPremium = useBudgetStore(state => state.isPremium);
//   const formatCurrency = useCurrencyFormatter()

//   const months = Object.keys(monthlyBudgets).sort().reverse();
//   const availableMonths = isPremium ? months : months.slice(0, 3);


//   const formatMonth = (monthStr) => {
//     const date = new Date(monthStr + '-01');
//     return date.toLocaleDateString('fr-FR', { 
//       year: 'numeric', 
//       month: 'long' 
//     });
//   };

//   return (
//     <View style={styles.container}>
//       <ScrollView>
//         <View style={styles.header}>
//           <Text style={styles.headerTitle}>Historique mensuel</Text>
//           {!isPremium && (
//             <Text style={styles.headerSubtitle}>
//               Limité aux 3 derniers mois
//             </Text>
//           )}
//         </View>

//         {availableMonths.map((month) => {
//           const budget = monthlyBudgets[month];
//           const totalAllocated = budget.envelopes.reduce(
//             (sum, env) => sum + env.allocatedAmount, 0
//           );
//           const totalSpent = budget.envelopes.reduce(
//             (sum, env) => sum + env.spentAmount, 0
//           );

//           return (
//             <TouchableOpacity key={month} style={styles.monthCard}>
//               <View style={styles.monthHeader}>
//                 <Text style={styles.monthTitle}>{formatMonth(month)}</Text>
//                 <Ionicons name="chevron-forward" size={20} color="#BDBDBD" />
//               </View>
              
//               <View style={styles.monthStats}>
//                 <View style={styles.monthStat}>
//                   <Text style={styles.monthStatLabel}>Alloué</Text>
//                   <Text style={styles.monthStatValue}>
//                     {formatCurrency(totalAllocated)}
//                   </Text>
//                 </View>
//                 <View style={styles.monthStat}>
//                   <Text style={styles.monthStatLabel}>Dépensé</Text>
//                   <Text style={[styles.monthStatValue, styles.spentValue]}>
//                     {formatCurrency(totalSpent)}
//                   </Text>
//                 </View>
//               </View>
//             </TouchableOpacity>
//           );
//         })}

//         {!isPremium && months.length > 3 && (
//           <View style={styles.premiumPrompt}>
//             <Ionicons name="lock-closed" size={32} color="#6200EE" />
//             <Text style={styles.premiumPromptText}>
//               Passez à Premium pour accéder à tout l'historique
//             </Text>
//           </View>
//         )}
//       </ScrollView>
//     </View>
//   );
// }

import { Ionicons } from '@expo/vector-icons';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useBudgetStore } from '../store/budgetStore';
import { useCurrencyFormatter } from '../utils/currency';

export default function MonthHistoryScreen() {
  const monthlyBudgets = useBudgetStore(state => state.monthlyBudgets);
  const isPremium = useBudgetStore(state => state.isPremium);
  const getEnvelopesForMonth = useBudgetStore(state => state.getEnvelopesForMonth); // 👈 On récupère la fonction du store
  const formatCurrency = useCurrencyFormatter();

  const months = Object.keys(monthlyBudgets).sort().reverse();
  const availableMonths = isPremium ? months : months.slice(0, 3);

  const formatMonth = (monthStr) => {
    const date = new Date(monthStr + '-01');
    return date.toLocaleDateString('fr-FR', { 
      year: 'numeric', 
      month: 'long' 
    });
  };

  return (
    <View style={styles.container}>
      <ScrollView>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Historique mensuel</Text>
          {!isPremium && (
            <Text style={styles.headerSubtitle}>
              Limité aux 3 derniers mois
            </Text>
          )}
        </View>

        {availableMonths.map((month) => {
          // 👈 Le store s'occupe de nous renvoyer les BONNES enveloppes (bridées ou non)
          const safeEnvelopes = getEnvelopesForMonth(month);

          const totalAllocated = safeEnvelopes.reduce(
            (sum, env) => sum + (env.allocatedAmount || 0), 0
          );
          const totalSpent = safeEnvelopes.reduce(
            (sum, env) => sum + (env.spentAmount || 0), 0
          );

          return (
            <TouchableOpacity key={month} style={styles.monthCard}>
              <View style={styles.monthHeader}>
                <Text style={styles.monthTitle}>{formatMonth(month)}</Text>
                <Ionicons name="chevron-forward" size={20} color="#BDBDBD" />
              </View>
              
              <View style={styles.monthStats}>
                <View style={styles.monthStat}>
                  <Text style={styles.monthStatLabel}>Budget</Text>
                  <Text style={styles.monthStatValue}>
                    {formatCurrency(totalAllocated)}
                  </Text>
                </View>
                <View style={styles.monthStat}>
                  <Text style={styles.monthStatLabel}>Dépensé</Text>
                  <Text style={[styles.monthStatValue, styles.spentValue]}>
                    {formatCurrency(totalSpent)}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          );
        })}

        {!isPremium && months.length > 3 && (
          <View style={styles.premiumPrompt}>
            <Ionicons name="lock-closed" size={32} color="#6200EE" />
            <Text style={styles.premiumPromptText}>
              Passez à Premium pour accéder à tout l'historique
            </Text>
          </View>
        )}
      </ScrollView>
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
    paddingBottom: 24,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#E1BEE7',
    marginTop: 4,
  },
  monthCard: {
    backgroundColor: '#FFF',
    margin: 16,
    marginBottom: 8,
    padding: 16,
    borderRadius: 12,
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
    fontSize: 18,
    fontWeight: '600',
    color: '#212121',
    textTransform: 'capitalize',
  },
  monthStats: {
    flexDirection: 'row',
    gap: 16,
  },
  monthStat: {
    flex: 1,
  },
  monthStatLabel: {
    fontSize: 12,
    color: '#757575',
    marginBottom: 4,
  },
  monthStatValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#212121',
  },
  spentValue: {
    color: '#F44336',
  },
  premiumPrompt: {
    backgroundColor: '#F3E5F5',
    margin: 16,
    padding: 24,
    borderRadius: 12,
    alignItems: 'center',
  },
  premiumPromptText: {
    fontSize: 14,
    color: '#6200EE',
    textAlign: 'center',
    marginTop: 12,
    fontWeight: '500',
  },
});