import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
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

export default function AddExpenseScreen({ navigation, route }) {
  const theme = useTheme();
  const c = useSettingsStore(state => state.symbol);
  const insets = useSafeAreaInsets();

  const currentMonth = useBudgetStore(state => state.currentMonth);
  const monthlyBudgets = useBudgetStore(state => state.monthlyBudgets);
  const addExpense = useBudgetStore(state => state.addExpense);
  
  const currentBudget = monthlyBudgets[currentMonth];
  const envelopes = currentBudget?.envelopes || [];

  const preselectedEnvelopeId = route.params?.envelopeId;
  const preselectedEnvelope = envelopes.find(e => e.id === preselectedEnvelopeId);

  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [selectedEnvelope, setSelectedEnvelope] = useState(preselectedEnvelope || null);
  const [showEnvelopePicker, setShowEnvelopePicker] = useState(false);
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false); // ✅ État pour le date picker
  const formatCurrency = useCurrencyFormatter();

  const isFormValid = amount && 
    !isNaN(parseFloat(amount)) && 
    parseFloat(amount) !== 0 && 
    selectedEnvelope;

  useEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          onPress={handleSave}
          disabled={!isFormValid}
          style={[
            styles.headerButton,
            { backgroundColor: isFormValid ? theme.primary : theme.textLight }
          ]}
        >
          <Text style={[styles.headerButtonText, { color: theme.textInverse }]}>
            Ajouter
          </Text>
        </TouchableOpacity>
      ),
    });
  }, [amount, description, selectedEnvelope, isFormValid, date]);

  // const handleAmountChange = (text) => {
  //   const cleaned = text.replace(/[^0-9.,]/g, '').replace(',', '.');
  //   setAmount(cleaned);
  // };

  const handleAmountChange = (text) => {
    // Permet d'écrire des chiffres, des points, des virgules et le symbole moins
    let cleaned = text.replace(/[^0-9.,-]/g, '').replace(',', '.');
    
    // Sécurité : S'assure que si un moins est tapé, il se trouve obligatoirement au début
    if (cleaned.includes('-') && cleaned.indexOf('-') !== 0) {
      cleaned = cleaned.replace('-', '');
    }
    
    setAmount(cleaned);
  };

  // ✅ Gestion du changement de date
  const onDateChange = (event, selectedDate) => {
  console.log('🔄 DatePicker event:', event.type);
  console.log('🔄 DatePicker selectedDate:', selectedDate);
  
  // Sur Android, fermer le picker
  if (Platform.OS === 'android') {
    setShowDatePicker(false);
    
    // Uniquement si l'utilisateur a validé (pas annulé)
    if (event.type === 'set' && selectedDate) {
      console.log('✅ Date validée sur Android:', selectedDate);
      setDate(selectedDate);
    }
  } 
  // Sur iOS, mise à jour en temps réel
  else if (selectedDate) {
    console.log('✅ Date mise à jour sur iOS:', selectedDate);
    setDate(selectedDate);
  }
};

  const handleSave = async () => {
    const numAmount = parseFloat(amount);
    
  //   if (!amount || isNaN(numAmount) || numAmount !== 0) {
  //     Alert.alert('Erreur', 'Veuillez saisir un montant valide');
  //     return;
  //   }

  //   if (!selectedEnvelope) {
  //     Alert.alert('Erreur', 'Veuillez sélectionner une enveloppe');
  //     return;
  //   }

  //    // ✅ AJOUTE CE LOG
  // console.log('📅 Date sélectionnée:', date);
  // console.log('📅 Date ISO:', date.toISOString());

  //   // ✅ Passer la date à addExpense
  //   await addExpense(selectedEnvelope.id, numAmount, description.trim(), date.toISOString());
  //   navigation.goBack();
  // };

  if (!amount || isNaN(numAmount) || numAmount === 0) {
      Alert.alert('Erreur', 'Veuillez saisir un montant valide différent de 0');
      return;
    }

    if (!selectedEnvelope) {
      Alert.alert('Erreur', 'Veuillez sélectionner une enveloppe');
      return;
    }

    console.log('📅 Date sélectionnée:', date);
    console.log('📅 Date ISO:', date.toISOString());

    await addExpense(selectedEnvelope.id, numAmount, description.trim(), date.toISOString());
    navigation.goBack();
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <ScrollView 
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="automatic" 
      >
        {/* Montant */}
        <View style={[styles.amountSection, { backgroundColor: theme.backgroundCard }]}>
          <Text style={[styles.amountLabel, { color: theme.textSecondary }]}>
            Montant de la dépense
          </Text>
          <View style={styles.amountInputContainer}>
            <TextInput
              style={[styles.amountInput, { color: theme.text }]}
              placeholder="0"
              placeholderTextColor={theme.textLight}
              value={amount}
              onChangeText={handleAmountChange}
              keyboardType="decimal-pad"
              autoFocus
            />
            <Text style={[styles.currencySymbol, { color: theme.textSecondary }]}>{c}</Text>
          </View>
       {amount && (
  <Text style={[styles.amountPreview, { color: theme.textSecondary }]}>
    {amount === '-' 
      ? `Remboursement : 0 ${c}` 
      : parseFloat(amount) < 0 
        ? `Remboursement : ${formatCurrency(Math.abs(parseFloat(amount)))}` // 👈 Retire le moins ici
        : formatCurrency(amount)
    }
  </Text>
)}
        </View>

        {/* Enveloppe */}
        <View style={[styles.section, { backgroundColor: theme.backgroundCard }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Enveloppe</Text>
          <TouchableOpacity
            style={[styles.envelopeSelector, { backgroundColor: theme.background }]}
            onPress={() => setShowEnvelopePicker(true)}
          >
            {selectedEnvelope ? (
              <View style={styles.selectedEnvelopeContent}>
                <View style={[
                  styles.selectedEnvelopeIcon,
                  { backgroundColor: selectedEnvelope.color + '20' }
                ]}>
                  <Text style={styles.selectedEnvelopeEmoji}>
                    {selectedEnvelope.icon}
                  </Text>
                </View>
                <View style={styles.selectedEnvelopeText}>
                  <Text style={[styles.selectedEnvelopeName, { color: theme.text }]}>
                    {selectedEnvelope.name}
                  </Text>
                  <Text style={[styles.selectedEnvelopeRemaining, { color: theme.textSecondary }]}>
                    Reste: {formatCurrency(selectedEnvelope.remainingAmount)}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={theme.textLight} />
              </View>
            ) : (
              <View style={styles.placeholderContent}>
                <Ionicons name="wallet-outline" size={24} color={theme.textLight} />
                <Text style={[styles.placeholderText, { color: theme.textLight }]}>
                  Sélectionner une enveloppe
                </Text>
                <Ionicons name="chevron-forward" size={20} color={theme.textLight} />
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Description */}
        <View style={[styles.section, { backgroundColor: theme.backgroundCard }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Description</Text>
          <TextInput
            style={[styles.descriptionInput, { 
              backgroundColor: theme.background,
              color: theme.text 
            }]}
            placeholder="Ex: Courses, Restaurant, Essence..."
            placeholderTextColor={theme.textLight}
            value={description}
            onChangeText={setDescription}
            maxLength={100}
            multiline
          />
          <Text style={[styles.charCount, { color: theme.textLight }]}>
            {description.length}/100
          </Text>
        </View>

        {/* ✅ Date - Clickable */}
        <View style={[styles.section, { backgroundColor: theme.backgroundCard }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Date</Text>
          <TouchableOpacity 
            style={[styles.dateContainer, { backgroundColor: theme.background }]}
            onPress={() => setShowDatePicker(true)}
          >
            <Ionicons name="calendar-outline" size={20} color={theme.primary} />
            <Text style={[styles.dateText, { color: theme.text }]}>
              {date.toLocaleDateString('fr-FR', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
              })}
            </Text>
            <Ionicons name="chevron-forward" size={20} color={theme.textLight} />
          </TouchableOpacity>
        </View>

        {/* Avertissement si dépassement */}
        {selectedEnvelope && amount && (
          parseFloat(amount) > selectedEnvelope.remainingAmount
        ) && (
          <View style={[styles.warningBanner, { 
            backgroundColor: theme.errorLight,
            borderLeftColor: theme.error 
          }]}>
            <Ionicons name="warning" size={24} color={theme.error} />
            <Text style={[styles.warningText, { color: theme.error }]}>
              Cette dépense dépasse le budget restant de l'enveloppe
            </Text>
          </View>
        )}

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Footer */}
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
          style={[
            styles.saveButton,
            { backgroundColor: isFormValid ? theme.primary : theme.textLight }
          ]}
          onPress={handleSave}
          disabled={!isFormValid}
        >
          <Ionicons 
            name="checkmark" 
            size={20} 
            color={theme.textInverse} 
            style={styles.saveButtonIcon}
          />
          <Text style={[styles.saveButtonText, { color: theme.textInverse }]}>
            Ajouter
          </Text>
        </TouchableOpacity>
      </View>

      {/* ✅ Date Picker */}
      {showDatePicker && (
        <DateTimePicker
          value={date}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={onDateChange}
          maximumDate={new Date()}
        />
      )}

      {/* ✅ Bouton "Terminé" sur iOS */}
      {showDatePicker && Platform.OS === 'ios' && (
        <View style={[styles.datePickerToolbar, { backgroundColor: theme.backgroundCard }]}>
          <TouchableOpacity onPress={() => setShowDatePicker(false)}>
            <Text style={[styles.datePickerDone, { color: theme.primary }]}>
              Terminé
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Modal de sélection d'enveloppe */}
      <Modal
        visible={showEnvelopePicker}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowEnvelopePicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.backgroundCard }]}>
            <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>
                Choisir une enveloppe
              </Text>
              <TouchableOpacity onPress={() => setShowEnvelopePicker(false)}>
                <Ionicons name="close" size={28} color={theme.text} />
              </TouchableOpacity>
            </View>
            
            <ScrollView>
              {envelopes.map((envelope) => (
                <TouchableOpacity
                  key={envelope.id}
                  style={[styles.envelopeOption, { borderBottomColor: theme.divider }]}
                  onPress={() => {
                    setSelectedEnvelope(envelope);
                    setShowEnvelopePicker(false);
                  }}
                >
                  <View style={[
                    styles.envelopeOptionIcon,
                    { backgroundColor: envelope.color + '20' }
                  ]}>
                    <Text style={styles.envelopeOptionEmoji}>
                      {envelope.icon}
                    </Text>
                  </View>
                  <View style={styles.envelopeOptionText}>
                    <Text style={[styles.envelopeOptionName, { color: theme.text }]}>
                      {envelope.name}
                    </Text>
                    <Text style={[styles.envelopeOptionRemaining, { color: theme.textSecondary }]}>
                      Reste: {formatCurrency(envelope.remainingAmount)}
                    </Text>
                  </View>
                  {selectedEnvelope?.id === envelope.id && (
                    <Ionicons name="checkmark-circle" size={24} color={theme.primary} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginRight: 8,
  },
  headerButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  amountSection: {
    padding: 32,
    alignItems: 'center',
    marginBottom: 16,
  },
  amountLabel: {
    fontSize: 14,
    marginBottom: 16,
  },
  amountInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  amountInput: {
    fontSize: 48,
    fontWeight: 'bold',
    minWidth: 100,
    textAlign: 'right',
  },
  currencySymbol: {
    fontSize: 32,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  amountPreview: {
    fontSize: 16,
    marginTop: 8,
  },
  section: {
    padding: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
  },
  envelopeSelector: {
    borderRadius: 12,
    padding: 16,
  },
  selectedEnvelopeContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  selectedEnvelopeIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  selectedEnvelopeEmoji: {
    fontSize: 24,
  },
  selectedEnvelopeText: {
    flex: 1,
  },
  selectedEnvelopeName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  selectedEnvelopeRemaining: {
    fontSize: 13,
  },
  placeholderContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  placeholderText: {
    flex: 1,
    fontSize: 16,
    marginLeft: 12,
  },
  descriptionInput: {
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: 12,
    textAlign: 'right',
    marginTop: 8,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 8,
  },
  dateText: {
    fontSize: 16,
    marginLeft: 12,
    textTransform: 'capitalize',
    flex: 1,
  },
  // ✅ Styles pour le date picker iOS
  datePickerToolbar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: '#ddd',
  },
  datePickerDone: {
    fontSize: 16,
    fontWeight: '600',
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 8,
    borderLeftWidth: 4,
  },
  warningText: {
    flex: 1,
    fontSize: 13,
    marginLeft: 12,
    fontWeight: '500',
  },
  bottomSpacer: {
    height: 20,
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
    flex: 2,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  saveButtonIcon: {
    marginRight: 8,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  envelopeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  envelopeOptionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  envelopeOptionEmoji: {
    fontSize: 24,
  },
  envelopeOptionText: {
    flex: 1,
  },
  envelopeOptionName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  envelopeOptionRemaining: {
    fontSize: 13,
  },
});