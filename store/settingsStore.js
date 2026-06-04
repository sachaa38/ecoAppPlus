import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';


export const useSettingsStore = create((set, get) => ({
  // États
  notifications: true,
  autoRolloverButton: true,
  darkMode: false,
  customTheme: null,
  currency: 'EUR',
  symbol: '€',
  monthStartDay: 1,
  budgetAlerts: false,
  faceIdEnabled: false,
  userName: '',
  userEmail: '',
  statsSelectedPeriod: '3months',
  statsDailyViewType: 'cumulative',

  

  // Mettre à jour un paramètre
  updateSetting: async (key, value) => {
    set({ [key]: value });
    await get().saveSettings();
  },

  // Sauvegarder dans AsyncStorage
  saveSettings: async () => {
    const settings = {
      notifications: get().notifications,
      autoRolloverButton: get().autoRolloverButton,
      customTheme: get().customTheme,
      darkMode: get().darkMode,
      currency: get().currency,
      symbol: get().symbol,
      monthStartDay: get().monthStartDay,
      budgetAlerts: get().budgetAlerts,
      faceIdEnabled: get().faceIdEnabled,
      userName: get().userName,
      userEmail: get().userEmail,
      statsSelectedPeriod: get().statsSelectedPeriod,
      statsDailyViewType: get().statsDailyViewType,
    };
    
    await AsyncStorage.setItem('settings', JSON.stringify(settings));
  },

  // Charger depuis AsyncStorage
  loadSettings: async () => {
    const saved = await AsyncStorage.getItem('settings');
    if (saved) {
      const settings = JSON.parse(saved);
      set(settings);
    }
  },
  
}));