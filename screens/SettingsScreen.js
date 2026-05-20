import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import React, { useEffect } from 'react';
import {
  Platform,
  Alert as RNAlert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useAppNavigation } from '../hooks/useAppNavigation';
import { useBudgetStore } from '../store/budgetStore';
import { useSettingsStore } from '../store/settingsStore';
import { exportToCSV, exportToJSON } from '../utils/exportData';
import {
  cancelAllNotifications,
  requestNotificationPermissions,
  scheduleMonthlyReminder
} from '../utils/notifications';

export default function SettingsScreen({ navigation }) {
  const theme = useTheme();
  
  const isPremium = useBudgetStore(state => state.isPremium);
  const monthlyBudgets = useBudgetStore(state => state.monthlyBudgets);
  const transactions = useBudgetStore(state => state.transactions);
  const c = useSettingsStore(state => state.symbol);
  
  const notifications = useSettingsStore(state => state.notifications);
  const autoRolloverButton = useSettingsStore(state => state.autoRolloverButton);
  const darkMode = useSettingsStore(state => state.darkMode);
  const budgetAlerts = useSettingsStore(state => state.budgetAlerts);
  const currency = useSettingsStore(state => state.currency);
  const updateSetting = useSettingsStore(state => state.updateSetting);
  const loadSettings = useSettingsStore(state => state.loadSettings);
  const resetStore = useBudgetStore(state => state.resetStore);

  const { navigateToPremium } = useAppNavigation();

  useEffect(() => {
    loadSettings();
  }, []);

  // Compatibilité Web pour Alert.alert
  const Alert = {
    alert: (title, message, buttons) => {
      if (Platform.OS === 'web') {
        if (buttons && buttons.length > 1) {
          const confirm = window.confirm(`${title}\n\n${message}`);
          if (confirm) {
            const action = buttons.find(b => b.style === 'destructive' || b.text !== 'Annuler');
            if (action && action.onPress) action.onPress();
          }
        } else {
          window.alert(`${title}\n\n${message}`);
          if (buttons && buttons[0] && buttons[0].onPress) buttons[0].onPress();
        }
      } else {
        RNAlert.alert(title, message, buttons);
      }
    }
  };


const handleImportData = async () => {
  Alert.alert(
    'Importer des données',
    'Attention, cette action va remplacer vos budgets et transactions actuels par ceux du fichier de sauvegarde. Continuer ?',
    [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Importer',
        style: 'default',
        onPress: async () => {
          try {
            // 1. Ouvrir le sélecteur de document
            const result = await DocumentPicker.getDocumentAsync({
              type: 'application/json',
              copyToCacheDirectory: true,
            });

            if (result.canceled || !result.assets || result.assets.length === 0) {
              return; // L'utilisateur a annulé
            }

            const fileUri = result.assets[0].uri;
            let fileContent = '';

            // 2. Lecture du fichier selon la plateforme
            if (Platform.OS === 'web') {
              const response = await fetch(fileUri);
              fileContent = await response.text();
            } else {
              fileContent = await FileSystem.readAsStringAsync(fileUri);
            }

            // 3. Parser et valider
            const parsedData = JSON.parse(fileContent);
            
            if (!parsedData.monthlyBudgets && !parsedData.transactions) {
              throw new Error("Le fichier ne semble pas être une sauvegarde valide.");
            }

            // 🧪 LOG DE SÉCURITÉ : Vérifions ce que contient le fichier importé
            console.log("🧪 DONNÉES DU FICHIER PARSÉES :", {
              budgets: parsedData.monthlyBudgets ? "Présents" : "Absents",
              transactions: parsedData.transactions ? "Présentes" : "Absentes"
            });

            // 4. Mettre à jour AsyncStorage avec les VRAIES clés du store
            if (parsedData.monthlyBudgets) {
              const budgetsStr = JSON.stringify(parsedData.monthlyBudgets);
              // On écrit sur toutes les variantes possibles par sécurité :
              await AsyncStorage.setItem('@budgets', budgetsStr); // 👈 LA VRAIE CLÉ DE TON STORE !
              await AsyncStorage.setItem('monthlyBudgets', budgetsStr);
              await AsyncStorage.setItem('@monthly_budgets', budgetsStr);
            }
            
            if (parsedData.transactions) {
              const transactionsStr = JSON.stringify(parsedData.transactions);
              await AsyncStorage.setItem('@transactions', transactionsStr); // 👈 LA VRAIE CLÉ DE TON STORE !
              await AsyncStorage.setItem('transactions', transactionsStr);
            }
            
            if (parsedData.currentMonth) {
              await AsyncStorage.setItem('@currentMonth', parsedData.currentMonth); // 👈 LA VRAIE CLÉ DE TON STORE !
              await AsyncStorage.setItem('currentMonth', parsedData.currentMonth);
            }

            // 5. 🔥 INJECTION ET RAFRAÎCHISSEMENT IMMÉDIAT
            const store = useBudgetStore.getState();

            // Injection forcée en mémoire vive pour Zustand
            useBudgetStore.setState({
              monthlyBudgets: parsedData.monthlyBudgets,
              transactions: parsedData.transactions,
              currentMonth: parsedData.currentMonth || '2026-05'
            });

            // On force les loaders à relire les clés fraîchement écrites
            if (typeof store.loadBudgets === 'function') await store.loadBudgets();
            if (typeof store.loadTransactions === 'function') await store.loadTransactions();

            Alert.alert(
              'Succès', 
              'Importation réussie ! Le tableau de bord a été mis à jour.',
              [
                {
                  text: 'Super',
                  onPress: () => {
                    // Force une notification globale aux composants React
                    useBudgetStore.setState((state) => ({ ...state }));
                  }
                }
              ]
            );

          } catch (error) {
            console.error("Détail erreur import:", error);
            Alert.alert('Erreur', `Impossible d'importer le fichier : ${error.message}`);
          }
        },
      },
    ]
  );
};
  

  const handleNotificationsToggle = async (value) => {
    if (value) {
      const hasPermission = await requestNotificationPermissions();
      if (hasPermission) {
        await updateSetting('notifications', true);
        await scheduleMonthlyReminder();
      }
    } else {
      await updateSetting('notifications', false);
      await cancelAllNotifications();
    }
  };

const handleClearData = () => {
    Alert.alert(
      'Supprimer les données',
      'Cela supprimera définitivement vos budgets et transactions sur ce téléphone.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer tout',
          style: 'destructive',
          onPress: async () => {
            try {
              // 1. On vide le disque dur
              await AsyncStorage.clear();
              
              // 2. On vide immédiatement la mémoire vive (Zustand)
              resetStore();
              
              Alert.alert('Succès', 'Toutes les données ont été effacées.');
            } catch (error) {
              console.error(error);
              Alert.alert('Erreur', 'Le nettoyage a échoué.');
            }

          },
        },
      ]
    );
  };

const handleExportData = async () => {
    if (!isPremium) {
      navigateToPremium();
      return;
    }
    
    // SÉCURISATION DES DONNÉES AVANT ENVOI
    // Si tes transactions ou tes budgets sont vides ou mal formatés, on donne un objet vide à manger au script
    const safeTransactions = transactions && typeof transactions === 'object' ? transactions : {};
    const safeMonthlyBudgets = monthlyBudgets && typeof monthlyBudgets === 'object' ? monthlyBudgets : {};
    
    Alert.alert(
      'Format d\'export',
      'Choisissez le format de fichier',
      [
        {
          text: 'CSV (Excel)',
          onPress: async () => {
            // On passe les données nettoyées
            const result = await exportToCSV(safeTransactions, safeMonthlyBudgets);
            if (result && result.success) {
              Alert.alert('Succès', 'Données exportées en CSV');
            }
          },
        },
        {
          text: 'JSON (Sauvegarde)',
          onPress: async () => {
            // On passe les données nettoyées
            const result = await exportToJSON(safeTransactions, safeMonthlyBudgets);
            if (result && result.success) {
              Alert.alert('Succès', 'Sauvegarde créée en JSON');
            }
          },
        },
        { text: 'Annuler', style: 'cancel' },
      ]
    );
  };

  const getCurrencySymbol = (code) => {
    const symbols = {
  EUR: '€',
  USD: '$',
  GBP: '£',
  CHF: 'CHF',
  CAD: 'CA$',
  JPY: '¥',
  CNY: '¥',
  MAD: 'DH',
  AUD: 'A$',
  BRL: 'R$',
  INR: '₹',
  MXN: 'MX$',
  RUB: '₽',
  ZAR: 'R',
  TRY: '₺',
    };
    return symbols[code] || code;
  };

  const SettingItem = ({ 
    icon, 
    title, 
    subtitle, 
    onPress, 
    rightComponent,
    isPremiumFeature = false,
    showChevron = true,
  }) => (
    <TouchableOpacity 
      style={[styles.settingItem, { 
        backgroundColor: theme.backgroundCard,
        borderBottomColor: theme.divider 
      }]}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={styles.settingLeft}>
        <View style={[styles.iconContainer, { backgroundColor: theme.primaryLight + '30' }]}>
          <Ionicons name={icon} size={22} color={theme.primary} />
        </View>
        <View style={styles.settingTextContainer}>
          <View style={styles.titleRow}>
            <Text style={[styles.settingTitle, { color: theme.text }]}>{title}</Text>
            {isPremiumFeature && !isPremium && (
              <View style={styles.premiumBadge}>
                <Text style={styles.premiumBadgeText}>PRO</Text>
              </View>
            )}
          </View>
          {subtitle && (
            <Text style={[styles.settingSubtitle, { color: theme.textSecondary }]}>{subtitle}</Text>
          )}
        </View>
      </View>
      {rightComponent || (showChevron && (
        <Ionicons name="chevron-forward" size={20} color={theme.textLight} />
      ))}
    </TouchableOpacity>
  );

  const SectionHeader = ({ title }) => (
    <Text style={[styles.sectionHeader, { color: theme.textSecondary }]}>{title}</Text>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={[styles.header, { backgroundColor: theme.backgroundHeader }]}>
          <Text style={[styles.headerTitle, { color: theme.textInverse }]}>Paramètres</Text>
        </View>

        {!isPremium && (
          <TouchableOpacity 
            style={[styles.premiumBanner, { backgroundColor: theme.backgroundCard }]}
            onPress={navigateToPremium}
          >
            <View style={styles.premiumIcon}>
              <Ionicons name="diamond" size={32} color="#FFD700" />
            </View>
            <View style={styles.premiumTextContainer}>
              <Text style={[styles.premiumTitle, { color: theme.text }]}>Passez à Premium</Text>
              <Text style={[styles.premiumSubtitle, { color: theme.textSecondary }]}>
                Enveloppes illimitées, stats avancées et plus
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color={theme.primary} />
          </TouchableOpacity>
        )}

        {isPremium && (
          <View style={[styles.premiumActiveBanner, { backgroundColor: theme.successLight }]}>
            <Ionicons name="checkmark-circle" size={24} color={theme.success} />
            <Text style={[styles.premiumActiveText, { color: theme.success }]}>
              Version Premium active
            </Text>
          </View>
        )}

        <SectionHeader title="COMPTE" />
        <View style={styles.settingGroup}>
          <SettingItem
            icon="person-circle-outline"
            title="Profil"
            subtitle="Gérer vos informations personnelles"
            onPress={() => navigation.navigate('Profile')}
          />
          {/* <SettingItem
            icon="shield-checkmark-outline"
            title="Sécurité et confidentialité"
            subtitle="Mot de passe, Face ID"
            onPress={() => navigation.navigate('Security')}
          /> */}
        </View>

        <SectionHeader title="BUDGET" />
        <View style={styles.settingGroup}>
          {/* <SettingItem
            icon="repeat-outline"
            title="Report automatique"
            subtitle="Reporter le reste sur le mois suivant"
            rightComponent={
              <Switch
                value={autoRolloverButton}
                onValueChange={(value) => updateSetting('autoRolloverButton', value)}
                trackColor={{ false: '#D1D1D6', true: theme.primaryLight }}
                thumbColor={autoRolloverButton ? theme.primary : '#f4f3f4'}
              />
            }
            showChevron={false}
          /> */}
          {/* <SettingItem
            icon="calendar-outline"
            title="Début du mois"
            subtitle="1er du mois"
            onPress={() => navigation.navigate('MonthStart')}
          /> */}
          <SettingItem
            icon="cash-outline"
            title="Devise"
            subtitle={`${currency} (${getCurrencySymbol(currency)})`}
            onPress={() => navigation.navigate('Currency')}
          />
        </View>

        <SectionHeader title="DONNÉES" />
        <View style={styles.settingGroup}>
          <SettingItem
            icon="download-outline"
            title="Exporter les données"
            subtitle="Format CSV ou JSON"
            isPremiumFeature={true}
            onPress={handleExportData}
          />
          <SettingItem
            icon="cloud-upload-outline"
            title="Importer une sauvegarde"
            subtitle="Restaurer un fichier JSON"
            onPress={handleImportData}
          />
          <SettingItem
            icon="trash-outline"
            title="Supprimer toutes les données"
            subtitle="Effacer l'historique complet"
            onPress={handleClearData}
          />
        </View>

        <SectionHeader title="APPARENCE" />
        <View style={styles.settingGroup}>
          <SettingItem
            icon="moon-outline"
            title="Mode sombre"
            subtitle="Thème sombre pour l'application"
            rightComponent={
              <Switch
                value={darkMode}
                onValueChange={(value) => updateSetting('darkMode', value)}
                trackColor={{ false: '#D1D1D6', true: theme.primaryLight }}
                thumbColor={darkMode ? theme.primary : '#f4f3f4'}
              />
            }
            showChevron={false}
          />
          <SettingItem
            icon="color-palette-outline"
            title="Thème personnalisé"
            subtitle="Choisir vos couleurs"
            isPremiumFeature={true}
            onPress={!isPremium ? navigateToPremium : () => navigation.navigate('ThemeCustomization')}
           
          />
        </View>

        <SectionHeader title="À PROPOS" />
        <View style={styles.settingGroup}>
          <SettingItem
          icon="help-circle-outline"
          title="Aide et support"
          onPress={() => navigation.navigate('About')}
        />
          <SettingItem
            icon="document-text-outline"
            title="Conditions d'utilisation"
            onPress={() => navigation.navigate('Terms')}
          />
          <SettingItem
            icon="shield-outline"
            title="Politique de confidentialité"
            onPress={() => navigation.navigate('Privacy')}
          />
          <SettingItem
            icon="information-circle-outline"
            title="Version"
            subtitle="1.0.0"
            showChevron={false}
          />
        </View>

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: theme.textLight }]}>
            Fait avec ❤️ pour votre budget
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: 20, paddingTop: Platform.OS === 'web' ? 20 : 60, paddingBottom: 24 },
  headerTitle: { fontSize: 28, fontWeight: 'bold' },
  premiumBanner: { margin: 16, padding: 16, borderRadius: 12, flexDirection: 'row', alignItems: 'center', borderWidth: 2, borderColor: '#FFD700', elevation: 3 },
  premiumIcon: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#FFF9E6', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  premiumTextContainer: { flex: 1 },
  premiumTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 2 },
  premiumSubtitle: { fontSize: 12 },
  premiumActiveBanner: { margin: 16, padding: 16, borderRadius: 12, flexDirection: 'row', alignItems: 'center' },
  premiumActiveText: { fontSize: 14, fontWeight: '600', marginLeft: 12 },
  sectionHeader: { fontSize: 13, fontWeight: '600', marginLeft: 16, marginTop: 24, marginBottom: 8 },
  settingGroup: { marginHorizontal: 16, borderRadius: 12, overflow: 'hidden', elevation: 2 },
  settingItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1 },
  settingLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  iconContainer: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  settingTextContainer: { flex: 1 },
  titleRow: { flexDirection: 'row', alignItems: 'center' },
  settingTitle: { fontSize: 15, fontWeight: '500' },
  settingSubtitle: { fontSize: 12, marginTop: 2 },
  premiumBadge: { backgroundColor: '#FFD700', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, marginLeft: 8 },
  premiumBadgeText: { fontSize: 10, fontWeight: 'bold', color: '#FFF' },
  footer: { alignItems: 'center', paddingVertical: 32 },
  footerText: { fontSize: 12 },
});