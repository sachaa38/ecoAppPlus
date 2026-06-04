import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Dimensions,
  Keyboard,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../contexts/ThemeContext';
import { useBudgetStore } from '../store/budgetStore';
import { useCurrencyFormatter } from '../utils/currency';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function BudgetAllocationScreen({ navigation, route }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const formatCurrency = useCurrencyFormatter();
  
  // Enveloppe initiale ciblée
  const { focusEnvelopeId } = route.params;

  // Accès au store Zustand
  const currentMonth = useBudgetStore(state => state.currentMonth);
  const monthlyBudgets = useBudgetStore(state => state.monthlyBudgets);
  const updateEnvelopesAllocation = useBudgetStore(state => state.updateEnvelopesAllocation);
  const premium = useBudgetStore(state => state.isPremium);

  const currentBudget = monthlyBudgets[currentMonth];
  const envelopes = currentBudget?.envelopes || [];

  const envelopesToRender = premium ? envelopes : envelopes.slice(0, 3);

  // Indexation de l'enveloppe
  const initialIndex = envelopes.findIndex(e => e.id === focusEnvelopeId);
  const [activeIndex, setActiveIndex] = useState(initialIndex !== -1 ? initialIndex : 0);
  const currentEnvelope = envelopes[activeIndex];

  // Modes : 'set' (Nouveau budget) ou 'add' (Ajouter)
  const [mode, setMode] = useState('set'); 
  const [amount, setAmount] = useState('');
  
  const inputRef = useRef(null);
  const swipeRef = useRef(null);

  // Initialisation du scroll horizontal
  useEffect(() => {
    if (initialIndex !== -1 && swipeRef.current) {
      setTimeout(() => {
        swipeRef.current?.scrollTo({ x: initialIndex * SCREEN_WIDTH, animated: false });
      }, 50);
    }
    focusInput();
  }, []);

  // Reset la saisie au changement d'enveloppe
  useEffect(() => {
    setAmount('');
    focusInput();
  }, [activeIndex]);

  const focusInput = () => {
    setTimeout(() => {
      inputRef.current?.focus();
    }, 100);
  };

  if (!currentEnvelope) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background, justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: theme.textSecondary }}>Aucune enveloppe disponible</Text>
      </View>
    );
  }

  // Détection de l'enveloppe après Swipe
  const handleMomentumScrollEnd = (event) => {
    const contentOffsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(contentOffsetX / SCREEN_WIDTH);
    if (index !== activeIndex && index >= 0 && index < envelopes.length) {
      setActiveIndex(index);
    }
  };

  const handleInputChange = (text) => {
    // Permet la saisie dynamique des chiffres avec points ou virgules
    let cleanedText = text.replace(/[^0-9.,]/g, '').replace(',', '.');
    setAmount(cleanedText);
  };

// 1. Pense à ajouter ceci avec tes autres useState en haut de ton composant :
// const [isSaving, setIsSaving] = useState(false);

const handleSave = async () => {
  // 1. On nettoie la chaîne de caractères (gestion des points/virgules)
  const cleanedAmount = String(amount).replace(/[^0-9.,]/g, '').replace(',', '.');

  if (typeof updateEnvelopesAllocation === 'function') {
    try {
      Keyboard.dismiss();

      // 2. On construit EXACTEMENT la même structure d'objet que ton autre écran
      const allocationsPayload = {
        [currentEnvelope.id]: {
          amount: cleanedAmount, // On envoie la chaîne de caractères nettoyée
          mode: mode,            // 'set' ou 'add'
        }
      };

      console.log("=== ENVOI DU PAYLOAD COMPATIBLE ===");
      console.log(allocationsPayload);

      // 3. Appel de la fonction du store qui fonctionne
      const result = await updateEnvelopesAllocation(allocationsPayload);

      if (result?.success || result === undefined) {
        console.log("✅ Budget mis à jour avec succès !");
        navigation.goBack();
      } else {
        Alert.alert("Erreur", "Une erreur est survenue lors de la sauvegarde.");
      }
    } catch (error) {
      console.error("❌ Erreur lors de la sauvegarde :", error);
      Alert.alert("Erreur", "Impossible de sauvegarder le budget.");
    }
  } else {
    Alert.alert("Erreur", "La fonction de sauvegarde n'est pas connectée au store.");
  }
};

return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        
        {/* MODIFICATION : On transforme la View en ScrollView pour les petits écrans */}
        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          
          {/* CARDS HORIZONTALES SWIPABLES */}
          <View style={styles.swipeContainer}>
            <ScrollView
              ref={swipeRef}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={handleMomentumScrollEnd}
              snapToInterval={SCREEN_WIDTH}
              decelerationRate="fast"
            >
              {envelopesToRender.map((env) => (
                <View key={env.id} style={styles.swipePage}>
                  <View style={[styles.envelopeHeaderCard, { backgroundColor: theme.backgroundCard }]}>
                    <View style={[styles.iconBadge, { backgroundColor: env.color + '20' }]}>
                      <Text style={styles.envelopeEmoji}>{env.icon}</Text>
                    </View>
                    <Text style={[styles.envelopeName, { color: theme.text }]}>
                      {env.name}
                    </Text>
                    <Text style={[styles.spentHint, { color: theme.textSecondary }]}>
                      Budget actuel : {formatCurrency(env.allocatedAmount)}
                    </Text>
                    <Text style={[styles.spentHint, { color: theme.textLight, marginTop: 4 }]}>
                      Dépensé ce mois : {formatCurrency(env.spentAmount)}
                    </Text>
                  </View>
                </View>
              ))}
            </ScrollView>

            {/* Indicateurs de pages (Dots) */}
            <View style={[styles.paginationDots, { backgroundColor: theme.backgroundCard + '80' }]}> 
              {envelopesToRender.map((_, i) => (
                <View 
                  key={i} 
                  style={[
                    styles.dot, 
                    { 
                      backgroundColor: i === activeIndex ? currentEnvelope.color : theme.textLight, 
                      width: i === activeIndex ? 16 : 6 
                    }
                  ]} 
                />
              ))}
            </View>
          </View>

          {/* SÉLECTEUR DE MODE : NOUVEAU BUDGET / AJOUTER */}
          <View style={[styles.modeSelector, { backgroundColor: theme.backgroundCard, borderColor: theme.divider }]}>
            <TouchableOpacity
              style={[
                styles.modeTab,
                mode === 'set' && { backgroundColor: currentEnvelope.color }
              ]}
              onPress={() => setMode('set')}
            >
              <Text style={[
                styles.modeTabText,
                { color: mode === 'set' ? theme.textInverse : theme.textSecondary }
              ]}>
                Nouveau budget
              </Text>
              <Text style={[
                styles.modeTabHint,
                { color: mode === 'set' ? theme.textInverse + 'CC' : theme.textLight }
              ]}>
                Remplace le budget existant
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.modeTab,
                mode === 'add' && { backgroundColor: currentEnvelope.color }
              ]}
              onPress={() => setMode('add')}
            >
              <Text style={[
                styles.modeTabText,
                { color: mode === 'add' ? theme.textInverse : theme.textSecondary }
              ]}>
                Ajouter au budget
              </Text>
              <Text style={[
                styles.modeTabHint,
                { color: mode === 'add' ? theme.textInverse + 'CC' : theme.textLight }
              ]}>
                S'ajoute au budget existant
              </Text>
            </TouchableOpacity>
          </View>

          {/* ZONE DE SAISIE DU MONTANT */}
          <View style={styles.inputContainer}>
            <View style={[styles.inputWrapper, { borderBottomColor: currentEnvelope.color }]}>
              
              {mode === 'add' && (
                <Text style={[styles.prefixPlus, { color: amount ? currentEnvelope.color : theme.textLight }]}>
                  + 
                </Text>
              )}

              <TextInput
                ref={inputRef}
                style={[styles.hugeInput, { color: theme.text }]}
                placeholder="0"
                placeholderTextColor={theme.textLight}
                keyboardType="decimal-pad"
                value={amount}
                onChangeText={handleInputChange}
                selectTextOnFocus={false}
                clearTextOnFocus={true}
              />
              <Text style={[styles.hugeCurrency, { color: theme.textSecondary }]}>€</Text>
            </View>
          </View>

        </ScrollView>

        {/* BARRE D'ACTION FIXE ET SÉCURISÉE EN BAS */}
        <View style={[styles.footerActions, { backgroundColor: theme.backgroundCard, borderTopColor: theme.divider, paddingBottom: Math.max(insets.bottom, 16) }]}>
          <TouchableOpacity
            style={[styles.cancelButton, { borderColor: theme.divider }]}
            onPress={() => {
              Keyboard.dismiss();
              navigation.goBack();
            }}
          >
            <Text style={[styles.cancelButtonText, { color: theme.textSecondary }]}>Annuler</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.saveButton, { backgroundColor: theme.primary }]}
            onPress={handleSave}
            activeOpacity={0.85}
          >
            <Ionicons name="checkmark-circle-outline" size={22} color={theme.textInverse} />
            <Text style={[styles.saveButtonText, { color: theme.textInverse }]}>Valider</Text>
          </TouchableOpacity>
        </View>
        
      </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between', // Force le footer à rester solidement ancré en bas
  },
  scrollView: {
    flex: 1,
  },
  // À AJOUTER :
  scrollContent: {
    paddingTop: Platform.OS === 'ios' ? 16 : 30,
    paddingBottom: 20,
  },
  content: {
    flex: 1,
    paddingTop: Platform.OS === 'ios' ? 16 : 30,
    justifyContent: 'flex-start',
  },
  swipeContainer: {
    height: 190,
    marginBottom: 16,
  },
  swipePage: {
    width: SCREEN_WIDTH,
    alignItems: 'center',
    paddingHorizontal: 24,
   
  },
  envelopeHeaderCard: {
    width: '100%',
    alignItems: 'center',
    padding: 16,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  iconBadge: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  envelopeEmoji: {
    fontSize: 26,
  },
  envelopeName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  spentHint: {
    fontSize: 13,
  },
paginationDots: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  
  // 🌟 LES LIGNES CORRECTRICES ICI :
  alignSelf: 'center',       // Indispensable : bloque la largeur au strict minimum du contenu
  
  // Design de la capsule
  backgroundColor: 'rgba(0, 0, 0, 0.05)', // Fond gris très clair (s'adapte bien partout)
  paddingHorizontal: 12,     // Espace à gauche et à droite à l'intérieur de la capsule
  paddingVertical: 6,        // Espace en haut et en bas à l'intérieur
  borderRadius: 16,          // Arrondit parfaitement les bords en forme de pilule
  
  marginVertical: 12,        // Espace au-dessus et en-dessous de la capsule
  gap: 6, 
  marginTop: 0                   // Espace uniforme entre chaque point
},
dot: {
  height: 6,
  borderRadius: 3,
  // Supprime le marginHorizontal ici si tu as mis "gap: 6" dans paginationDots
},
  modeSelector: {
    flexDirection: 'row',
    marginHorizontal: 24,
    padding: 4,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 24,
  },
  modeTab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeTabText: {
    fontSize: 14,
    fontWeight: '600',
  },
  modeTabHint: {
    fontSize: 11,
    marginTop: 2,
  },
  inputContainer: {
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 3,
    paddingHorizontal: 12,
    minWidth: 160,
    justifyContent: 'center',
  },
  prefixPlus: {
    fontSize: 36,
    fontWeight: 'bold',
    marginRight: 4,
  },
  hugeInput: {
    fontSize: 44,
    fontWeight: 'bold',
    textAlign: 'center',
    paddingVertical: 4,
    minWidth: 60,
  },
  hugeCurrency: {
    fontSize: 32,
    fontWeight: '600',
    marginLeft: 8,
  },
  footerActions: {
    flexDirection: 'row',
    padding: 16,
    paddingBottom: 16,
    borderTopWidth: 1,
    gap: 12,
    alignItems: 'center',
  },
  cancelButton: {
    flex: 1,
    height: 50,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    flex: 2,
    height: 50,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});