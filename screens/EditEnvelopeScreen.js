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
import { useTheme } from '../contexts/ThemeContext';
import { useBudgetStore } from '../store/budgetStore';
import { useSettingsStore } from '../store/settingsStore';

const EMOJI_OPTIONS = [
  '🍎', '🚗', '🏠', '🎮', '💊', '👕', '💰', '📚',
  '✈️', '🎬', '🍕', '☕', '🎵', '🏋️', '🐕', '🎨',
  '💻', '📱', '🎁', '🌴', '⚽', '🎯', '🔧', '🌟',
];

const COLOR_OPTIONS = [
  '#4CAF50', '#2196F3', '#FF9800', '#9C27B0', '#F44336',
  '#E91E63', '#FFD700', '#00BCD4', '#795548', '#607D8B',
  '#8BC34A', '#3F51B5', '#FF5722', '#009688', '#CDDC39',
];

export default function EditEnvelopeScreen({ navigation, route }) {
  const theme = useTheme();
  const envelopeId = route.params?.envelopeId;
  const c = useSettingsStore(state => state.symbol);
  
  const monthlyBudgets = useBudgetStore(state => state.monthlyBudgets);
  const currentMonth = useBudgetStore(state => state.currentMonth);
  const deleteEnvelope = useBudgetStore(state => state.deleteEnvelope);
  
  const currentBudget = monthlyBudgets[currentMonth];
  const envelope = currentBudget?.envelopes.find(e => e.id === envelopeId);

  const [name, setName] = useState('');
  const [selectedEmoji, setSelectedEmoji] = useState('💼');
  const [selectedColor, setSelectedColor] = useState('#6200EE');

  useEffect(() => {
    if (envelope) {
      setName(envelope.name);
      setSelectedEmoji(envelope.icon);
      setSelectedColor(envelope.color);
    }
  }, [envelope]);

  const handleSave = async () => {
  if (!name.trim()) {
    Alert.alert('Erreur', 'Veuillez saisir un nom pour l\'enveloppe');
    return;
  }

  const updateEnvelope = useBudgetStore.getState().updateEnvelope;
  await updateEnvelope(envelopeId, name.trim(), selectedEmoji, selectedColor);
  
  Alert.alert('Succès', 'Enveloppe modifiée');
  navigation.goBack();
};
  const handleDelete = () => {
    if (envelope?.isDefault) {
      Alert.alert('Impossible', 'Les enveloppes par défaut ne peuvent pas être supprimées.');
      return;
    }

    Alert.alert(
      'Supprimer l\'enveloppe',
      `Êtes-vous sûr de vouloir supprimer "${envelope?.name}" ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            await deleteEnvelope(envelopeId);
            navigation.goBack();
          },
        },
      ]
    );
  };

  if (!envelope) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <Text style={[styles.errorText, { color: theme.text }]}>
          Enveloppe introuvable
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Aperçu */}
        <View style={[styles.previewSection, { backgroundColor: theme.backgroundCard }]}>
          <Text style={[styles.previewLabel, { color: theme.textSecondary }]}>
            Aperçu
          </Text>
          <View style={[styles.previewCard, { backgroundColor: theme.background }]}>
            <View style={[
              styles.previewIcon,
              { backgroundColor: selectedColor + '20' }
            ]}>
              <Text style={styles.previewEmoji}>{selectedEmoji}</Text>
            </View>
            <View style={styles.previewText}>
              <Text style={[styles.previewName, { color: theme.text }]}>
                {name || 'Nom de l\'enveloppe'}
              </Text>
              <Text style={[styles.previewSubtext, { color: theme.textSecondary }]}>
                {envelope.spentAmount.toFixed(2)} {c} / {envelope.allocatedAmount.toFixed(2)} {c}
              </Text>
            </View>
          </View>
        </View>

        {/* Nom */}
        <View style={[styles.section, { backgroundColor: theme.backgroundCard }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Nom de l'enveloppe
          </Text>
          <TextInput
            style={[styles.input, { 
              backgroundColor: theme.background,
              color: theme.text 
            }]}
            placeholder="Ex: Cadeaux, Vacances, Animaux..."
            placeholderTextColor={theme.textLight}
            value={name}
            onChangeText={setName}
            maxLength={30}
          />
          <Text style={[styles.charCount, { color: theme.textLight }]}>
            {name.length}/30
          </Text>
        </View>

        {/* Icône */}
        <View style={[styles.section, { backgroundColor: theme.backgroundCard }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Choisir une icône
          </Text>
          <View style={styles.emojiGrid}>
            {EMOJI_OPTIONS.map((emoji) => (
              <TouchableOpacity
                key={emoji}
                style={[
                  styles.emojiButton,
                  { backgroundColor: theme.background },
                  selectedEmoji === emoji && [
                    styles.emojiButtonSelected,
                    { 
                      backgroundColor: theme.primaryLight + '30',
                      borderColor: theme.primary 
                    }
                  ]
                ]}
                onPress={() => setSelectedEmoji(emoji)}
              >
                <Text style={styles.emoji}>{emoji}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Couleur */}
        <View style={[styles.section, { backgroundColor: theme.backgroundCard }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Choisir une couleur
          </Text>
          <View style={styles.colorGrid}>
            {COLOR_OPTIONS.map((color) => (
              <TouchableOpacity
                key={color}
                style={[
                  styles.colorButton,
                  { backgroundColor: color },
                  selectedColor === color && styles.colorButtonSelected
                ]}
                onPress={() => setSelectedColor(color)}
              >
                {selectedColor === color && (
                  <Ionicons name="checkmark" size={24} color="#FFF" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Bouton de suppression */}
        {!envelope.isDefault && (
          <View style={styles.dangerZone}>
            <TouchableOpacity
              style={[styles.deleteButton, { 
                backgroundColor: theme.errorLight,
                borderColor: theme.error 
              }]}
              onPress={handleDelete}
            >
              <Ionicons name="trash-outline" size={20} color={theme.error} />
              <Text style={[styles.deleteButtonText, { color: theme.error }]}>
                Supprimer cette enveloppe
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Boutons d'action */}
      <View style={[styles.footer, { 
        backgroundColor: theme.backgroundCard,
        borderTopColor: theme.border 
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
            { backgroundColor: theme.primary },
            !name.trim() && { backgroundColor: theme.textLight }
          ]}
          onPress={handleSave}
          disabled={!name.trim()}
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
  errorText: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 100,
  },
  previewSection: {
    padding: 20,
    marginBottom: 16,
  },
  previewLabel: {
    fontSize: 12,
    marginBottom: 12,
    textTransform: 'uppercase',
    fontWeight: '600',
  },
  previewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
  },
  previewIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  previewEmoji: {
    fontSize: 30,
  },
  previewText: {
    flex: 1,
  },
  previewName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  previewSubtext: {
    fontSize: 13,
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
  input: {
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
  },
  charCount: {
    fontSize: 12,
    textAlign: 'right',
    marginTop: 8,
  },
  emojiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  emojiButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  emojiButtonSelected: {
    borderWidth: 2,
  },
  emoji: {
    fontSize: 28,
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  colorButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'transparent',
  },
  colorButtonSelected: {
    borderColor: '#FFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  dangerZone: {
    padding: 16,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
  },
  deleteButtonText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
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
});