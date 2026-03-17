import React, { createContext, useContext, useEffect, useState } from 'react';
import { useSettingsStore } from '../store/settingsStore';

const ThemeContext = createContext();

// Thème clair (par défaut)
export const lightTheme = {
  background: '#F5F5F5',
  backgroundCard: '#FFFFFF',
  backgroundHeader: '#6200EE',
  
  text: '#212121',
  textSecondary: '#757575',
  textLight: '#BDBDBD',
  textInverse: '#FFFFFF',
  
  primary: '#6200EE',
  primaryLight: '#B794F6',
  primaryDark: '#4A00B8',
  
  success: '#4CAF50',
  successLight: '#E8F5E9',
  error: '#F44336',
  errorLight: '#FFEBEE',
  warning: '#FF9800',
  warningLight: '#FFF3E0',
  info: '#2196F3',
  
  border: '#E0E0E0',
  divider: '#F5F5F5',
  
  shadowColor: '#000000',
  
  statusBar: 'light',
};

// Thème sombre
export const darkTheme = {
  background: '#121212',
  backgroundCard: '#1E1E1E',
  backgroundHeader: '#1F1F1F',
  
  text: '#FFFFFF',
  textSecondary: '#B0B0B0',
  textLight: '#808080',
  textInverse: '#606060',
  
  primary: '#BB86FC',
  primaryLight: '#E1BEE7',
  primaryDark: '#9C27B0',
  
  success: '#4CAF50',
  successLight: '#1B5E20',
  error: '#CF6679',
  errorLight: '#5F2C3E',
  warning: '#FF9800',
  warningLight: '#663C00',
  info: '#03DAC6',
  
  border: '#2C2C2C',
  divider: '#2A2A2A',
  
  shadowColor: '#000000',
  
  statusBar: 'light',
};

export const ThemeProvider = ({ children }) => {
  // ← CHANGEMENT ICI : Utiliser useState pour forcer le re-render
  const darkMode = useSettingsStore(state => state.darkMode);
  const customTheme = useSettingsStore(state => state.customTheme);
  
  const [currentTheme, setCurrentTheme] = useState(
    customTheme || (darkMode ? darkTheme : lightTheme)
  );

  // ← AJOUTER : Mettre à jour le thème quand darkMode ou customTheme change
  useEffect(() => {
    setCurrentTheme(customTheme || (darkMode ? darkTheme : lightTheme));
  }, [darkMode, customTheme]);

  return (
    <ThemeContext.Provider value={currentTheme}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};