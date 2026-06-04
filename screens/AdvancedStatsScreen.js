import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { BarChart, LineChart, PieChart } from 'react-native-chart-kit';
import { useTheme } from '../contexts/ThemeContext';
import { useBudgetStore } from '../store/budgetStore';
import { useSettingsStore } from '../store/settingsStore';
import { useCurrencyFormatter } from '../utils/currency';

const { width } = Dimensions.get('window');

export default function AdvancedStatsScreen({ navigation }) {
  const theme = useTheme();
  const monthlyBudgets = useBudgetStore(state => state.monthlyBudgets);
  const transactions = useBudgetStore(state => state.transactions);
  const currentMonth = useBudgetStore(state => state.currentMonth);
  const formatCurrency = useCurrencyFormatter();

  const selectedPeriod = useSettingsStore(state => state.statsSelectedPeriod);
  const dailyViewType = useSettingsStore(state => state.statsDailyViewType);
  const updateSetting = useSettingsStore(state => state.updateSetting);

  const setSelectedPeriod = (value) => updateSetting('statsSelectedPeriod', value);
  const setDailyViewType = (value) => updateSetting('statsDailyViewType', value);

  const [selectedEnvelope, setSelectedEnvelope] = useState(null);
  const [selectedExpenseEnv, setSelectedExpenseEnv] = useState(null);
  const [selectedDailyEnvelope, setSelectedDailyEnvelope] = useState(null);
  const [selectedDailyMonth, setSelectedDailyMonth] = useState(currentMonth);

  // ─── Helpers ───────────────────────────────────────────────────────────────

  const KPI_INFOS = {
  savingsRate: {
    title: "Taux d'épargne",
    message: "Ce qu'il mesure :\nLe pourcentage d'argent non dépensé sur les 3 derniers mois.\n\nComment il est calculé :\n(Budget Alloué - Budget Dépensé) / Budget Alloué × 100\n\nExemple :\nSi vous allouez 3 000 € sur 3 mois et dépensez 2 400 €, votre taux d'épargne sera de 20% (600 € d'économie)."
  },
  disciplineScore: {
    title: "Score budget",
    message: "Ce qu'il mesure :\nVotre capacité à respecter les plafonds de vos enveloppes (discipline financière).\n\nComment il est calculé :\nLe pourcentage d'enveloppes qui n'ont pas dépassé leur budget sur la période sélectionnée.\n\nExemple :\nSi vous gérez 30 enveloppes au total et que vous en dépassez 6, votre score sera de 80/100."
  },
  spendingTrend: {
    title: "Tendance",
    message: "Ce qu'il mesure :\nLa direction que prennent vos dépenses globales mois après mois.\n\nComment il est calculé :\nCompare les dépenses totales des 3 derniers mois.\n\n↗ : Augmentation continue\n↘ : Diminution continue\n→ : Dépenses stables ou fluctuantes."
  },
  remaining: {
    title: "Budget restant ce mois",
    message: "Ce qu'il mesure :\nVotre situation financière en temps réel sur le mois en cours.\n\nComment il est calculé :\nSomme allouée totale - Somme dépensée totale (toutes enveloppes confondues).\n\nCouleur :\nVert si vous êtes dans le positif, rouge si vous êtes en dépassement."
  },
  comparative: {
    title: "Comparaison vs mois dernier",
    message: "Ce qu'il mesure :\nL'évolution de vos dépenses globales par rapport au mois précédent.\n\nComment il est calculé :\nCompare le total dépensé ce mois-ci au total dépensé le mois dernier.\n\nExemple :\n1000 € dépensés le mois dernier contre 1200 € ce mois-ci afficheront une hausse de +20%."
  }
};

  // Retourne les N derniers mois passés/actuel (ordre décroissant)
  const getLastMonths = useCallback((count) => {
    const today = new Date().toISOString().slice(0, 7);
    return Object.keys(monthlyBudgets)
      .filter(month => month <= today)
      .sort()
      .reverse()
      .slice(0, count);
  }, [monthlyBudgets]);

  const monthCount = useMemo(() => (
    selectedPeriod === '3months' ? 3 : selectedPeriod === '6months' ? 6 : 12
  ), [selectedPeriod]);

  // ─── Liste des enveloppes du mois courant ──────────────────────────────────

  const envelopesList = useMemo(
    () => monthlyBudgets[currentMonth]?.envelopes || [],
    [monthlyBudgets, currentMonth]
  );

  // Initialise les sélecteurs d'enveloppe au premier chargement / changement de mois
  useEffect(() => {
    if (envelopesList.length > 0) {
      setSelectedEnvelope(prev => prev ?? envelopesList[0].id);
      setSelectedExpenseEnv(prev => prev ?? envelopesList[0].id);
    }
  }, [currentMonth]); // dépendance stable

  // ─── Données graphiques (mémoïsées) ────────────────────────────────────────

  const getPastMonths = () => {
  const months = [];
  const date = new Date();
  for (let i = 0; i < 3; i++) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    
    // Format d'affichage sympa (ex: "Mai 2026")
    const label = date.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
    
    months.push({
      value: `${year}-${month}`, // Format correspondant à vos clés de transactions ('YYYY-MM')
      label: label.charAt(0).toUpperCase() + label.slice(1)
    });
    
    date.setMonth(date.getMonth() - 1); // Recule d'un mois
  }
  return months;
};

/// ─── Calcul des dépenses par jour (Cumulé vs Brut) avec choix du mois ───────
const dailySpendingData = useMemo(() => {
  // Utilisation du mois spécifiquement sélectionné pour ce graphique
  const currentTxns = transactions[selectedDailyMonth] || [];
  
  const year = parseInt(selectedDailyMonth.split('-')[0], 10);
  const month = parseInt(selectedDailyMonth.split('-')[1], 10);
  const daysInMonth = new Date(year, month, 0).getDate();

  const dailyAmounts = Array(daysInMonth).fill(0);

  currentTxns.forEach(txn => {
    if (selectedDailyEnvelope === null || txn.envelopeId === selectedDailyEnvelope) {
      const txnDate = new Date(txn.date);
      const day = txnDate.getDate();
      if (day >= 1 && day <= daysInMonth) {
        dailyAmounts[day - 1] += txn.amount;
      }
    }
  });

  let finalDataset = [];
  if (dailyViewType === 'cumulative') {
    let runningTotal = 0;
    for (let i = 0; i < daysInMonth; i++) {
      runningTotal += dailyAmounts[i];
      finalDataset.push(runningTotal);
    }
  } else {
    finalDataset = dailyAmounts;
  }

  // ── Modifié ici : Masquage du 31 pour éviter les chevauchements ──
  const labels = Array.from({ length: daysInMonth }, (_, i) => {
    const dayNum = i + 1;
    if (dayNum === 31) return ''; // Cache le texte du 31, mais garde le point sur la courbe
    return dayNum === 1 || dayNum % 5 === 0 ? `${dayNum}` : '';
  });

  const legendLabel = dailyViewType === 'cumulative' 
    ? (selectedDailyEnvelope === null ? 'Total cumulé' : 'Cumulé enveloppe')
    : (selectedDailyEnvelope === null ? 'Dépenses du jour' : 'Dépenses enveloppe');

  return {
    labels,
    datasets: [{ data: finalDataset, color: () => theme.primary, strokeWidth: 3 }],
    legend: [legendLabel]
  };
}, [transactions, selectedDailyMonth, selectedDailyEnvelope, dailyViewType, theme]);

  // Évolution globale alloué vs dépensé
 const evolutionData = useMemo(() => {
  const months = [...getLastMonths(monthCount)].reverse();
  
  // Récupère le nom complet du mois, puis extrait la première lettre en majuscule
  const labels = months.map(m => {
    const formatLong = new Date(m + '-01').toLocaleDateString('fr-FR', { month: 'long' });
    return formatLong.charAt(0).toUpperCase(); // Ex: "mars" -> "M"
  });

  const allocated = months.map(m =>
    monthlyBudgets[m]?.envelopes.reduce((s, e) => s + e.allocatedAmount, 0) || 0
  );
  
  const spent = months.map(m =>
    monthlyBudgets[m]?.envelopes.reduce((s, e) => s + e.spentAmount, 0) || 0
  );

  return {
    labels,
    datasets: [
      { data: allocated, color: () => theme.primary, strokeWidth: 3 },
      { data: spent,     color: () => theme.error,   strokeWidth: 3 },
    ],
    legend: ['Budget', 'Dépensé'],
  };
}, [monthlyBudgets, monthCount, theme, getLastMonths]); // Dépendances ajustées

  // Évolution d'une enveloppe spécifique
 const envelopeEvolutionData = useMemo(() => {
  if (!selectedEnvelope) return null;
  
  const months = [...getLastMonths(monthCount)].reverse();
  
  // Récupère le nom complet du mois, puis extrait la première lettre en majuscule
  const labels = months.map(m => {
    const formatLong = new Date(m + '-01').toLocaleDateString('fr-FR', { month: 'long' });
    return formatLong.charAt(0).toUpperCase(); // Ex: "janvier" -> "J"
  });

  return {
    labels,
    datasets: [
      {
        data: months.map(m =>
          monthlyBudgets[m]?.envelopes.find(e => e.id === selectedEnvelope)?.allocatedAmount || 0
        ),
        color: () => theme.primary,
        strokeWidth: 2,
      },
      {
        data: months.map(m =>
          monthlyBudgets[m]?.envelopes.find(e => e.id === selectedEnvelope)?.spentAmount || 0
        ),
        color: () => theme.error,
        strokeWidth: 2,
      },
    ],
    legend: ['Budget', 'Dépensé'],
  };
}, [selectedEnvelope, monthlyBudgets, monthCount, theme, getLastMonths]); // Dépendances ajustées
  // Dépenses moyennes par enveloppe (top 5)
  const envelopesComparisonData = useMemo(() => {
    const months = getLastMonths(monthCount);
    const stats = {};
    months.forEach(m => {
      monthlyBudgets[m]?.envelopes.forEach(env => {
        if (!stats[env.id]) stats[env.id] = { name: env.name, total: 0, count: 0 };
        stats[env.id].total += env.spentAmount;
        stats[env.id].count += 1;
      });
    });
    const sorted = Object.values(stats)
      .map(s => ({ name: s.name, average: s.total / s.count }))
      .filter(e => e.average > 0)
      .sort((a, b) => b.average - a.average)
      .slice(0, 5);
    return {
      labels: sorted.map(e => e.name),
      datasets: [{ data: sorted.map(e => e.average) }],
    };
  }, [selectedPeriod, monthlyBudgets, monthCount]);

  // Taux de dépassement par enveloppe
  const overspendingData = useMemo(() => {
    const months = getLastMonths(monthCount);
    const stats = {};
    months.forEach(m => {
      monthlyBudgets[m]?.envelopes.forEach(env => {
        if (!stats[env.id]) stats[env.id] = { name: env.name, over: 0, total: 0 };
        stats[env.id].total += 1;
        if (env.spentAmount > env.allocatedAmount) stats[env.id].over += 1;
      });
    });
    return Object.values(stats)
      .map(s => ({ name: s.name, rate: (s.over / s.total) * 100 }))
      .filter(e => e.rate > 0)
      .sort((a, b) => b.rate - a.rate);
  }, [selectedPeriod, monthlyBudgets, monthCount]);

  // FIX: plus grosse dépense par enveloppe sur la période (logique clarifiée)
  const biggestExpenses = useMemo(() => {
    const months = getLastMonths(monthCount);
    const topByEnvelope = {};
    months.forEach(m => {
      (transactions[m] || []).forEach(txn => {
        if (!topByEnvelope[txn.envelopeId] || txn.amount > topByEnvelope[txn.envelopeId].amount) {
          topByEnvelope[txn.envelopeId] = {
            envelopeId: txn.envelopeId,
            amount: txn.amount,
            description: txn.description,
            envelopeName:
              monthlyBudgets[m]?.envelopes.find(e => e.id === txn.envelopeId)?.name || 'Inconnu',
            month: m,
          };
        }
      });
    });
    return Object.values(topByEnvelope).sort((a, b) => b.amount - a.amount);
  }, [selectedPeriod, transactions, monthlyBudgets, monthCount]);

  // Dépenses par catégorie (mois courant, top 5)
  const categoryData = useMemo(() => {
    const current = monthlyBudgets[currentMonth];
    if (!current) return { labels: [], datasets: [{ data: [] }] };
    const envelopes = current.envelopes
      .filter(e => e.spentAmount > 0)
      .sort((a, b) => b.spentAmount - a.spentAmount)
      .slice(0, 5);
    return {
      labels: envelopes.map(e => e.name),
      datasets: [{ data: envelopes.map(e => e.spentAmount) }],
    };
  }, [monthlyBudgets, currentMonth]);

  // Répartition circulaire (mois courant, top 6)
  const pieData = useMemo(() => {
    const current = monthlyBudgets[currentMonth];
    if (!current) return [];
    const colors = ['#6200EE', '#03DAC6', '#FF6F00', '#C51162', '#00BFA5', '#FFD600'];
    return current.envelopes
      .filter(e => e.spentAmount > 0)
      .sort((a, b) => b.spentAmount - a.spentAmount)
      .slice(0, 6)
      .map((env, i) => ({
        name: env.name,
        amount: env.spentAmount,
        color: colors[i],
        legendFontColor: theme.textSecondary,
        legendFontSize: 12,
      }));
  }, [monthlyBudgets, currentMonth, theme]);

  // Stats comparatives (mois courant vs précédent)
  const comparativeStats = useMemo(() => {
    const months = getLastMonths(2);
    if (months.length < 2) return null;
    const cur  = monthlyBudgets[months[0]]?.envelopes.reduce((s, e) => s + e.spentAmount, 0) || 0;
    const prev = monthlyBudgets[months[1]]?.envelopes.reduce((s, e) => s + e.spentAmount, 0) || 0;
    const diff = cur - prev;
    return {
      currentSpent: cur,
      previousSpent: prev,
      difference: diff,
      percentageChange: prev > 0 ? (diff / prev) * 100 : 0,
      isIncrease: diff > 0,
    };
  }, [monthlyBudgets]);

  // Taux d'épargne moyen sur 3 derniers mois
  const savingsRate = useMemo(() => {
    const months = getLastMonths(3);
    let allocated = 0, spent = 0;
    months.forEach(m => {
      const b = monthlyBudgets[m];
      if (b) {
        allocated += b.envelopes.reduce((s, e) => s + e.allocatedAmount, 0);
        spent     += b.envelopes.reduce((s, e) => s + e.spentAmount, 0);
      }
    });
    return allocated > 0 ? ((allocated - spent) / allocated) * 100 : 0;
  }, [monthlyBudgets]);

  // Budget restant ce mois (nouveau KPI)
  const currentMonthRemaining = useMemo(() => {
    const b = monthlyBudgets[currentMonth];
    if (!b) return null;
    const allocated = b.envelopes.reduce((s, e) => s + e.allocatedAmount, 0);
    const spent     = b.envelopes.reduce((s, e) => s + e.spentAmount, 0);
    return { allocated, spent, remaining: allocated - spent };
  }, [monthlyBudgets, currentMonth]);

  // FIX: pas de mutation du tableau (spread avant reverse)
  const spendingTrend = useMemo(() => {
    const months = [...getLastMonths(3)].reverse(); // ✅ copie avant reverse
    if (months.length < 3) return 'insufficient';
    const spending = months.map(m =>
      monthlyBudgets[m]?.envelopes.reduce((s, e) => s + e.spentAmount, 0) || 0
    );
    const t1 = spending[1] - spending[0];
    const t2 = spending[2] - spending[1];
    if (t1 > 0 && t2 > 0) return 'increasing';
    if (t1 < 0 && t2 < 0) return 'decreasing';
    return 'stable';
  }, [monthlyBudgets]);

  // Score de discipline budgétaire (nouveau)
  const disciplineScore = useMemo(() => {
    const months = getLastMonths(monthCount);
    let ok = 0, total = 0;
    months.forEach(m => {
      monthlyBudgets[m]?.envelopes.forEach(env => {
        total += 1;
        if (env.spentAmount <= env.allocatedAmount) ok += 1;
      });
    });
    return total > 0 ? Math.round((ok / total) * 100) : null;
  }, [monthlyBudgets, monthCount]);

  // ─── Config chart ──────────────────────────────────────────────────────────

  const chartConfig = useMemo(() => ({
    backgroundColor: theme.backgroundCard,
    backgroundGradientFrom: theme.backgroundCard,
    backgroundGradientTo: theme.backgroundCard,
    decimalPlaces: 0,
    color: () => theme.primary,
    labelColor: () => theme.textSecondary,
    style: { borderRadius: 16 },
  }), [theme]);

  // ─── Render ────────────────────────────────────────────────────────────────

  const renderEmptyState = (message) => (
    <Text style={[styles.emptyState, { color: theme.textSecondary }]}>{message}</Text>
  );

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

      {/* ── KPIs ── */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Indicateurs clés</Text>

          {/* Fonction d'aide rapide */}
          {(() => {
            const showHelp = (key) => {
              const info = KPI_INFOS[key];
              Alert.alert(info.title, info.message, [{ text: "Compris", style: "cancel" }]);
            };

            return (
              <View style={styles.kpiGrid}>
                
                {/* Taux d'épargne */}
                <View style={[styles.kpiCard, { backgroundColor: theme.backgroundCard }]}>
                  <View style={styles.kpiHeaderRow}>
                    <Ionicons name="trending-up" size={24} color={savingsRate < 0 ? theme.error : theme.success} />
                    <TouchableOpacity onPress={() => showHelp('savingsRate')} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                      <Ionicons name="information-circle-outline" size={18} color={theme.textSecondary} />
                    </TouchableOpacity>
                  </View>
                  <Text style={[styles.kpiValue, { color: theme.text }]}>
                    {savingsRate.toFixed(1)}%
                  </Text>
                  <Text style={[styles.kpiLabel, { color: theme.textSecondary }]}>Taux d'épargne</Text>
                </View>

                {/* Score de discipline */}
                {disciplineScore !== null && (
                  <View style={[styles.kpiCard, { backgroundColor: theme.backgroundCard }]}>
                    <View style={styles.kpiHeaderRow}>
                      <Ionicons
                        name="shield-checkmark"
                        size={24}
                        color={disciplineScore >= 75 ? theme.success : disciplineScore >= 50 ? theme.warning : theme.error}
                      />
                      <TouchableOpacity onPress={() => showHelp('disciplineScore')} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                        <Ionicons name="information-circle-outline" size={18} color={theme.textSecondary} />
                      </TouchableOpacity>
                    </View>
                    <Text style={[styles.kpiValue, { color: theme.text }]}>
                      {disciplineScore}/100
                    </Text>
                    <Text style={[styles.kpiLabel, { color: theme.textSecondary }]}>Score budget</Text>
                  </View>
                )}

                {/* Tendance */}
                <View style={[styles.kpiCard, { backgroundColor: theme.backgroundCard }]}>
                  <View style={styles.kpiHeaderRow}>
                    <Ionicons
                      name={spendingTrend === 'increasing' ? 'arrow-up' : spendingTrend === 'decreasing' ? 'arrow-down' : 'remove'}
                      size={24}
                      color={spendingTrend === 'increasing' ? theme.error : spendingTrend === 'decreasing' ? theme.success : theme.warning}
                    />
                    <TouchableOpacity onPress={() => showHelp('spendingTrend')} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                      <Ionicons name="information-circle-outline" size={18} color={theme.textSecondary} />
                    </TouchableOpacity>
                  </View>
                  <Text style={[styles.kpiValue, { color: theme.text }]}>
                    {spendingTrend === 'increasing' ? '↗' : spendingTrend === 'decreasing' ? '↘' : '→'}
                  </Text>
                  <Text style={[styles.kpiLabel, { color: theme.textSecondary }]}>Tendance</Text>
                </View>

                {/* Budget restant ce mois */}
                {currentMonthRemaining && (
                  <View style={[styles.kpiCard, styles.kpiCardWide, { backgroundColor: theme.backgroundCard }]}>
                    <View style={styles.kpiHeaderRow}>
                      <Ionicons
                        name="wallet"
                        size={24}
                        color={currentMonthRemaining.remaining >= 0 ? theme.success : theme.error}
                      />
                      <TouchableOpacity onPress={() => showHelp('remaining')} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                        <Ionicons name="information-circle-outline" size={18} color={theme.textSecondary} />
                      </TouchableOpacity>
                    </View>
                    <Text style={[styles.kpiValue, {
                      color: currentMonthRemaining.remaining >= 0 ? theme.success : theme.error,
                    }]}>
                      {formatCurrency(Math.abs(currentMonthRemaining.remaining))}
                    </Text>
                    <Text style={[styles.kpiLabel, { color: theme.textSecondary }]}>
                      {currentMonthRemaining.remaining >= 0 ? 'Restant ce mois' : 'Dépassement ce mois'}
                    </Text>
                    <Text style={[styles.kpiAmount, { color: theme.textSecondary }]}>
                      {formatCurrency(currentMonthRemaining.spent)} / {formatCurrency(currentMonthRemaining.allocated)}
                    </Text>
                  </View>
                )}

                {/* Comparaison au mois dernier */}
                {comparativeStats && (
                  <View style={[styles.kpiCard, styles.kpiCardWide, { backgroundColor: theme.backgroundCard }]}>
                    <View style={styles.kpiHeaderRow}>
                      <Ionicons
                        name={comparativeStats.isIncrease ? 'arrow-up' : 'arrow-down'}
                        size={24}
                        color={comparativeStats.isIncrease ? theme.error : theme.success}
                      />
                      <TouchableOpacity onPress={() => showHelp('comparative')} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                        <Ionicons name="information-circle-outline" size={18} color={theme.textSecondary} />
                      </TouchableOpacity>
                    </View>
                    <Text style={[styles.kpiValue, {
                      color: comparativeStats.isIncrease ? theme.error : theme.success,
                    }]}>
                      {comparativeStats.isIncrease ? '+' : ''}
                      {comparativeStats.percentageChange.toFixed(1)}%
                    </Text>
                    <Text style={[styles.kpiLabel, { color: theme.textSecondary }]}>vs mois dernier</Text>
                    <Text style={[styles.kpiAmount, { color: theme.textSecondary }]}>
                      {formatCurrency(Math.abs(comparativeStats.difference))}
                    </Text>
                  </View>
                )}
              </View>
            );
          })()}
        </View>

        {/* ── Sélecteur de période ── */}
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
                { color: selectedPeriod === period ? theme.textInverse : theme.text },
              ]}>
                {period === '3months' ? '3 mois' : period === '6months' ? '6 mois' : '1 an'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Évolution globale ── */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Évolution du budget</Text>
          <View style={[styles.chartCard, { backgroundColor: theme.backgroundCard }]}>
            <LineChart
              data={evolutionData}
              width={width - 64}
              height={220}
              chartConfig={chartConfig}
              bezier
              style={styles.chart}
              withInnerLines={false}
              formatYLabel={(v) => v >= 1000 ? `${(v / 1000).toFixed(1).replace('.0', '')}k` : v.toString()}
            />
          </View>
        </View>

        {/* ── Évolution par enveloppe ── */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Évolution par enveloppe</Text>

          {envelopesList.length > 0 ? (
            <>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.envelopeSelector}>
                {envelopesList.map((env) => (
                  <TouchableOpacity
                    key={env.id}
                    style={[
                      styles.envelopeChip,
                      {
                        backgroundColor: selectedEnvelope === env.id ? theme.primary : theme.backgroundCard,
                        borderColor: theme.border,
                      },
                    ]}
                    onPress={() => setSelectedEnvelope(env.id)}
                  >
                    <Text style={styles.envelopeChipEmoji}>{env.icon}</Text>
                    <Text style={[
                      styles.envelopeChipText,
                      { color: selectedEnvelope === env.id ? theme.textInverse : theme.text },
                    ]}>
                      {env.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {envelopeEvolutionData && (
                <View style={[styles.chartCard, { backgroundColor: theme.backgroundCard, marginTop: 12 }]}>
                  <LineChart
                    data={envelopeEvolutionData}
                    width={width - 64}
                    height={220}
                    chartConfig={chartConfig}
                    bezier
                    style={styles.chart}
                    withInnerLines={false}
                    formatYLabel={(v) => v >= 1000 ? `${(v / 1000).toFixed(1).replace('.0', '')}k` : v.toString()}
                  />
                </View>
              )}
            </>
          ) : renderEmptyState("Aucune enveloppe disponible pour ce mois.")}
        </View>

        {/* ── Dépenses moyennes par enveloppe ── */}
        {/* {envelopesComparisonData.labels.length > 0 ? (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              Dépenses moyennes par enveloppe
            </Text>
            <View style={[styles.chartCard, { backgroundColor: theme.backgroundCard }]}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <BarChart
                  data={envelopesComparisonData}
                  width={Math.max(width - 64, envelopesComparisonData.labels.length * 60)}
                  height={220}
                  chartConfig={chartConfig}
                  yLabelsOffset={30}
                  style={{ ...styles.chart, paddingRight: 50, borderRadius: 16 }}
                  showValuesOnTopOfBars
                  fromZero
                  formatYLabel={(v) => `${(v / 1000).toFixed(0)}k`}
                  flatColor
                />
              </ScrollView>
            </View>
          </View>
        ) : null} */}

        {envelopesComparisonData.labels.length > 0 ? (
  <View style={styles.section}>
    <Text style={[styles.sectionTitle, { color: theme.text }]}>
      Dépenses moyennes par enveloppe
    </Text>
    <View style={[styles.chartCard, { backgroundColor: theme.backgroundCard }]}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <BarChart
          // 1. On modifie les données à la volée pour tronquer les labels et arrondir les valeurs
          data={{
            labels: envelopesComparisonData.labels.map(label => 
              label.length > 8 ? `${label.substring(0, 7)}.` : label
            ),
            datasets: envelopesComparisonData.datasets.map(dataset => ({
              ...dataset,
              // Arrondit les valeurs au nombre entier le plus proche
              data: dataset.data.map(val => Math.round(val))
            }))
          }}
          // 2. On augmente le pas par colonne (85px au lieu de 60px) pour que les barres s'étalent bien le long du scroll
          width={Math.max(width - 40, envelopesComparisonData.labels.length * 85)}
          height={240} // Augmenté légèrement pour laisser respirer les noms tronqués
          chartConfig={{
            ...chartConfig,
            // Force l'affichage des valeurs au-dessus des barres sans chiffres après la virgule
            decimalPlaces: 0, 
          }}
          yLabelsOffset={15}
          style={{ 
            ...styles.chart, 
            paddingRight: 50, // Réduit pour éviter le gros vide blanc en fin de graphique
            borderRadius: 16 
          }}
          showValuesOnTopOfBars
          fromZero
          // Transforme l'axe Y en nombres entiers propres
          formatYLabel={(v) => `${Math.round(parseFloat(v))}`}
          flatColor
        />
      </ScrollView>
    </View>
  </View>
) : null}

        {/* ── Répartition circulaire ── */}
        {pieData.length > 0 ? (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              Répartition des dépenses (ce mois)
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
        ) : (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              Répartition des dépenses (ce mois)
            </Text>
            {renderEmptyState("Aucune dépense enregistrée ce mois.")}
          </View>
        )}
{/* ── Évolution au fil des jours du mois ── */}
<View style={styles.section}>
  <Text style={[styles.sectionTitle, { color: theme.text }]}>
    Dépenses du mois (Le fil des jours)
  </Text>

  {/* NOUVEAU : Sélecteur des 3 derniers mois */}
  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
    {getPastMonths().map((m) => (
      <TouchableOpacity
        key={`month-select-${m.value}`}
        style={[
          styles.envelopeChip,
          {
            backgroundColor: selectedDailyMonth === m.value ? theme.primary : theme.backgroundCard,
            borderColor: theme.border,
            marginRight: 8,
          },
        ]}
        onPress={() => setSelectedDailyMonth(m.value)}
      >
        <Text style={[
          styles.envelopeChipText,
          { color: selectedDailyMonth === m.value ? theme.textInverse : theme.text, fontWeight: '600' },
        ]}>
          📅 {m.label}
        </Text>
      </TouchableOpacity>
    ))}
  </ScrollView>

  {/* Sélecteur de type de vue (Cumulé / Par date) */}
  <View style={{ flexDirection: 'row', backgroundColor: theme.backgroundCard, borderRadius: 8, padding: 4, marginBottom: 12 }}>
    <TouchableOpacity
      style={{
        flex: 1,
        paddingVertical: 8,
        alignItems: 'center',
        borderRadius: 6,
        backgroundColor: dailyViewType === 'cumulative' ? theme.primary : 'transparent',
      }}
      onPress={() => setDailyViewType('cumulative')}
    >
      <Text style={{ fontSize: 13, fontWeight: '600', color: dailyViewType === 'cumulative' ? theme.textInverse : theme.text }}>
        📈 Total cumulé
      </Text>
    </TouchableOpacity>
    <TouchableOpacity
      style={{
        flex: 1,
        paddingVertical: 8,
        alignItems: 'center',
        borderRadius: 6,
        backgroundColor: dailyViewType === 'raw' ? theme.primary : 'transparent',
      }}
      onPress={() => setDailyViewType('raw')}
    >
      <Text style={{ fontSize: 13, fontWeight: '600', color: dailyViewType === 'raw' ? theme.textInverse : theme.text }}>
        📊 Dépenses par date
      </Text>
    </TouchableOpacity>
  </View>

  {/* Sélecteur d'enveloppes */}
  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.envelopeSelector}>
    <TouchableOpacity
      style={[
        styles.envelopeChip,
        {
          backgroundColor: selectedDailyEnvelope === null ? theme.primary : theme.backgroundCard,
          borderColor: theme.border,
        },
      ]}
      onPress={() => setSelectedDailyEnvelope(null)}
    >
      <Text style={styles.envelopeChipEmoji}>🛍️</Text>
      <Text style={[
        styles.envelopeChipText,
        { color: selectedDailyEnvelope === null ? theme.textInverse : theme.text },
      ]}>
        Toutes les enveloppes
      </Text>
    </TouchableOpacity>

    {envelopesList.map((env) => (
      <TouchableOpacity
        key={`daily-${env.id}`}
        style={[
          styles.envelopeChip,
          {
            backgroundColor: selectedDailyEnvelope === env.id ? theme.primary : theme.backgroundCard,
            borderColor: theme.border,
          },
        ]}
        onPress={() => setSelectedDailyEnvelope(env.id)}
      >
        <Text style={styles.envelopeChipEmoji}>{env.icon}</Text>
        <Text style={[
          styles.envelopeChipText,
          { color: selectedDailyEnvelope === env.id ? theme.textInverse : theme.text },
        ]}>
          {env.name}
        </Text>
      </TouchableOpacity>
    ))}
  </ScrollView>

  {/* Graphique */}
  <View style={[styles.chartCard, { backgroundColor: theme.backgroundCard, marginTop: 12 }]}>
    <LineChart
      data={dailySpendingData}
      width={width - 64}
      height={220}
      chartConfig={{
        ...chartConfig,
        propsForDots: {
          r: "1.5", 
          strokeWidth: "1",
          stroke: theme.primary
        }
      }}
      style={styles.chart}
      withInnerLines={false}
      formatYLabel={(v) => v >= 1000 ? `${(v / 1000).toFixed(1).replace('.0', '')}k` : v.toString()}
    />
  </View>
</View>

        {/* ── Plus grosses dépenses par catégorie ── */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Plus grosses dépenses par catégorie
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={[styles.envelopeSelector, { marginBottom: 15 }]}
          >
            {envelopesList.map((env) => (
              <TouchableOpacity
                key={env.id}
                style={[
                  styles.envelopeChip,
                  {
                    backgroundColor: selectedExpenseEnv === env.id ? theme.primary : theme.backgroundCard,
                    borderColor: theme.border,
                  },
                ]}
                onPress={() => setSelectedExpenseEnv(env.id)}
              >
                <Text style={styles.envelopeChipEmoji}>{env.icon}</Text>
                <Text style={[
                  styles.envelopeChipText,
                  { color: selectedExpenseEnv === env.id ? theme.textInverse : theme.text },
                ]}>
                  {env.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {biggestExpenses.filter(exp => exp.envelopeId === selectedExpenseEnv).length > 0 ? (
            <View style={[styles.statsCard, { backgroundColor: theme.backgroundCard }]}>
              {biggestExpenses
                .filter(exp => selectedExpenseEnv === null || exp.envelopeId === selectedExpenseEnv)
                // FIX: clé unique stable (envelopeId) au lieu de index
                .map((expense) => (
                  <View
                    key={expense.envelopeId}
                    style={[styles.bigExpenseItem, { borderBottomColor: theme.divider }]}
                  >
                    <View style={styles.bigExpenseLeft}>
                      <Text style={[styles.bigExpenseEnv, { color: theme.primary, fontWeight: 'bold' }]}>
                        {expense.envelopeName}
                      </Text>
                      <Text style={[styles.bigExpenseDesc, { color: theme.text }]} numberOfLines={1}>
                        {expense.description}
                      </Text>
                      <Text style={[styles.bigExpenseMonth, { color: theme.textSecondary, fontSize: 11 }]}>
                        {new Date(expense.month + '-01').toLocaleDateString('fr-FR', {
                          month: 'long',
                          year: 'numeric',
                        })}
                      </Text>
                    </View>
                    <View style={styles.bigExpenseRight}>
                      <Text style={[styles.bigExpenseAmount, { color: theme.error, fontWeight: 'bold' }]}>
                        {formatCurrency(expense.amount)}
                      </Text>
                    </View>
                  </View>
                ))}
            </View>
          ) : renderEmptyState("Aucune dépense trouvée pour cette catégorie.")}
        </View>

        {/* ── Analyse & recommandations ── */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Analyse et recommandations
          </Text>

          <View style={[styles.analysisCard, { backgroundColor: theme.backgroundCard }]}>
            <View style={[styles.analysisHeader, { borderBottomColor: theme.divider }]}>
              <Ionicons name="bulb" size={24} color={theme.warning} />
              <Text style={[styles.analysisTitle, { color: theme.text }]}>Recommandations</Text>
            </View>

            <View style={styles.analysisContent}>
              {/* Pas assez de données */}
              {spendingTrend === 'insufficient' && (
                <View style={styles.recommendationItem}>
                  <Ionicons name="information-circle" size={20} color={theme.textSecondary} />
                  <Text style={[styles.recommendationText, { color: theme.text }]}>
                    Pas encore assez de données. Continuez à enregistrer vos dépenses pour obtenir des recommandations personnalisées.
                  </Text>
                </View>
              )}

              {savingsRate < 10 && spendingTrend !== 'insufficient' && (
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
                    Vos dépenses sont en hausse. Pensez à réviser votre budget pour le mois prochain.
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

              {disciplineScore !== null && disciplineScore < 60 && (
                <View style={styles.recommendationItem}>
                  <Ionicons name="shield" size={20} color={theme.error} />
                  <Text style={[styles.recommendationText, { color: theme.text }]}>
                    Score de discipline à {disciplineScore}/100. Plus de {100 - disciplineScore}% de vos enveloppes ont dépassé leur budget sur la période.
                  </Text>
                </View>
              )}

              {overspendingData.length > 0 && (
                <View style={styles.recommendationItem}>
                  <Ionicons name="warning" size={20} color={theme.error} />
                  <Text style={[styles.recommendationText, { color: theme.text }]}>
                    Attention : {overspendingData[0].name} est régulièrement en dépassement
                    ({overspendingData[0].rate.toFixed(0)}%). Envisagez d'augmenter son budget.
                  </Text>
                </View>
              )}
            </View>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
  },
  backButton: { marginRight: 16 },
  headerTitle: { fontSize: 24, fontWeight: 'bold' },
  section: { padding: 16 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 12 },
  emptyState: {
    textAlign: 'center',
    marginTop: 10,
    fontStyle: 'italic',
  },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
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
  kpiCardWide: { minWidth: '100%' },
  kpiValue: { fontSize: 24, fontWeight: 'bold', marginTop: 8 },
  kpiLabel: { fontSize: 12, marginTop: 4 },
  kpiAmount: { fontSize: 14, marginTop: 4 },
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
  periodButtonText: { fontSize: 14, fontWeight: '600' },
  envelopeSelector: { marginBottom: 8 },
  envelopeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
  },
  envelopeChipEmoji: { fontSize: 16, marginRight: 6 },
  envelopeChipText: { fontSize: 14, fontWeight: '600' },
  chartCard: {
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  chart: { borderRadius: 16 },
  statsCard: {
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  bigExpenseItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  bigExpenseLeft: { flex: 1 },
  bigExpenseRight: { justifyContent: 'center', marginLeft: 8 }, // FIX: style complété
  bigExpenseMonth: { fontSize: 11, textTransform: 'uppercase', marginBottom: 4 },
  bigExpenseDesc: { fontSize: 14, fontWeight: '600', marginBottom: 2 },
  bigExpenseEnv: { fontSize: 12 },
  bigExpenseAmount: { fontSize: 16, fontWeight: 'bold' },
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
  analysisTitle: { fontSize: 16, fontWeight: 'bold', marginLeft: 12 },
  analysisContent: { padding: 16 },
  recommendationItem: { flexDirection: 'row', marginBottom: 16 },
  recommendationText: { flex: 1, fontSize: 14, lineHeight: 20, marginLeft: 12 },
  kpiHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 8, // optionnel, ajuste selon ton espacement actuel
  },
});
