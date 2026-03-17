import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useSettingsStore } from '../store/settingsStore';

const DAYS = [
  { value: 1, label: '1er' },
  { value: 5, label: '5' },
  { value: 10, label: '10' },
  { value: 15, label: '15' },
  { value: 20, label: '20' },
  { value: 25, label: '25' },
  { value: 28, label: '28' },
];

export default function MonthStartScreen({ navigation }) {
  const theme = useTheme();
  
  const monthStartDay = useSettingsStore(state => state.monthStartDay);
  const updateSetting = useSettingsStore(state => state.updateSetting);

  const [selectedDay, setSelectedDay] = useState(monthStartDay || 1);

  const handleSave = async () => {
    await updateSetting('monthStartDay', selectedDay);
    Alert.alert(
      'Succès',
      `Votre mois budgétaire commencera désormais le ${selectedDay}${selectedDay === 1 ? 'er' : ''} de chaque mois.`
    );
    navigation.goBack();
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Info */}
        <View style={[styles.infoCard, { backgroundColor: theme.backgroundCard }]}>
          <Ionicons name="information-circle" size={32} color={theme.info} />
          <View style={styles.infoContent}>
            <Text style={[styles.infoTitle, { color: theme.text }]}>
              Pourquoi changer le début du mois ?
            </Text>
            <Text style={[styles.infoText, { color: theme.textSecondary }]}>
              Si vous êtes payé le 15 du mois, il est plus pratique de faire commencer votre budget à cette date plutôt qu'au 1er.
            </Text>
          </View>
        </View>

        {/* Sélection du jour */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
            CHOISIR LE JOUR DE DÉBUT
          </Text>

          <View style={styles.daysGrid}>
            {DAYS.map((day) => (
              <TouchableOpacity
                key={day.value}
                style={[
                  styles.dayCard,
                  { backgroundColor: theme.backgroundCard },
                  selectedDay === day.value && {
                    backgroundColor: theme.primary,
                    borderColor: theme.primary,
                  }
                ]}
                onPress={() => setSelectedDay(day.value)}
              >
                <Text style={[
                  styles.dayNumber,
                  { color: selectedDay === day.value ? theme.textInverse : theme.text }
                ]}>
                  {day.label}
                </Text>
                {selectedDay === day.value && (
                  <View style={styles.selectedBadge}>
                    <Ionicons name="checkmark-circle" size={20} color={theme.textInverse} />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Aperçu */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
            APERÇU
          </Text>

          <View style={[styles.previewCard, { backgroundColor: theme.backgroundCard }]}>
            <View style={styles.previewItem}>
              <Ionicons name="calendar-outline" size={24} color={theme.primary} />
              <View style={styles.previewContent}>
                <Text style={[styles.previewLabel, { color: theme.textSecondary }]}>
                  Prochain début de mois
                </Text>
                <Text style={[styles.previewValue, { color: theme.text }]}>
                  {selectedDay === 1 ? '1er' : selectedDay} février 2026
                </Text>
              </View>
            </View>

            <View style={[styles.divider, { backgroundColor: theme.divider }]} />

            <View style={styles.previewItem}>
              <Ionicons name="repeat-outline" size={24} color={theme.success} />
              <View style={styles.previewContent}>
                <Text style={[styles.previewLabel, { color: theme.textSecondary }]}>
                  Fréquence
                </Text>
                <Text style={[styles.previewValue, { color: theme.text }]}>
                  Tous les {selectedDay === 1 ? '1er' : selectedDay} du mois
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Exemples d'utilisation */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
            EXEMPLES D'UTILISATION
          </Text>

          <View style={[styles.exampleCard, { backgroundColor: theme.backgroundCard }]}>
            <View style={styles.exampleItem}>
              <Ionicons name="cash-outline" size={20} color={theme.success} />
              <Text style={[styles.exampleText, { color: theme.textSecondary }]}>
                Salaire versé le 5 → Budget du 5 au 5
              </Text>
            </View>

            <View style={styles.exampleItem}>
              <Ionicons name="card-outline" size={20} color={theme.info} />
              <Text style={[styles.exampleText, { color: theme.textSecondary }]}>
                Paiement loyer le 28 → Budget du 28 au 28
              </Text>
            </View>

            <View style={styles.exampleItem}>
              <Ionicons name="wallet-outline" size={20} color={theme.warning} />
              <Text style={[styles.exampleText, { color: theme.textSecondary }]}>
                Début classique → Budget du 1er au 1er
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bouton de sauvegarde */}
      <View style={[styles.footer, { 
        backgroundColor: theme.backgroundCard,
        borderTopColor: theme.border 
      }]}>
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
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 12,
  },
  infoCard: {
    margin: 16,
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoContent: {
    flex: 1,
    marginLeft: 12,
  },
  infoTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 6,
  },
  infoText: {
    fontSize: 13,
    lineHeight: 18,
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  dayCard: {
    width: '30%',
    aspectRatio: 1,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  dayNumber: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  selectedBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  previewCard: {
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  previewItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  previewContent: {
    flex: 1,
    marginLeft: 12,
  },
  previewLabel: {
    fontSize: 13,
    marginBottom: 4,
  },
  previewValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    marginHorizontal: 16,
  },
  exampleCard: {
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  exampleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  exampleText: {
    fontSize: 14,
    marginLeft: 12,
    flex: 1,
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
  },
  saveButton: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});