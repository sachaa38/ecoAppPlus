import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useSettingsStore } from '../store/settingsStore';

const CURRENCIES = [
  { code: 'EUR', name: 'Euro', symbol: '€', flag: '🇪🇺' },
  { code: 'USD', name: 'Dollar américain', symbol: '$', flag: '🇺🇸' },
  { code: 'GBP', name: 'Livre sterling', symbol: '£', flag: '🇬🇧' },
  { code: 'CHF', name: 'Franc suisse', symbol: 'CHF', flag: '🇨🇭' },
  { code: 'CAD', name: 'Dollar canadien', symbol: 'CA$', flag: '🇨🇦' },
  { code: 'JPY', name: 'Yen japonais', symbol: '¥', flag: '🇯🇵' },
  { code: 'CNY', name: 'Yuan chinois', symbol: '¥', flag: '🇨🇳' },
  { code: 'MAD', name: 'Dirham marocain', symbol: 'DH', flag: '🇲🇦' },
  { code: 'AUD', name: 'Dollar australien', symbol: 'A$', flag: '🇦🇺' },
  { code: 'BRL', name: 'Réal brésilien', symbol: 'R$', flag: '🇧🇷' },
  { code: 'INR', name: 'Roupie indienne', symbol: '₹', flag: '🇮🇳' },
  { code: 'MXN', name: 'Peso mexicain', symbol: 'MX$', flag: '🇲🇽' },
  { code: 'RUB', name: 'Rouble russe', symbol: '₽', flag: '🇷🇺' },
  { code: 'ZAR', name: 'Rand sud-africain', symbol: 'R', flag: '🇿🇦' },
  { code: 'TRY', name: 'Livre turque', symbol: '₺', flag: '🇹🇷' },
];

export default function CurrencyScreen({ navigation }) {
  const theme = useTheme();
  
  const currency = useSettingsStore(state => state.currency);
  const updateSetting = useSettingsStore(state => state.updateSetting);
  const symbol = useSettingsStore(state => state.symbol)

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCurrency, setSelectedCurrency] = useState(currency);
  const [symbolCurrency, setSymbolCurrency] = useState(symbol)

  const filteredCurrencies = CURRENCIES.filter(
    c => c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
         c.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelectCurrency = async (currencyCode) => {
    setSelectedCurrency(currencyCode.code);
    setSymbolCurrency(currencyCode.symbol)
    await updateSetting('currency', currencyCode.code);
    await updateSetting('symbol', currencyCode.symbol)
    
    // Retourner automatiquement après sélection
    setTimeout(() => {
      navigation.goBack();
    }, 300);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Barre de recherche */}
      <View style={[styles.searchContainer, { backgroundColor: theme.backgroundCard }]}>
        <Ionicons name="search" size={20} color={theme.textSecondary} />
        <TextInput
          style={[styles.searchInput, { color: theme.text }]}
          placeholder="Rechercher une devise..."
          placeholderTextColor={theme.textLight}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color={theme.textLight} />
          </TouchableOpacity>
        )}
      </View>

      {/* Liste des devises */}
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
            DEVISES POPULAIRES
          </Text>

          <View style={[styles.currencyGroup, { backgroundColor: theme.backgroundCard }]}>
            {filteredCurrencies.map((curr, index) => (
              <TouchableOpacity
                key={curr.code}
                style={[
                  styles.currencyItem,
                  { borderBottomColor: theme.divider },
                  index === filteredCurrencies.length - 1 && { borderBottomWidth: 0 }
                ]}
                onPress={() => handleSelectCurrency(curr)}
              >
                <View style={styles.currencyLeft}>
                  <Text style={styles.currencyFlag}>{curr.flag}</Text>
                  <View style={styles.currencyInfo}>
                    <Text style={[styles.currencyName, { color: theme.text }]}>
                      {curr.name}
                    </Text>
                    <Text style={[styles.currencyCode, { color: theme.textSecondary }]}>
                      {curr.code} · {curr.symbol}
                    </Text>
                  </View>
                </View>
                {selectedCurrency === curr.code && (
                  <Ionicons name="checkmark-circle" size={24} color={theme.primary} />
                )}
              </TouchableOpacity>
            ))}
          </View>

          {filteredCurrencies.length === 0 && (
            <View style={[styles.emptyState, { backgroundColor: theme.backgroundCard }]}>
              <Ionicons name="search" size={48} color={theme.textLight} />
              <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                Aucune devise trouvée
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Info */}
      <View style={[styles.footer, { 
        backgroundColor: theme.backgroundCard,
        borderTopColor: theme.border 
      }]}>
        <Ionicons name="information-circle-outline" size={16} color={theme.textSecondary} />
        <Text style={[styles.footerText, { color: theme.textSecondary }]}>
          La devise affecte uniquement l'affichage, pas vos données
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    margin: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
  },
  section: {
    padding: 16,
    paddingTop: 0,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 12,
  },
  currencyGroup: {
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  currencyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
  },
  currencyLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  currencyFlag: {
    fontSize: 32,
    marginRight: 12,
  },
  currencyInfo: {
    flex: 1,
  },
  currencyName: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 2,
  },
  currencyCode: {
    fontSize: 13,
  },
  emptyState: {
    padding: 48,
    alignItems: 'center',
    borderRadius: 12,
  },
  emptyText: {
    fontSize: 14,
    marginTop: 12,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderTopWidth: 1,
    gap: 8,
  },
  footerText: {
    fontSize: 12,
    flex: 1,
  },
});