import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useBudgetStore } from '../store/budgetStore';
import { useSettingsStore } from '../store/settingsStore';

const EMOJI_OPTIONS = [
  '🍎', '🚗', '🏠', '🎮', '💊', '👕', '💰', '📚',
  '✈️', '🎬', '🍕', '☕', '🎵', '🏋️', '🐕', '🎨',
  '💻', '📱', '🎁', '🌴', '⚽', '🎯', '🔧', '🌟',
  // ─── COIFFEUR, BEAUTÉ & SHOPPING ───
  '💇', '💈', '💅', '💄', '🧼', '🧴', '🧖', '💆',
  '🛍️', '👠', '👟', '👜', '💎', '👗', '👙', '💍',
  // ─── ALIMENTATION, LIVRAISON & SORTIES ───
  '🛒', '🥐', '🥖', '🥩', '🧀', '🍓', '🍣', '🍔',
  '🍿', '🍦', '🍫', '🍷', '🍻', '🍹', '☕', '🍽️',
  '🎟️', '🎳', '🎢', '🎰', '🚬', '💨', '🥡',
  // ─── MAISON, FIXE, FACTURES & TRAVAUX ───
  '⚡', '💧', '🔥', '🛜', '📺', '🛋️', '🧰', '🧹',
  '📦', '🧾', '🛡️', '🔨', '🔑', '🪴', '🌻', '🪵',
  '🛏️', '🏡', '🏢', '🏛️', '📆',
  // ─── TRANSPORTS & VOYAGES ───
  '⛽', '🚌', '🚇', '🚲', '🛴', '🏍️', '🛞', '🅿️',
  '🛠️', '🎫', '🏨', '🧳', '🗺️', '⛺', '🚠',
  // ─── LOISIRS, TECH & SPORT ───
  '📸', '🎧', '🎮', '👾', '🎲', '🧩', '🎸', '🎹',
  '🎤', '🧗', '🚴', '🏊', '🥋', '🎿', '🏌️', '🎟️',
  // ─── SANTE & BIEN-ÊTRE ───
  '🏥', '🦷', '👓', '🕶️', '🩹', '🩺', '🧪', '🧘',
  // ─── ENFANTS & ANIMAUX ───
  '🍼', '🧸', '👶', '🧒', '🎒', '🛝', '🐱', '🐴',
  '🐹', '🦜', '🐠', '🐾', '🦴',
  // ─── FINANCES, PRO & EVENEMENTS ───
  '💼', '🏦', '📈', '🤝', '💸', '💳', '📊', '🎂',
  '💐', '✉️', '🧧', '⛪', '🎓',
];

const COLOR_OPTIONS = [
  '#4CAF50', '#2196F3', '#FF9800', '#9C27B0', '#F44336',
  '#E91E63', '#FFD700', '#00BCD4', '#795548', '#607D8B',
  '#8BC34A', '#3F51B5', '#FF5722', '#009688', '#CDDC39',
  // ─── NOUVELLES TEINTES VIVES & POP ───
  '#1DE9B6', '#76FF03', '#FFEA00', '#FF1744', '#F50057',
  '#D500F9', '#651FFF',
  // ─── NOUVELLES TEINTES PASTEL / COCON ───
  '#A8DADC', '#F4A261', '#E9C46A', '#E76F51', '#FFB7B2',
  '#FFDAC1', '#E2F0CB', '#B5EAD7', '#C7CEEA', '#FFC6FF',
  // ─── NOUVELLES TEINTES ÉLÉGANTES / FONCÉES ───
  '#1A252C', '#2C3E50', '#273C2C', '#4A154B', '#5C3826',
  '#4E342E', '#37474F', '#2E1A47', '#114B51', '#880E4F',
];

export default function AddEnvelopeScreen({ navigation }) {
  const theme = useTheme();
  const addCustomEnvelope = useBudgetStore(state => state.addCustomEnvelope);
  const c = useSettingsStore(state => state.symbol);
  
  const [name, setName] = useState('');
  const [selectedEmoji, setSelectedEmoji] = useState('💼');
  const [selectedColor, setSelectedColor] = useState('#6200EE');

  // ✅ Formulaire valide uniquement si le nom est rempli
  const isFormValid = name.trim().length > 0;

  // ✅ Bouton "Créer" dans le header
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
            Créer
          </Text>
        </TouchableOpacity>
      ),
    });
  }, [name, isFormValid]);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Oups !', "Veuillez saisir un nom pour l'enveloppe.");
      return;
    }

    try {
      const result = await addCustomEnvelope(name.trim(), selectedEmoji, selectedColor);

      if (result.success) {
        navigation.goBack();
      } else {
        Alert.alert('Erreur', result.message || "Impossible de créer l'enveloppe.");
      }
    } catch (error) {
      Alert.alert('Erreur technique', "Une erreur inattendue est survenue.");
      console.error(error);
    }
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
      >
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
                0,00 {c} / 0,00 {c}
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
            autoFocus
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
          <ScrollView
            horizontal={true}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.scrollGridContainer}
          >
            {EMOJI_OPTIONS.map((emoji, index) => (
              <TouchableOpacity
                key={`emoji-${index}`}
                style={[
                  styles.emojiButton,
                  { backgroundColor: theme.background },
                  selectedEmoji === emoji && [
                    styles.emojiButtonSelected,
                    {
                      backgroundColor: theme.primaryLight + '30',
                      borderColor: theme.primary,
                    }
                  ]
                ]}
                onPress={() => setSelectedEmoji(emoji)}
              >
                <Text style={styles.emoji}>{emoji}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Couleur */}
        <View style={[styles.section, { backgroundColor: theme.backgroundCard }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Choisir une couleur
          </Text>
          <ScrollView
            horizontal={true}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.scrollGridContainer}
          >
            {COLOR_OPTIONS.map((color, index) => (
              <TouchableOpacity
                key={`color-${index}`}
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
          </ScrollView>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Footer fixe */}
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
            Créer
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  // ✅ Bouton header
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
  scrollGridContainer: {
    flexDirection: 'column',
    flexWrap: 'wrap',
    height: 124,
    gap: 12,
    paddingRight: 20,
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
    flex: 1,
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
});