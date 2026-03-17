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
import { BarChart, LineChart, PieChart } from 'react-native-chart-kit';
import { useTheme } from '../contexts/ThemeContext';
import { useBudgetStore } from '../store/budgetStore';
import { useCurrencyFormatter } from '../utils/currency';

const { width } = Dimensions.get('window');

export default function AdvancedStatsScreen({ navigation }) {
  const theme = useTheme();
  const monthlyBudgets = useBudgetStore(state => state.monthlyBudgets);
  const transactions = useBudgetStore(state => state.transactions);
  const currentMonth = useBudgetStore(state => state.currentMonth);
  const formatCurrency = useCurrencyFormatter()
  const [selectedPeriod, setSelectedPeriod] = useState('3months'); // 3months, 6months, 1year

  // const formatCurrency = (amount) => {
  //   return new Intl.NumberFormat('fr-FR', {
  //     style: 'currency',
  //     currency: 'EUR',
  //   }).format(amount);
  // };

  // Obtenir les données des derniers mois
  const getLastMonths = (count) => {
    const months = Object.keys(monthlyBudgets).sort().reverse();
    return months.slice(0, count);
  };

  // Données pour le graphique d'évolution
  const getEvolutionData = () => {
    const monthCount = selectedPeriod === '3months' ? 3 : selectedPeriod === '6months' ? 6 : 12;
    const months = getLastMonths(monthCount).reverse();
    
    const labels = months.map(m => {
      const date = new Date(m + '-01');
      return date.toLocaleDateString('fr-FR', { month: 'short' });
    });
    
    const allocated = months.map(m => {
      const budget = monthlyBudgets[m];
      return budget?.envelopes.reduce((sum, env) => sum + env.allocatedAmount, 0) || 0;
    });
    
    const spent = months.map(m => {
      const budget = monthlyBudgets[m];
      return budget?.envelopes.reduce((sum, env) => sum + env.spentAmount, 0) || 0;
    });

    return {
      labels,
      datasets: [
        {
          data: allocated,
          color: (opacity = 1) => theme.primary,
          strokeWidth: 3,
        },
        {
          data: spent,
          color: (opacity = 1) => theme.error,
          strokeWidth: 3,
        },
      ],
      legend: ['Budget alloué', 'Dépensé'],
    };
  };

  // Données pour le graphique par catégorie (mois actuel)
  const getCategoryData = () => {
    const currentBudget = monthlyBudgets[currentMonth];
    if (!currentBudget) return { labels: [], datasets: [{ data: [] }] };

    const envelopesWithSpending = currentBudget.envelopes
      .filter(env => env.spentAmount > 0)
      .sort((a, b) => b.spentAmount - a.spentAmount)
      .slice(0, 5); // Top 5

    return {
      labels: envelopesWithSpending.map(env => env.name),
      datasets: [{
        data: envelopesWithSpending.map(env => env.spentAmount),
      }],
    };
  };

  // Données pour le graphique circulaire (répartition)
  const getPieChartData = () => {
    const currentBudget = monthlyBudgets[currentMonth];
    if (!currentBudget) return [];

    const colors = ['#6200EE', '#03DAC6', '#FF6F00', '#C51162', '#00BFA5', '#FFD600'];
    
    return currentBudget.envelopes
      .filter(env => env.spentAmount > 0)
      .sort((a, b) => b.spentAmount - a.spentAmount)
      .slice(0, 6)
      .map((env, index) => ({
        name: env.name,
        amount: env.spentAmount,
        color: colors[index],
        legendFontColor: theme.textSecondary,
        legendFontSize: 12,
      }));
  };

  // Statistiques comparatives
  const getComparativeStats = () => {
    const months = getLastMonths(2);
    if (months.length < 2) return null;

    const currentBudget = monthlyBudgets[months[0]];
    const previousBudget = monthlyBudgets[months[1]];

    const currentSpent = currentBudget?.envelopes.reduce((sum, env) => sum + env.spentAmount, 0) || 0;
    const previousSpent = previousBudget?.envelopes.reduce((sum, env) => sum + env.spentAmount, 0) || 0;

    const difference = currentSpent - previousSpent;
    const percentageChange = previousSpent > 0 ? (difference / previousSpent) * 100 : 0;

    return {
      currentSpent,
      previousSpent,
      difference,
      percentageChange,
      isIncrease: difference > 0,
    };
  };

  // Taux d'épargne moyen
  const getSavingsRate = () => {
    const months = getLastMonths(3);
    let totalAllocated = 0;
    let totalSpent = 0;

    months.forEach(m => {
      const budget = monthlyBudgets[m];
      if (budget) {
        totalAllocated += budget.envelopes.reduce((sum, env) => sum + env.allocatedAmount, 0);
        totalSpent += budget.envelopes.reduce((sum, env) => sum + env.spentAmount, 0);
      }
    });

    const savingsRate = totalAllocated > 0 ? ((totalAllocated - totalSpent) / totalAllocated) * 100 : 0;
    return savingsRate;
  };

  // Tendance des dépenses (croissante, stable, décroissante)
  const getSpendingTrend = () => {
    const months = getLastMonths(3);
    if (months.length < 3) return 'insufficient';

    const spending = months.reverse().map(m => {
      const budget = monthlyBudgets[m];
      return budget?.envelopes.reduce((sum, env) => sum + env.spentAmount, 0) || 0;
    });

    const trend1 = spending[1] - spending[0];
    const trend2 = spending[2] - spending[1];

    if (trend1 > 0 && trend2 > 0) return 'increasing';
    if (trend1 < 0 && trend2 < 0) return 'decreasing';
    return 'stable';
  };

  const evolutionData = getEvolutionData();
  const categoryData = getCategoryData();
  const pieData = getPieChartData();
  const comparativeStats = getComparativeStats();
  const savingsRate = getSavingsRate();
  const spendingTrend = getSpendingTrend();

  const chartConfig = {
    backgroundColor: theme.backgroundCard,
    backgroundGradientFrom: theme.backgroundCard,
    backgroundGradientTo: theme.backgroundCard,
    decimalPlaces: 0,
    color: (opacity = 1) => theme.primary,
    labelColor: (opacity = 1) => theme.textSecondary,
    style: {
      borderRadius: 16,
    },
    propsForBackButton: {
      stroke: theme.textSecondary,
    },
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* En-tête */}
        <View style={[styles.header, { backgroundColor: theme.backgroundHeader }]}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={theme.textInverse} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.textInverse }]}>
            Statistiques avancées
          </Text>
        </View>

        {/* Indicateurs clés */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Indicateurs clés</Text>
          
          <View style={styles.kpiGrid}>
            {/* Taux d'épargne */}
            <View style={[styles.kpiCard, { backgroundColor: theme.backgroundCard }]}>
              <Ionicons name="trending-up" size={24} color={theme.success} />
              <Text style={[styles.kpiValue, { color: theme.text }]}>
                {savingsRate.toFixed(1)}%
              </Text>
              <Text style={[styles.kpiLabel, { color: theme.textSecondary }]}>
                Taux d'épargne
              </Text>
            </View>

            {/* Tendance */}
            <View style={[styles.kpiCard, { backgroundColor: theme.backgroundCard }]}>
              <Ionicons 
                name={
                  spendingTrend === 'increasing' ? 'arrow-up' :
                  spendingTrend === 'decreasing' ? 'arrow-down' : 'remove'
                } 
                size={24} 
                color={
                  spendingTrend === 'increasing' ? theme.error :
                  spendingTrend === 'decreasing' ? theme.success : theme.warning
                } 
              />
              <Text style={[styles.kpiValue, { color: theme.text }]}>
                {spendingTrend === 'increasing' ? '↗' : spendingTrend === 'decreasing' ? '↘' : '→'}
              </Text>
              <Text style={[styles.kpiLabel, { color: theme.textSecondary }]}>
                Tendance
              </Text>
            </View>

            {/* Comparaison au mois dernier */}
            {comparativeStats && (
              <View style={[styles.kpiCard, styles.kpiCardWide, { backgroundColor: theme.backgroundCard }]}>
                <Ionicons 
                  name={comparativeStats.isIncrease ? 'arrow-up' : 'arrow-down'} 
                  size={24} 
                  color={comparativeStats.isIncrease ? theme.error : theme.success} 
                />
                <Text style={[styles.kpiValue, { 
                  color: comparativeStats.isIncrease ? theme.error : theme.success 
                }]}>
                  {comparativeStats.isIncrease ? '+' : ''}
                  {comparativeStats.percentageChange.toFixed(1)}%
                </Text>
                <Text style={[styles.kpiLabel, { color: theme.textSecondary }]}>
                  vs mois dernier
                </Text>
                <Text style={[styles.kpiAmount, { color: theme.textSecondary }]}>
                  {formatCurrency(Math.abs(comparativeStats.difference))}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Sélecteur de période */}
        <View style={styles.periodSelector}>
          {['3months', '6months', '1year'].map((period) => (
            <TouchableOpacity
              key={period}
              style={[
                styles.periodButton,
                { 
                  backgroundColor: selectedPeriod === period ? theme.primary : theme.backgroundCard,
                  borderColor: theme.border,
                },
              ]}
              onPress={() => setSelectedPeriod(period)}
            >
              <Text style={[
                styles.periodButtonText,
                { color: selectedPeriod === period ? theme.textInverse : theme.text }
              ]}>
                {period === '3months' ? '3 mois' : period === '6months' ? '6 mois' : '1 an'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Graphique d'évolution */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Évolution du budget
          </Text>
          <View style={[styles.chartCard, { backgroundColor: theme.backgroundCard }]}>
            <LineChart
              data={evolutionData}
              width={width - 64}
              height={220}
              chartConfig={chartConfig}
              bezier
              style={styles.chart}
              withInnerLines={false}
              withOuterLines={true}
              withVerticalLabels={true}
              withHorizontalLabels={true}
              formatYLabel={(value) => 
              value >= 1000 
                ? `${(value / 1000).toFixed(1).replace('.0', '')}k` 
                : value.toString()
            }
            />
            <View style={styles.chartLegend}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: theme.primary }]} />
                <Text style={[styles.legendText, { color: theme.textSecondary }]}>
                  Budget alloué
                </Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: theme.error }]} />
                <Text style={[styles.legendText, { color: theme.textSecondary }]}>
                  Dépensé
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Graphique par catégorie */}
        {categoryData.labels.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              Top 5 des catégories
            </Text>
            <View style={[styles.chartCard, { backgroundColor: theme.backgroundCard }]}>
              <BarChart
                data={categoryData}
                width={width - 64}
                height={220}
                chartConfig={chartConfig}
                style={styles.chart}
                showValuesOnTopOfBars={true}
                fromZero={true}
                formatYLabel={(value) => `${(value / 1000).toFixed(0)}k`}
              />
            </View>
          </View>
        )}

        {/* Graphique circulaire */}
        {pieData.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              Répartition des dépenses
            </Text>
            <View style={[styles.chartCard, { backgroundColor: theme.backgroundCard }]}>
              <PieChart
                data={pieData}
                width={width - 64}
                height={220}
                chartConfig={chartConfig}
                accessor="amount"
                backgroundColor="transparent"
                paddingLeft="15"
                absolute
              />
            </View>
          </View>
        )}

        {/* Analyse détaillée */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Analyse et recommandations
          </Text>
          
          <View style={[styles.analysisCard, { backgroundColor: theme.backgroundCard }]}>
            <View style={[styles.analysisHeader, { borderBottomColor: theme.divider }]}>
              <Ionicons name="bulb" size={24} color={theme.warning} />
              <Text style={[styles.analysisTitle, { color: theme.text }]}>
                Recommandations
              </Text>
            </View>
            
            <View style={styles.analysisContent}>
              {savingsRate < 10 && (
                <View style={styles.recommendationItem}>
                  <Ionicons name="alert-circle" size={20} color={theme.error} />
                  <Text style={[styles.recommendationText, { color: theme.text }]}>
                    Votre taux d'épargne est faible ({savingsRate.toFixed(1)}%). 
                    Essayez de réduire vos dépenses dans les catégories les plus coûteuses.
                  </Text>
                </View>
              )}

              {savingsRate >= 20 && (
                <View style={styles.recommendationItem}>
                  <Ionicons name="checkmark-circle" size={20} color={theme.success} />
                  <Text style={[styles.recommendationText, { color: theme.text }]}>
                    Excellent ! Vous épargnez {savingsRate.toFixed(1)}% de votre budget. 
                    Continuez sur cette lancée !
                  </Text>
                </View>
              )}

              {spendingTrend === 'increasing' && (
                <View style={styles.recommendationItem}>
                  <Ionicons name="trending-up" size={20} color={theme.warning} />
                  <Text style={[styles.recommendationText, { color: theme.text }]}>
                    Vos dépenses sont en hausse. Pensez à réviser votre budget 
                    pour le mois prochain.
                  </Text>
                </View>
              )}

              {spendingTrend === 'decreasing' && (
                <View style={styles.recommendationItem}>
                  <Ionicons name="trending-down" size={20} color={theme.success} />
                  <Text style={[styles.recommendationText, { color: theme.text }]}>
                    Bravo ! Vos dépenses diminuent. Vous gérez bien votre budget.
                  </Text>
                </View>
              )}
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
  },
  backButton: {
    marginRight: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  kpiCard: {
    flex: 1,
    minWidth: '45%',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  kpiCardWide: {
    minWidth: '100%',
  },
  kpiValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 8,
  },
  kpiLabel: {
    fontSize: 12,
    marginTop: 4,
  },
  kpiAmount: {
    fontSize: 14,
    marginTop: 4,
  },
  periodSelector: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 8,
  },
  periodButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
  },
  periodButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  chartCard: {
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  chart: {
    borderRadius: 16,
  },
  chartLegend: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 16,
    gap: 24,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  legendText: {
    fontSize: 12,
  },
  analysisCard: {
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  analysisHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  analysisTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 12,
  },
  analysisContent: {
    padding: 16,
  },
  recommendationItem: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  recommendationText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    marginLeft: 12,
  },
});