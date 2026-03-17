import { useSettingsStore } from '../store/settingsStore';

/**
 * Formatte un montant selon la devise de l'utilisateur
 * @param {number} amount - Montant à formater
 * @param {string} currencyCode - Code de la devise (optionnel, par défaut depuis le store)
 * @returns {string} Montant formaté
 */
export const formatCurrency = (amount, currencyCode = null) => {
  const currency = currencyCode || useSettingsStore.getState().currency || 'EUR';
  
  // Mapping des locales pour chaque devise
  const localeMap = {
    'EUR': 'fr-FR',
    'USD': 'en-US',
    'GBP': 'en-GB',
    'CHF': 'fr-CH',
    'CAD': 'en-CA',
    'JPY': 'ja-JP',
    'CNY': 'zh-CN',
    'MAD': 'ar-MA',
    'AUD': 'en-AU',
    'BRL': 'pt-BR',
    'INR': 'en-IN',
    'MXN': 'es-MX',
    'RUB': 'ru-RU',
    'ZAR': 'en-ZA',
    'TRY': 'tr-TR',
  };

  const locale = localeMap[currency] || 'fr-FR';

  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency,
  }).format(amount);
};

/**
 * Hook React pour formater la devise
 */
export const useCurrencyFormatter = () => {
  const currency = useSettingsStore(state => state.currency);
  
  return (amount) => formatCurrency(amount, currency);
};

/**
 * Obtenir le symbole de la devise
 */
export const getCurrencySymbol = (currencyCode = null) => {
  const currency = currencyCode || useSettingsStore.getState().currency || 'EUR';
  
  const symbols = {
    'EUR': '€',
    'USD': '$',
    'GBP': '£',
    'CHF': 'CHF',
    'CAD': 'CA$',
    'JPY': '¥',
    'CNY': '¥',
    'MAD': 'DH',
    'AUD': 'A$',
    'BRL': 'R$',
    'INR': '₹',
    'MXN': 'MX$',
    'RUB': '₽',
    'ZAR': 'R',
    'TRY': '₺',
  };

  return symbols[currency] || currency;
};