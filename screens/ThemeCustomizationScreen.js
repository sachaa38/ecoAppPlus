import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { darkTheme, lightTheme, useTheme } from '../contexts/ThemeContext';

import { useSettingsStore } from '../store/settingsStore';

export default function ThemeCustomizationScreen({ navigation }) {
  const theme = useTheme();
  
  const customTheme = useSettingsStore(state => state.customTheme);
  const updateSetting = useSettingsStore(state => state.updateSetting);
  
  const [selectedTheme, setSelectedTheme] = useState(lightTheme || customTheme);

  // Thèmes prédéfinis
  const presetThemes = [
    {
      name: 'Violet Classique',
      theme: lightTheme,
      preview: '#6200EE',
    },
    {
      name: 'Sombre',
      theme: darkTheme,
      preview: '#BB86FC',
    },
    {
      name: 'Océan',
      theme: {
        ...lightTheme,
        primary: '#0288D1',
        primaryLight: '#81D4FA',
        backgroundHeader: '#01579B',
      },
      preview: '#0288D1',
    },
    {
      name: 'Forêt',
      theme: {
        ...lightTheme,
        primary: '#2E7D32',
        primaryLight: '#A5D6A7',
        backgroundHeader: '#1B5E20',
      },
      preview: '#2E7D32',
    },
    {
      name: 'Coucher de soleil',
      theme: {
        ...lightTheme,
        primary: '#E64A19',
        primaryLight: '#FFAB91',
        backgroundHeader: '#BF360C',
      },
      preview: '#E64A19',
    },
    {
      name: 'Rose',
      theme: {
        ...lightTheme,
        primary: '#C2185B',
        primaryLight: '#F48FB1',
        backgroundHeader: '#880E4F',
      },
      preview: '#C2185B',
    },
    {
      name: 'Indigo Nuit',
      theme: {
        ...darkTheme,
        primary: '#5C6BC0',
        primaryLight: '#9FA8DA',
        backgroundHeader: '#283593',
      },
      preview: '#5C6BC0',
    },
    {
      name: 'Menthe',
      theme: {
        ...lightTheme,
        primary: '#00897B',
        primaryLight: '#80CBC4',
        backgroundHeader: '#00695C',
      },
      preview: '#00897B',
    },

  {
    name: 'Minuit Nordique',
    theme: {
      ...darkTheme,
      background: '#1A1C20',
      backgroundCard: '#24272E',
      backgroundHeader: '#121417',
      primary: '#88C0D0',
      primaryLight: '#A3BE8C',
      text: '#ECEFF4',
      textSecondary: '#D8DEE9',
      border: '#3B4252',
    },
    preview: '#88C0D0',
  },
  {
    name: 'Terra Cotta',
    theme: {
      ...lightTheme,
      background: '#FDF8F5',
      backgroundCard: '#FFFFFF',
      backgroundHeader: '#D84315',
      primary: '#D84315',
      primaryLight: '#FFCCBC',
      text: '#3E2723',
      textSecondary: '#6D4C41',
      border: '#EFEBE9',
    },
    preview: '#D84315',
  },
  {
    name: 'Ardoise Dorée',
    theme: {
      ...darkTheme,
      background: '#263238',
      backgroundCard: '#37474F',
      backgroundHeader: '#1D262B',
      primary: '#FFD700',
      primaryLight: '#FFF59D',
      text: '#FFFFFF',
      textSecondary: '#B0BEC5',
      border: '#455A64',
    },
    preview: '#FFD700',
  },
  {
    name: 'Cyber Neon',
    theme: {
      ...darkTheme,
      background: '#0D0221',
      backgroundCard: '#190E38',
      backgroundHeader: '#0D0221',
      primary: '#00F5FF',
      primaryLight: '#FF00E5',
      text: '#F0F0F0',
      textSecondary: '#A294C1',
      success: '#39FF14',
      error: '#FF3131',
      border: '#2D1B5A',
    },
    preview: '#FF00E5',
  },
  {
    name: 'Monochrome Luxe',
    theme: {
      ...lightTheme,
      background: '#FFFFFF',
      backgroundCard: '#F8F9FA',
      backgroundHeader: '#000000',
      primary: '#000000',
      primaryLight: '#E0E0E0',
      text: '#000000',
      textSecondary: '#666666',
      border: '#EEEEEE',
    },
    preview: '#000000',
  },
  {
    name: 'Sakura',
    theme: {
      ...lightTheme,
      background: '#FFF5F8',
      backgroundCard: '#FFFFFF',
      backgroundHeader: '#C2185B',
      primary: '#E91E8C',
      primaryLight: '#F8BBD9',
      primaryDark: '#AD1457',
      textSecondary: '#8D6E79',
      border: '#FCE4EC',
      divider: '#FFF0F5',
    },
    preview: '#E91E8C',
  },
  {
    name: 'Saphir',
    theme: {
      ...darkTheme,
      background: '#0A0E27',
      backgroundCard: '#111430',
      backgroundHeader: '#070A1E',
      primary: '#4FC3F7',
      primaryLight: '#81D4FA',
      primaryDark: '#0288D1',
      textSecondary: '#90A4C8',
      border: '#1C2245',
      divider: '#151836',
    },
    preview: '#4FC3F7',
  },
  {
    name: 'Ambre',
    theme: {
      ...lightTheme,
      background: '#FFFBF0',
      backgroundCard: '#FFFFFF',
      backgroundHeader: '#E65100',
      primary: '#FF6F00',
      primaryLight: '#FFCC80',
      primaryDark: '#E65100',
      textSecondary: '#8D6E30',
      border: '#FFE0B2',
      divider: '#FFF8E1',
    },
    preview: '#FF6F00',
  },
  {
    name: 'Galactique',
    theme: {
      ...darkTheme,
      background: '#08031A',
      backgroundCard: '#110526',
      backgroundHeader: '#05010F',
      primary: '#7C4DFF',
      primaryLight: '#B388FF',
      primaryDark: '#651FFF',
      success: '#00E676',
      successLight: '#003320',
      error: '#FF5252',
      errorLight: '#4A0010',
      textSecondary: '#9E8EC5',
      border: '#1E1040',
      divider: '#120830',
    },
    preview: '#7C4DFF',
  },
  {
    name: 'Braise',
    theme: {
      ...darkTheme,
      background: '#1A0800',
      backgroundCard: '#2D1200',
      backgroundHeader: '#0F0400',
      primary: '#FF5722',
      primaryLight: '#FF8A65',
      primaryDark: '#BF360C',
      textSecondary: '#C08060',
      border: '#4A1800',
      divider: '#250A00',
    },
    preview: '#FF5722',
  },
  {
    name: 'Caramel',
    theme: {
      ...lightTheme,
      background: '#FAF7F2',
      backgroundCard: '#FFFFFF',
      backgroundHeader: '#4E342E',
      primary: '#795548',
      primaryLight: '#BCAAA4',
      primaryDark: '#3E2723',
      textSecondary: '#8D6E63',
      border: '#EFEBE9',
      divider: '#FBF8F5',
    },
    preview: '#795548',
  },
  ];

  const handleApplyTheme = async () => {
    await updateSetting('customTheme', selectedTheme);
    Alert.alert('Succès', 'Thème appliqué !');
    navigation.goBack();
  };

  const handleResetTheme = async () => {
    await updateSetting('customTheme', null);
    await updateSetting('darkMode', false);
    Alert.alert('Succès', 'Thème réinitialisé');
    navigation.goBack();
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      
        <View style={styles.previewSection}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Aperçu
          </Text>
          <View style={[
            styles.previewCard,
            { backgroundColor: selectedTheme.backgroundCard }
          ]}>
            <View style={[
              styles.previewHeader,
              { backgroundColor: selectedTheme.backgroundHeader }
            ]}>
              <Text style={[styles.previewHeaderText, { color: selectedTheme.textInverse }]}>
                Aperçu du thème
              </Text>
            </View>
            <View style={styles.previewContent}>
              <Text style={[styles.previewText, { color: selectedTheme.text }]}>
                Texte principal
              </Text>
              <Text style={[styles.previewTextSecondary, { color: selectedTheme.textSecondary }]}>
                Texte secondaire
              </Text>
              <View style={[styles.previewButton, { backgroundColor: selectedTheme.primary }]}>
                <Text style={[styles.previewButtonText, { color: selectedTheme.textInverse }]}>
                  Bouton
                </Text>
              </View>
            </View>
          </View>
        </View>
<ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.themesSection}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Thèmes prédéfinis
          </Text>
          <View style={styles.themesGrid}>
            {presetThemes.map((preset, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.themeCard,
                  { backgroundColor: theme.backgroundCard },
                  selectedTheme === preset.theme && [
                    styles.themeCardSelected,
                    { borderColor: theme.success }
                  ]
                ]}
                onPress={() => setSelectedTheme(preset.theme)}
              >
                <View style={[
                  styles.themePreview,
                  { backgroundColor: preset.preview }
                ]} />
                <Text style={[styles.themeName, { color: theme.text }]}>
                  {preset.name}
                </Text>
                {selectedTheme === preset.theme && (
                  <View style={styles.selectedBadge}>
                    <Ionicons name="checkmark-circle" size={20} color={theme.success} />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={[styles.footer, { 
        backgroundColor: theme.backgroundCard,
        borderTopColor: theme.border 
      }]}>
        <TouchableOpacity
          style={[styles.resetButton, { backgroundColor: theme.background }]}
          onPress={handleResetTheme}
        >
          <Text style={[styles.resetButtonText, { color: theme.text }]}>
            Réinitialiser
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.applyButton, { backgroundColor: theme.primary }]}
          onPress={handleApplyTheme}
        >
          <Text style={[styles.applyButtonText, { color: theme.textInverse }]}>
            Appliquer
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
  previewSection: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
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
  previewHeader: {
    padding: 20,
  },
  previewHeaderText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  previewContent: {
    padding: 20,
  },
  previewText: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  previewTextSecondary: {
    fontSize: 14,
    marginBottom: 16,
  },
  previewButton: {
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  previewButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  themesSection: {
    padding: 16,
  },
  themesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  themeCard: {
    width: '47%',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  themeCardSelected: {
    borderWidth: 2,
  },
  themePreview: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginBottom: 8,
  },
  themeName: {
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  selectedBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  footer: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    gap: 12,
  },
  resetButton: {
    flex: 1,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  resetButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  applyButton: {
    flex: 1,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});