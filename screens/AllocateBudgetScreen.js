import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../contexts/ThemeContext';
import { useBudgetStore } from '../store/budgetStore';
import { useSettingsStore } from '../store/settingsStore';
import { useCurrencyFormatter } from '../utils/currency';

export default function AllocateBudgetScreen({ navigation }) {
  const theme = useTheme();
  const c = useSettingsStore(state => state.symbol);
  
  const currentMonth = useBudgetStore(state => state.currentMonth);
  const monthlyBudgets = useBudgetStore(state => state.monthlyBudgets);
  const updateEnvelopesAllocation = useBudgetStore(state => state.updateEnvelopesAllocation);
  const premium = useBudgetStore(state => state.isPremium); // ✅ AJOUT : Statut premium
  
  const currentBudget = monthlyBudgets[currentMonth];
  const envelopes = currentBudget?.envelopes || [];

  // ✅ Restriction Premium : Seules les 3 premières enveloppes sont modifiables si non-premium
  const envelopesToRender = premium ? envelopes : envelopes.slice(0, 3);

  const formatCurrency = useCurrencyFormatter();
  const [allocations, setAllocations] = useState({});
  const insets = useSafeAreaInsets();

  useEffect(() => {
    // Initialiser avec les allocations actuelles
    const initial = {};
    envelopes.forEach(env => {
      initial[env.id] = {
        amount: env.allocatedAmount === 0 ? '' : env.allocatedAmount.toString(),
        mode: 'set',
      };
    });
    setAllocations(initial);
  }, [envelopes]);

  const handleAllocationChange = (envelopeId, value) => {
    if (value === '') {
      setAllocations(prev => ({
        ...prev,
        [envelopeId]: { ...prev[envelopeId], amount: '' }
      }));
      return;
    }

    const cleaned = value.replace(/[^0-9.,]/g, '').replace(',', '.');
    
    setAllocations(prev => ({
      ...prev,
      [envelopeId]: { ...prev[envelopeId], amount: cleaned }
    }));
  };

  const handleModeChange = (envelopeId, mode) => {
    setAllocations(prev => ({
      ...prev,
      [envelopeId]: { 
        amount: mode === 'add' ? '' : prev[envelopeId]?.amount, 
        mode: mode 
      }
    }));
  };

  const getTotalAllocated = () => {
    return Object.values(allocations).reduce((sum, item) => {
      if (!item || !item.amount) return sum;
      const num = parseFloat(item.amount);
      return sum + (isNaN(num) ? 0 : num);
    }, 0);
  };

  const handleSave = async () => {
    const result = await updateEnvelopesAllocation(allocations);
    if (result?.success) {
      navigation.goBack();
    } else {
      Alert.alert("Erreur", "Une erreur est survenue lors de la sauvegarde.");
    }
  };

  const handleQuickFill = () => {
    Alert.alert(
      'Répartition automatique',
      'Comment voulez-vous répartir votre budget ?',
      [
        {
          text: 'Équitable',
          onPress: () => quickFillEqually(),
        },
        {
          text: 'Proportionnelle',
          onPress: () => quickFillProportional(),
        },
        {
          text: 'Annuler',
          style: 'cancel',
        },
      ]
    );
  };

  const quickFillEqually = () => {
    const total = getTotalAllocated();
    // ✅ Utilisation de envelopesToRender pour ne pas distribuer l'argent sur les enveloppes cachées
    const perEnvelope = (total / envelopesToRender.length).toFixed(2);
    
    const newAllocations = { ...allocations };
    envelopesToRender.forEach(env => {
      newAllocations[env.id] = {
        amount: perEnvelope,
        mode: 'set'
      };
    });
    setAllocations(newAllocations);
  };

  const quickFillProportional = () => {
    // ✅ Utilisation de envelopesToRender ici aussi
    const currentTotal = envelopesToRender.reduce((sum, env) => sum + env.allocatedAmount, 0);
    if (currentTotal === 0) {
      quickFillEqually();
      return;
    }

    const newTotal = getTotalAllocated();
    const newAllocations = { ...allocations };
    
    envelopesToRender.forEach(env => {
      const proportion = env.allocatedAmount / currentTotal;
      newAllocations[env.id] = {
        amount: (newTotal * proportion).toFixed(2),
        mode: 'set'
      };
    });
    setAllocations(newAllocations);
  };

  const totalAllocated = getTotalAllocated();

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Résumé */}
        <View style={[styles.summaryCard, { backgroundColor: theme.backgroundHeader }]}>
          <Text style={[styles.summaryLabel, { color: theme.primaryLight }]}>
            Budget total
          </Text>
          <Text style={[styles.summaryAmount, { color: theme.textInverse }]}>
            {formatCurrency(totalAllocated)}
          </Text>
          
        </View>

        {/* Liste des enveloppes */}
        <View style={styles.envelopesSection}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Définir par enveloppe
          </Text>
          
          {/* ✅ MODIFICATION PREMIUM : Remplacement de envelopes.map par envelopesToRender.map */}
          {envelopesToRender.map((envelope) => {
            const currentAmount = allocations[envelope.id]?.amount || '';
            const currentMode = allocations[envelope.id]?.mode || 'set';

            const numAllocation = currentAmount === '' ? 0 : parseFloat(currentAmount) || 0;
            
            const percentage = totalAllocated > 0 
              ? (numAllocation / totalAllocated) * 100 
              : 0;

            return (
              <View 
                key={envelope.id} 
                style={[styles.envelopeCard, { backgroundColor: theme.backgroundCard }]}
              >
                <View style={styles.envelopeHeader}>
                  <View style={[
                    styles.envelopeIcon,
                    { backgroundColor: envelope.color + '20' }
                  ]}>
                    <Text style={styles.envelopeEmoji}>{envelope.icon}</Text>
                  </View>
                  
                  <View style={styles.envelopeInfo}>
                    <Text style={[styles.envelopeName, { color: theme.text }]}>
                      {envelope.name}
                    </Text>
                    <Text style={[styles.envelopeCurrentBudget, { color: theme.textSecondary }]}>
                      Actuel : {envelope.allocatedAmount || 0}€ • {percentage.toFixed(0)}% du budget
                    </Text>
                  </View>
                </View>

                {/* Sélecteur de mode */}
                <View style={styles.modeSelector}>
                  <TouchableOpacity
                    style={[
                      styles.modeButton,
                      currentMode === 'set' && { backgroundColor: envelope.color, borderColor: envelope.color }
                    ]}
                    onPress={() => handleModeChange(envelope.id, 'set')}
                  >
                    <Text style={[styles.modeText, currentMode === 'set' && styles.modeTextActive]}>
                      Remplacer
                    </Text>
                    <Text style={[styles.modeHint, currentMode === 'set' ? styles.modeHintActive : { color: theme.textLight }]}>
                      Remplace le budget existant
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.modeButton,
                      currentMode === 'add' && { backgroundColor: envelope.color, borderColor: envelope.color }
                    ]}
                    onPress={() => handleModeChange(envelope.id, 'add')}
                  >
                    <Text style={[styles.modeText, currentMode === 'add' && styles.modeTextActive]}>
                      + Ajouter au budget
                    </Text>
                    <Text style={[styles.modeHint, currentMode === 'add' ? styles.modeHintActive : { color: theme.textLight }]}>
                      S'ajoute au budget existant
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Saisie du montant */}
                <View style={[styles.inputContainer, { backgroundColor: theme.background }]}>
                  <TextInput
                    style={[styles.amountInput, { color: theme.text }]}
                    placeholder={currentMode === 'add' ? "+ 0" : "Nouveau montant"}
                    placeholderTextColor={theme.textLight}
                    value={currentMode === 'add' && currentAmount !== '' ? `+${currentAmount}` : currentAmount}
                    onChangeText={(value) => {
                      const cleanValue = value.replace(/\+/g, '');
                      handleAllocationChange(envelope.id, cleanValue);
                    }}
                    keyboardType="decimal-pad"
                  />
                  <Text style={[styles.euroSymbol, { color: theme.textSecondary }]}>{c}</Text>
                </View>

                {/* Barre de progression */}
                <View style={[styles.progressBar, { backgroundColor: theme.divider }]}>
                  <View style={[
                    styles.progressFill,
                    { 
                      width: `${Math.min(percentage, 100)}%`,
                      backgroundColor: envelope.color 
                    }
                  ]} />
                </View>
              </View>
            );
          })}
        </View>

        {/* Conseils */}
        <View style={[styles.tipsCard, { backgroundColor: theme.warningLight }]}>
          <Ionicons name="bulb-outline" size={24} color={theme.warning} />
          <View style={styles.tipsText}>
            <Text style={[styles.tipsTitle, { color: theme.warning }]}>Conseil</Text>
            <Text style={[styles.tipsDescription, { color: theme.warning }]}>
              Utilisez la méthode 50/30/20 : 50% besoins essentiels, 
              30% loisirs, 20% épargne
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Action Buttons */}
      <View style={[styles.footer, { 
        backgroundColor: theme.backgroundCard,
        borderTopColor: theme.border,
        paddingBottom: Math.max(insets.bottom, 54) + 16
      }]}>
        <TouchableOpacity
          style={[styles.cancelButton, { backgroundColor: theme.background }]}
          onPress={() => navigation.goBack()}
        >
          <Text style={[styles.cancelButtonText, { color: theme.text }]}>
            Annuler
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.saveButton, { backgroundColor: theme.primary }]}
          onPress={handleSave}
        >
          <Text style={[styles.saveButtonText, { color: theme.textInverse }]}>
            Enregistrer
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  summaryCard: {
    padding: 24,
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 14,
    marginBottom: 8,
  },
  summaryAmount: {
    fontSize: 36,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  quickFillButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  quickFillText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '600',
  },
  envelopesSection: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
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
  envelopeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  envelopeIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  envelopeEmoji: {
    fontSize: 24,
  },
  envelopeInfo: {
    flex: 1,
  },
  envelopeName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 8,
  },
  amountInput: {
    flex: 1,
    fontSize: 24,
    fontWeight: 'bold',
  },
  euroSymbol: {
    fontSize: 20,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  tipsCard: {
    margin: 16,
    marginTop: 0,
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
  },
  tipsText: {
    flex: 1,
    marginLeft: 12,
  },
  tipsTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  tipsDescription: {
    fontSize: 12,
    lineHeight: 18,
  },
  footer: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    flex: 1,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  envelopeCurrentBudget: {
    fontSize: 13,
    marginTop: 2,
  },
  modeSelector: {
    flexDirection: 'row',
    marginBottom: 10,
    gap: 8,
  },
  modeButton: {
    flex: 1,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
  },
  modeTextActive: {
    color: '#FFFFFF',
  },
  modeHint: {
    fontSize: 10,
    marginTop: 2,
  },
  modeHintActive: {
    color: 'rgba(255,255,255,0.75)',
  },
});