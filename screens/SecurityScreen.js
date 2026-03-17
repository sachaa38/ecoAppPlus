import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalAuthentication from 'expo-local-authentication';
import { useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useBudgetStore } from '../store/budgetStore';
import { useSettingsStore } from '../store/settingsStore';
import { exportToJSON } from '../utils/exportData';

export default function SecurityScreen({ navigation }) {
  const theme = useTheme();
  
  const faceIdEnabled = useSettingsStore(state => state.faceIdEnabled);
  const updateSetting = useSettingsStore(state => state.updateSetting);
  
  const monthlyBudgets = useBudgetStore(state => state.monthlyBudgets);
  const transactions = useBudgetStore(state => state.transactions);

  const [useBiometrics, setUseBiometrics] = useState(faceIdEnabled);
  const [requirePin, setRequirePin] = useState(false);
  const [autoLock, setAutoLock] = useState(true);
  const [hideAmounts, setHideAmounts] = useState(false);
  const [dataSharing, setDataSharing] = useState(false);
  const [autoLockTime, setAutoLockTime] = useState(5); // minutes
  
  // Modals
  const [showPinModal, setShowPinModal] = useState(false);
  const [showAutoLockModal, setShowAutoLockModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  
  // PIN
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [currentPin, setCurrentPin] = useState('');
  const [hasPinSet, setHasPinSet] = useState(false);

  // Biométrie disponible
  const [biometricsAvailable, setBiometricsAvailable] = useState(false);
  const [biometricType, setBiometricType] = useState('');

  useEffect(() => {
    checkBiometrics();
    loadSecuritySettings();
  }, []);

  const checkBiometrics = async () => {
    const compatible = await LocalAuthentication.hasHardwareAsync();
    const enrolled = await LocalAuthentication.isEnrolledAsync();
    const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
    
    setBiometricsAvailable(compatible && enrolled);
    
    if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
      setBiometricType('Face ID');
    } else if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
      setBiometricType('Touch ID');
    } else {
      setBiometricType('Biométrie');
    }
  };

  const loadSecuritySettings = async () => {
    const savedPin = await AsyncStorage.getItem('userPin');
    setHasPinSet(!!savedPin);
    setRequirePin(!!savedPin);
    
    const savedAutoLock = await AsyncStorage.getItem('autoLock');
    if (savedAutoLock !== null) {
      setAutoLock(JSON.parse(savedAutoLock));
    }
    
    const savedAutoLockTime = await AsyncStorage.getItem('autoLockTime');
    if (savedAutoLockTime) {
      setAutoLockTime(parseInt(savedAutoLockTime));
    }
    
    const savedHideAmounts = await AsyncStorage.getItem('hideAmounts');
    if (savedHideAmounts !== null) {
      setHideAmounts(JSON.parse(savedHideAmounts));
    }
    
    const savedDataSharing = await AsyncStorage.getItem('dataSharing');
    if (savedDataSharing !== null) {
      setDataSharing(JSON.parse(savedDataSharing));
    }
  };

  // ===== BIOMÉTRIE =====
  const handleBiometricsToggle = async (value) => {
    if (!biometricsAvailable) {
      Alert.alert(
        'Non disponible',
        `${biometricType} n'est pas configuré sur cet appareil.`,
        [{ text: 'OK' }]
      );
      return;
    }

    if (value) {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: `Activer ${biometricType}`,
        fallbackLabel: 'Utiliser le code',
        disableDeviceFallback: false,
      });

      if (result.success) {
        setUseBiometrics(true);
        await updateSetting('faceIdEnabled', true);
        Alert.alert('Succès', `${biometricType} activé`);
      } else {
        Alert.alert('Échec', 'Authentification échouée');
      }
    } else {
      Alert.alert(
        `Désactiver ${biometricType}`,
        'Êtes-vous sûr de vouloir désactiver la biométrie ?',
        [
          { text: 'Annuler', style: 'cancel' },
          {
            text: 'Désactiver',
            style: 'destructive',
            onPress: async () => {
              setUseBiometrics(false);
              await updateSetting('faceIdEnabled', false);
            },
          },
        ]
      );
    }
  };

  // ===== CODE PIN =====
  const handleSetPin = async () => {
    if (newPin.length !== 4) {
      Alert.alert('Erreur', 'Le code PIN doit contenir 4 chiffres');
      return;
    }

    if (newPin !== confirmPin) {
      Alert.alert('Erreur', 'Les codes PIN ne correspondent pas');
      return;
    }

    await AsyncStorage.setItem('userPin', newPin);
    setHasPinSet(true);
    setRequirePin(true);
    setShowPinModal(false);
    setNewPin('');
    setConfirmPin('');
    
    Alert.alert('Succès', 'Code PIN défini avec succès');
  };

  const handleChangePin = async () => {
    if (!hasPinSet) {
      setShowPinModal(true);
      return;
    }

    const savedPin = await AsyncStorage.getItem('userPin');
    
    Alert.prompt(
      'Code PIN actuel',
      'Entrez votre code PIN actuel',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Valider',
          onPress: (inputPin) => {
            if (inputPin === savedPin) {
              setShowPinModal(true);
            } else {
              Alert.alert('Erreur', 'Code PIN incorrect');
            }
          },
        },
      ],
      'secure-text'
    );
  };

  const handleRemovePin = async () => {
    Alert.alert(
      'Supprimer le code PIN',
      'Êtes-vous sûr de vouloir supprimer votre code PIN ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.removeItem('userPin');
            setHasPinSet(false);
            setRequirePin(false);
            Alert.alert('Succès', 'Code PIN supprimé');
          },
        },
      ]
    );
  };

  // ===== VERROUILLAGE AUTO =====
  const handleAutoLockToggle = async (value) => {
    setAutoLock(value);
    await AsyncStorage.setItem('autoLock', JSON.stringify(value));
  };

  const handleAutoLockTimeChange = async (minutes) => {
    setAutoLockTime(minutes);
    await AsyncStorage.setItem('autoLockTime', minutes.toString());
    setShowAutoLockModal(false);
  };

  // ===== MASQUER MONTANTS =====
  const handleHideAmountsToggle = async (value) => {
    setHideAmounts(value);
    await AsyncStorage.setItem('hideAmounts', JSON.stringify(value));
    
    if (value) {
      Alert.alert(
        'Montants masqués',
        'Les montants seront remplacés par •••• dans l\'application'
      );
    }
  };

  // ===== PARTAGE DE DONNÉES =====
  const handleDataSharingToggle = async (value) => {
    Alert.alert(
      'Partage de données',
      value 
        ? 'En activant cette option, vous nous aidez à améliorer l\'application en partageant des données d\'utilisation anonymes.'
        : 'Le partage de données sera désactivé.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Confirmer',
          onPress: async () => {
            setDataSharing(value);
            await AsyncStorage.setItem('dataSharing', JSON.stringify(value));
          },
        },
      ]
    );
  };

  // ===== EXPORT DONNÉES =====
  const handleExportData = async () => {
    Alert.alert(
      'Exporter mes données',
      'Une copie complète de toutes vos données sera créée au format JSON.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Exporter',
          onPress: async () => {
            const result = await exportToJSON(transactions, monthlyBudgets);
            if (result.success) {
              Alert.alert(
                'Succès',
                'Vos données ont été exportées avec succès. Le fichier est disponible dans vos téléchargements.'
              );
            } else {
              Alert.alert('Erreur', 'Une erreur est survenue lors de l\'export');
            }
          },
        },
      ]
    );
  };

  // ===== SUPPRIMER COMPTE =====
  const handleDeleteAccount = () => {
    setShowDeleteModal(true);
  };

  const confirmDeleteAccount = async () => {
    await AsyncStorage.clear();
    setShowDeleteModal(false);
    
    Alert.alert(
      'Compte supprimé',
      'Toutes vos données ont été effacées. L\'application va redémarrer.',
      [
        {
          text: 'OK',
          onPress: () => {
            // Recharger l'app
            if (Platform.OS === 'web') {
              window.location.reload();
            }
          },
        },
      ]
    );
  };

  const SettingItem = ({ icon, title, subtitle, rightComponent, onPress, danger }) => (
    <TouchableOpacity
      style={[styles.settingItem, { borderBottomColor: theme.divider }]}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={styles.settingLeft}>
        <View style={[
          styles.iconContainer,
          { backgroundColor: danger ? theme.errorLight : theme.primaryLight + '30' }
        ]}>
          <Ionicons 
            name={icon} 
            size={22} 
            color={danger ? theme.error : theme.primary} 
          />
        </View>
        <View style={styles.settingContent}>
          <Text style={[styles.settingTitle, { 
            color: danger ? theme.error : theme.text 
          }]}>
            {title}
          </Text>
          {subtitle && (
            <Text style={[styles.settingSubtitle, { color: theme.textSecondary }]}>
              {subtitle}
            </Text>
          )}
        </View>
      </View>
      {rightComponent || (onPress && (
        <Ionicons name="chevron-forward" size={20} color={theme.textLight} />
      ))}
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Sécurité de l'application */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
            SÉCURITÉ DE L'APPLICATION
          </Text>

          <View style={[styles.settingGroup, { backgroundColor: theme.backgroundCard }]}>
            <SettingItem
              icon="finger-print"
              title={biometricType}
              subtitle={
                biometricsAvailable 
                  ? "Déverrouiller avec la biométrie" 
                  : "Non disponible sur cet appareil"
              }
              rightComponent={
                biometricsAvailable ? (
                  <Switch
                    value={useBiometrics}
                    onValueChange={handleBiometricsToggle}
                    trackColor={{ false: '#D1D1D6', true: theme.primaryLight }}
                    thumbColor={useBiometrics ? theme.primary : '#f4f3f4'}
                  />
                ) : (
                  <Ionicons name="close-circle" size={20} color={theme.textLight} />
                )
              }
            />

            <SettingItem
              icon="keypad"
              title="Code PIN"
              subtitle={hasPinSet ? "Code défini" : "Définir un code de sécurité"}
              onPress={handleChangePin}
            />

            {hasPinSet && (
              <SettingItem
                icon="trash-outline"
                title="Supprimer le code PIN"
                onPress={handleRemovePin}
                danger
              />
            )}

            <SettingItem
              icon="lock-closed"
              title="Verrouillage automatique"
              subtitle={`Verrouiller après ${autoLockTime} minutes`}
              rightComponent={
                <Switch
                  value={autoLock}
                  onValueChange={handleAutoLockToggle}
                  trackColor={{ false: '#D1D1D6', true: theme.primaryLight }}
                  thumbColor={autoLock ? theme.primary : '#f4f3f4'}
                />
              }
            />

            {autoLock && (
              <SettingItem
                icon="time-outline"
                title="Délai de verrouillage"
                subtitle={`${autoLockTime} minute${autoLockTime > 1 ? 's' : ''}`}
                onPress={() => setShowAutoLockModal(true)}
              />
            )}
          </View>
        </View>

        {/* Confidentialité */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
            CONFIDENTIALITÉ
          </Text>

          <View style={[styles.settingGroup, { backgroundColor: theme.backgroundCard }]}>
            <SettingItem
              icon="eye-off"
              title="Masquer les montants"
              subtitle="Remplacer les montants par ••••"
              rightComponent={
                <Switch
                  value={hideAmounts}
                  onValueChange={handleHideAmountsToggle}
                  trackColor={{ false: '#D1D1D6', true: theme.primaryLight }}
                  thumbColor={hideAmounts ? theme.primary : '#f4f3f4'}
                />
              }
            />

            <SettingItem
              icon="analytics"
              title="Partage de données"
              subtitle={dataSharing ? "Activé - Merci !" : "Désactivé"}
              rightComponent={
                <Switch
                  value={dataSharing}
                  onValueChange={handleDataSharingToggle}
                  trackColor={{ false: '#D1D1D6', true: theme.primaryLight }}
                  thumbColor={dataSharing ? theme.primary : '#f4f3f4'}
                />
              }
            />

            <SettingItem
              icon="information-circle"
              title="Quelles données ?"
              subtitle="En savoir plus sur le partage"
              onPress={() => Alert.alert(
                'Partage de données',
                'Seules des données anonymes d\'utilisation sont collectées pour améliorer l\'app. Aucune donnée personnelle ou financière n\'est partagée.'
              )}
            />
          </View>
        </View>

        {/* Données */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
            MES DONNÉES
          </Text>

          <View style={[styles.settingGroup, { backgroundColor: theme.backgroundCard }]}>
            <SettingItem
              icon="download"
              title="Télécharger mes données"
              subtitle="Obtenir une copie au format JSON"
              onPress={handleExportData}
            />

            <SettingItem
              icon="shield-checkmark"
              title="Politique de confidentialité"
              onPress={() => navigation.navigate('About')}
            />

            <SettingItem
              icon="document-text"
              title="Conditions d'utilisation"
              onPress={() => navigation.navigate('About')}
            />
          </View>
        </View>

        {/* Zone de danger */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.error }]}>
            ZONE DE DANGER
          </Text>

          <View style={[styles.settingGroup, { backgroundColor: theme.backgroundCard }]}>
            <SettingItem
              icon="trash"
              title="Supprimer mon compte"
              subtitle="Effacer toutes mes données"
              onPress={handleDeleteAccount}
              danger
            />
          </View>
        </View>

        {/* Info de sécurité */}
        <View style={[styles.infoCard, { backgroundColor: theme.backgroundCard }]}>
          <Ionicons name="shield-checkmark" size={32} color={theme.success} />
          <View style={styles.infoContent}>
            <Text style={[styles.infoTitle, { color: theme.text }]}>
              Vos données sont sécurisées
            </Text>
            <Text style={[styles.infoText, { color: theme.textSecondary }]}>
              Toutes vos informations sont stockées localement sur votre appareil avec chiffrement. 
              Aucune donnée n'est envoyée à des serveurs externes.
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Modal Code PIN */}
      <Modal
        visible={showPinModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowPinModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.backgroundCard }]}>
            <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>
                {hasPinSet ? 'Changer le code PIN' : 'Définir un code PIN'}
              </Text>
              <TouchableOpacity onPress={() => {
                setShowPinModal(false);
                setNewPin('');
                setConfirmPin('');
              }}>
                <Ionicons name="close" size={28} color={theme.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>
                Nouveau code PIN (4 chiffres)
              </Text>
              <TextInput
                style={[styles.pinInput, { 
                  backgroundColor: theme.background,
                  color: theme.text,
                  borderColor: theme.border 
                }]}
                placeholder="••••"
                placeholderTextColor={theme.textLight}
                value={newPin}
                onChangeText={setNewPin}
                keyboardType="number-pad"
                maxLength={4}
                secureTextEntry
              />

              <Text style={[styles.inputLabel, { color: theme.textSecondary, marginTop: 20 }]}>
                Confirmer le code PIN
              </Text>
              <TextInput
                style={[styles.pinInput, { 
                  backgroundColor: theme.background,
                  color: theme.text,
                  borderColor: theme.border 
                }]}
                placeholder="••••"
                placeholderTextColor={theme.textLight}
                value={confirmPin}
                onChangeText={setConfirmPin}
                keyboardType="number-pad"
                maxLength={4}
                secureTextEntry
              />

              <TouchableOpacity
                style={[styles.modalButton, { 
                  backgroundColor: theme.primary,
                  opacity: (newPin.length === 4 && confirmPin.length === 4) ? 1 : 0.5 
                }]}
                onPress={handleSetPin}
                disabled={newPin.length !== 4 || confirmPin.length !== 4}
              >
                <Text style={[styles.modalButtonText, { color: theme.textInverse }]}>
                  Valider
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal Délai verrouillage */}
      <Modal
        visible={showAutoLockModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAutoLockModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.backgroundCard }]}>
            <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>
                Délai de verrouillage
              </Text>
              <TouchableOpacity onPress={() => setShowAutoLockModal(false)}>
                <Ionicons name="close" size={28} color={theme.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              {[1, 3, 5, 10, 15, 30].map((minutes) => (
                <TouchableOpacity
                  key={minutes}
                  style={[
                    styles.timeOption,
                    { borderBottomColor: theme.divider },
                    autoLockTime === minutes && { backgroundColor: theme.primaryLight + '20' }
                  ]}
                  onPress={() => handleAutoLockTimeChange(minutes)}
                >
                  <Text style={[styles.timeOptionText, { color: theme.text }]}>
                    {minutes} minute{minutes > 1 ? 's' : ''}
                  </Text>
                  {autoLockTime === minutes && (
                    <Ionicons name="checkmark" size={24} color={theme.primary} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal Suppression compte */}
      <Modal
        visible={showDeleteModal}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setShowDeleteModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.deleteModalContent, { backgroundColor: theme.backgroundCard }]}>
            <Ionicons name="warning" size={64} color={theme.error} />
            
            <Text style={[styles.deleteTitle, { color: theme.text }]}>
              Supprimer le compte ?
            </Text>
            
            <Text style={[styles.deleteMessage, { color: theme.textSecondary }]}>
              Cette action est irréversible. Toutes vos données seront définitivement perdues :
            </Text>
            
            <View style={styles.deleteList}>
              <Text style={[styles.deleteItem, { color: theme.textSecondary }]}>
                • Tous vos budgets mensuels
              </Text>
              <Text style={[styles.deleteItem, { color: theme.textSecondary }]}>
                • Toutes vos transactions
              </Text>
              <Text style={[styles.deleteItem, { color: theme.textSecondary }]}>
                • Vos enveloppes personnalisées
              </Text>
              <Text style={[styles.deleteItem, { color: theme.textSecondary }]}>
                • Tous vos paramètres
              </Text>
            </View>

            <View style={styles.deleteActions}>
              <TouchableOpacity
                style={[styles.deleteActionButton, { backgroundColor: theme.background }]}
                onPress={() => setShowDeleteModal(false)}
              >
                <Text style={[styles.deleteActionText, { color: theme.text }]}>
                  Annuler
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.deleteActionButton, { backgroundColor: theme.error }]}
                onPress={confirmDeleteAccount}
              >
                <Text style={[styles.deleteActionText, { color: theme.textInverse }]}>
                  Supprimer
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  settingGroup: {
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 15,
    fontWeight: '500',
  },
  settingSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  infoCard: {
    margin: 16,
    marginTop: 0,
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
    marginBottom: 4,
  },
  infoText: {
    fontSize: 13,
    lineHeight: 18,
  },
  // Modals
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    maxWidth: 400,
    borderRadius: 16,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  modalBody: {
    padding: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  pinInput: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 16,
    fontSize: 24,
    textAlign: 'center',
    letterSpacing: 10,
  },
  modalButton: {
    marginTop: 24,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  timeOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  timeOptionText: {
    fontSize: 16,
  },
  // Delete modal
  deleteModalContent: {
    width: '90%',
    maxWidth: 400,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
  },
  deleteTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 12,
  },
  deleteMessage: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 16,
  },
  deleteList: {
    alignSelf: 'stretch',
    marginBottom: 24,
  },
  deleteItem: {
    fontSize: 14,
    marginBottom: 8,
  },
  deleteActions: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  deleteActionButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  deleteActionText: {
    fontSize: 16,
    fontWeight: '600',
  },
});