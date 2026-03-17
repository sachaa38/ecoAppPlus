import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../contexts/ThemeContext';
import { useBudgetStore } from '../store/budgetStore';
import { useSettingsStore } from '../store/settingsStore';

const LANGUAGES = [
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
  { code: 'en', name: 'English', flag: '🇬🇧' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
  { code: 'it', name: 'Italiano', flag: '🇮🇹' },
  { code: 'pt', name: 'Português', flag: '🇵🇹' },
  { code: 'ar', name: 'العربية', flag: '🇲🇦' },
  { code: 'ru', name: 'Русский', flag: '🇷🇺' },
];

export default function ProfileScreen({ navigation }) {
  const theme = useTheme();
  
  const userName = useSettingsStore(state => state.userName);
  const userEmail = useSettingsStore(state => state.userEmail);
  const updateSetting = useSettingsStore(state => state.updateSetting);
  
  // Premium
  const isPremium = useBudgetStore(state => state.isPremium);
  const setPremium = useBudgetStore(state => state.setPremium);

  const [name, setName] = useState(userName || '');
  const [email, setEmail] = useState(userEmail || '');
  const [hasChanges, setHasChanges] = useState(false);
  
  // Avatar
  const [avatarUri, setAvatarUri] = useState(null);
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  
  // Langue
  const [selectedLanguage, setSelectedLanguage] = useState('fr');
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    // Charger l'avatar
    const savedAvatar = await AsyncStorage.getItem('userAvatar');
    if (savedAvatar) {
      setAvatarUri(savedAvatar);
    }
    
    // Charger la langue
    const savedLanguage = await AsyncStorage.getItem('userLanguage');
    if (savedLanguage) {
      setSelectedLanguage(savedLanguage);
    }
  };

  const handleNameChange = (text) => {
    setName(text);
    setHasChanges(true);
  };

  const handleEmailChange = (text) => {
    setEmail(text);
    setHasChanges(true);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Erreur', 'Veuillez saisir votre nom');
      return;
    }

    if (email && !email.includes('@')) {
      Alert.alert('Erreur', 'Veuillez saisir une adresse email valide');
      return;
    }

    await updateSetting('userName', name.trim());
    await updateSetting('userEmail', email.trim());
    
    setHasChanges(false);
    Alert.alert('Succès', 'Profil mis à jour');
  };

  // ===== AVATAR =====
  const handleChangeAvatar = () => {
    setShowAvatarModal(true);
  };

  const requestPermissions = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission requise',
        'Nous avons besoin de votre permission pour accéder à vos photos.'
      );
      return false;
    }
    return true;
  };

  const pickImageFromGallery = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      const uri = result.assets[0].uri;
      setAvatarUri(uri);
      await AsyncStorage.setItem('userAvatar', uri);
      setShowAvatarModal(false);
      Alert.alert('Succès', 'Photo de profil mise à jour');
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission requise',
        'Nous avons besoin de votre permission pour accéder à la caméra.'
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      const uri = result.assets[0].uri;
      setAvatarUri(uri);
      await AsyncStorage.setItem('userAvatar', uri);
      setShowAvatarModal(false);
      Alert.alert('Succès', 'Photo de profil mise à jour');
    }
  };

  const removeAvatar = async () => {
    Alert.alert(
      'Supprimer la photo',
      'Êtes-vous sûr de vouloir supprimer votre photo de profil ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            setAvatarUri(null);
            await AsyncStorage.removeItem('userAvatar');
            setShowAvatarModal(false);
            Alert.alert('Succès', 'Photo de profil supprimée');
          },
        },
      ]
    );
  };

  // ===== LANGUE =====
  const handleLanguageChange = async (languageCode) => {
    setSelectedLanguage(languageCode);
    await AsyncStorage.setItem('userLanguage', languageCode);
    setShowLanguageModal(false);
    
    Alert.alert(
      'Langue modifiée',
      `Langue changée en ${LANGUAGES.find(l => l.code === languageCode)?.name}`
    );
  };

  const getLanguageName = () => {
    const lang = LANGUAGES.find(l => l.code === selectedLanguage);
    return lang ? `${lang.flag} ${lang.name}` : 'Français';
  };

  // ===== PREMIUM =====
  const handleSubscribe = () => {
    navigation.navigate('Premium');
  };

  const handleCancelSubscription = () => {
    Alert.alert(
      'Annuler l\'abonnement Premium',
      'Êtes-vous sûr de vouloir annuler votre abonnement Premium ? Vous perdrez l\'accès aux fonctionnalités suivantes :\n\n• Enveloppes illimitées\n• Statistiques avancées\n• Historique complet\n• Thèmes personnalisés\n• Export de données',
      [
        { text: 'Non, conserver Premium', style: 'cancel' },
        {
          text: 'Oui, annuler',
          style: 'destructive',
          onPress: async () => {
            await setPremium(false);
            Alert.alert(
              'Abonnement annulé',
              'Votre abonnement Premium a été annulé. Vous conservez l\'accès jusqu\'à la fin de la période de facturation en cours.'
            );
          },
        },
      ]
    );
  };

  const handleManageSubscription = () => {
    Alert.alert(
      'Gérer l\'abonnement',
      'Pour gérer votre abonnement, rendez-vous dans les paramètres de votre compte App Store ou Google Play.',
      [
        {
          text: 'OK',
          onPress: () => {
            // Optionnel: Ouvrir les paramètres du store
            // Linking.openURL('https://apps.apple.com/account/subscriptions');
            // ou pour Android: Linking.openURL('https://play.google.com/store/account/subscriptions');
          },
        },
      ]
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background, paddingBottom: Math.max(insets.bottom, 54) + 16 }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Avatar */}
        <View style={[styles.avatarSection, { backgroundColor: theme.backgroundCard }]}>
          <TouchableOpacity
            style={[styles.avatarContainer, { borderColor: theme.primary }]}
            onPress={handleChangeAvatar}
          >
            {avatarUri ? (
              <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
            ) : (
              <View style={[styles.avatar, { backgroundColor: theme.primaryLight + '30' }]}>
                <Ionicons name="person" size={60} color={theme.primary} />
              </View>
            )}
            <View style={[styles.editAvatarButton, { backgroundColor: theme.primary }]}>
              <Ionicons name="camera" size={16} color={theme.textInverse} />
            </View>
          </TouchableOpacity>
          <Text style={[styles.avatarHint, { color: theme.textSecondary }]}>
            Touchez pour modifier
          </Text>
        </View>

        {/* Informations personnelles */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
            INFORMATIONS PERSONNELLES
          </Text>

          <View style={[styles.inputGroup, { backgroundColor: theme.backgroundCard }]}>
            <View style={styles.textInputItem}>
              <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>
                Nom complet
              </Text>
              <TextInput
                style={[styles.input, { color: theme.text }]}
                placeholder="Votre nom"
                placeholderTextColor={theme.textLight}
                value={name}
                onChangeText={handleNameChange}
                maxLength={50}
              />
            </View>

            <View style={[styles.divider, { backgroundColor: theme.divider }]} />

            <View style={styles.textInputItem}>
              <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>
                Email
              </Text>
              <TextInput
                style={[styles.input, { color: theme.text }]}
                placeholder="votre@email.com"
                placeholderTextColor={theme.textLight}
                value={email}
                onChangeText={handleEmailChange}
                keyboardType="email-address"
                autoCapitalize="none"
                maxLength={100}
              />
            </View>
          </View>
        </View>
    
<View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
            SÉCURITÉ ET DONNÉES
          </Text>
          <View style={[styles.inputGroup, { backgroundColor: theme.backgroundCard, opacity: 0.8 }]}>
            <View style={styles.preferenceItem}>
              <View style={styles.preferenceLeft}>
                <Ionicons name="cloud-upload" size={24} color={theme.textLight} />
                <View style={{ marginLeft: 12 }}>
                  <Text style={[styles.preferenceLabel, { color: theme.text, marginLeft: 0 }]}>
                    Sauvegarde Cloud
                  </Text>
                  <Text style={{ fontSize: 12, color: theme.textSecondary }}>
                    Synchronisez vos données sur tous vos appareils
                  </Text>
                </View>
              </View>
              <View style={[styles.soonBadge, { backgroundColor: theme.primaryLight + '20' }]}>
                <Text style={[styles.soonBadgeText, { color: theme.primary }]}>BIENTÔT</Text>
              </View>
            </View>
          </View>
        </View>
        {/* Abonnement Premium */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
            ABONNEMENT
          </Text>

          {isPremium ? (
            // Utilisateur Premium
            <View style={[styles.premiumCard, { backgroundColor: theme.backgroundCard }]}>
              <View style={styles.premiumHeader}>
                <View style={[styles.premiumBadge, { backgroundColor: theme.successLight }]}>
                  <Ionicons name="diamond" size={24} color={theme.success} />
                  <Text style={[styles.premiumBadgeText, { color: theme.success }]}>
                    Premium
                  </Text>
                </View>
              </View>

              <View style={styles.premiumContent}>
                <Text style={[styles.premiumTitle, { color: theme.text }]}>
                  Abonnement actif
                </Text>
                <Text style={[styles.premiumSubtitle, { color: theme.textSecondary }]}>
                  Vous avez accès à toutes les fonctionnalités Premium
                </Text>
              </View>

              <View style={styles.premiumFeatures}>
                <View style={styles.premiumFeature}>
                  <Ionicons name="checkmark-circle" size={20} color={theme.success} />
                  <Text style={[styles.premiumFeatureText, { color: theme.textSecondary }]}>
                    Enveloppes illimitées
                  </Text>
                </View>
                <View style={styles.premiumFeature}>
                  <Ionicons name="checkmark-circle" size={20} color={theme.success} />
                  <Text style={[styles.premiumFeatureText, { color: theme.textSecondary }]}>
                    Statistiques avancées
                  </Text>
                </View>
                <View style={styles.premiumFeature}>
                  <Ionicons name="checkmark-circle" size={20} color={theme.success} />
                  <Text style={[styles.premiumFeatureText, { color: theme.textSecondary }]}>
                    Historique complet
                  </Text>
                </View>
              </View>

              <View style={styles.premiumActions}>
                <TouchableOpacity
                  style={[styles.manageButton, { 
                    backgroundColor: theme.background,
                    borderColor: theme.border 
                  }]}
                  onPress={handleManageSubscription}
                >
                  <Ionicons name="settings-outline" size={20} color={theme.text} />
                  <Text style={[styles.manageButtonText, { color: theme.text }]}>
                    Gérer l'abonnement
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.cancelButton, { 
                    backgroundColor: theme.errorLight,
                    borderColor: theme.error 
                  }]}
                  onPress={handleCancelSubscription}
                >
                  <Ionicons name="close-circle-outline" size={20} color={theme.error} />
                  <Text style={[styles.cancelButtonText, { color: theme.error }]}>
                    Annuler
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            // Utilisateur gratuit
            <TouchableOpacity
              style={[styles.upgradCard, { 
                backgroundColor: theme.backgroundCard,
                borderColor: '#FFD700' 
              }]}
              onPress={handleSubscribe}
            >
              <View style={styles.upgradIcon}>
                <Ionicons name="diamond" size={32} color="#FFD700" />
              </View>
              <View style={styles.upgradContent}>
                <Text style={[styles.upgradTitle, { color: theme.text }]}>
                  Passez à Premium
                </Text>
                <Text style={[styles.upgradSubtitle, { color: theme.textSecondary }]}>
                  Débloquez toutes les fonctionnalités
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={24} color={theme.primary} />
            </TouchableOpacity>
          )}
        </View>

        {/* Préférences */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
            PRÉFÉRENCES
          </Text>

          <View style={[styles.inputGroup, { backgroundColor: theme.backgroundCard }]}>
            <TouchableOpacity
              style={styles.preferenceItem}
              // onPress={() => setShowLanguageModal(true)}
            >
              <View style={styles.preferenceLeft}>
                <Ionicons name="language" size={24} color={theme.primary} />
                <Text style={[styles.preferenceLabel, { color: theme.text }]}>
                  Langue
                </Text>
              </View>
              <View style={styles.preferenceRight}>
                <Text style={[styles.preferenceValue, { color: theme.textSecondary }]}>
                  {getLanguageName()}
                </Text>
                <Ionicons name="chevron-forward" size={20} color={theme.textLight} />
              </View>
              <View style={[styles.soonBadge, { backgroundColor: theme.primaryLight + '20', opacity: 0.8  }]}>
                <Text style={[styles.soonBadgeText, { color: theme.primary }]}>BIENTÔT</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Bouton de sauvegarde */}
      {hasChanges && (
        <View style={[styles.footer, { 
          backgroundColor: theme.backgroundCard,
          borderTopColor: theme.border,
          paddingBottom: Math.max(insets.bottom, 54) + 16 

        }]}>
          <TouchableOpacity
            style={[styles.saveButton, { backgroundColor: theme.primary }]}
            onPress={handleSave}
          >
            <Text style={[styles.saveButtonText, { color: theme.textInverse }]}>
              Enregistrer les modifications
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Modal Avatar */}
      <Modal
        visible={showAvatarModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAvatarModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.backgroundCard }]}>
            <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>
                Photo de profil
              </Text>
              <TouchableOpacity onPress={() => setShowAvatarModal(false)}>
                <Ionicons name="close" size={28} color={theme.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <TouchableOpacity
                style={[styles.avatarOption, { borderBottomColor: theme.divider }]}
                onPress={takePhoto}
              >
                <View style={[styles.avatarOptionIcon, { backgroundColor: theme.primaryLight + '30' }]}>
                  <Ionicons name="camera" size={24} color={theme.primary} />
                </View>
                <Text style={[styles.avatarOptionText, { color: theme.text }]}>
                  Prendre une photo
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.avatarOption, { borderBottomColor: theme.divider }]}
                onPress={pickImageFromGallery}
              >
                <View style={[styles.avatarOptionIcon, { backgroundColor: theme.primaryLight + '30' }]}>
                  <Ionicons name="images" size={24} color={theme.primary} />
                </View>
                <Text style={[styles.avatarOptionText, { color: theme.text }]}>
                  Choisir depuis la galerie
                </Text>
              </TouchableOpacity>

              {avatarUri && (
                <TouchableOpacity
                  style={[styles.avatarOption, { borderBottomWidth: 0 }]}
                  onPress={removeAvatar}
                >
                  <View style={[styles.avatarOptionIcon, { backgroundColor: theme.errorLight }]}>
                    <Ionicons name="trash" size={24} color={theme.error} />
                  </View>
                  <Text style={[styles.avatarOptionText, { color: theme.error }]}>
                    Supprimer la photo
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal Langue */}
      <Modal
        visible={showLanguageModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowLanguageModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.backgroundCard }]}>
            <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>
                Choisir une langue
              </Text>
              <TouchableOpacity onPress={() => setShowLanguageModal(false)}>
                <Ionicons name="close" size={28} color={theme.text} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              {LANGUAGES.map((language) => (
                <TouchableOpacity
                  key={language.code}
                  style={[
                    styles.languageOption,
                    { borderBottomColor: theme.divider },
                    selectedLanguage === language.code && { 
                      backgroundColor: theme.primaryLight + '20' 
                    }
                  ]}
                  onPress={() => handleLanguageChange(language.code)}
                >
                  <View style={styles.languageLeft}>
                    <Text style={styles.languageFlag}>{language.flag}</Text>
                    <Text style={[styles.languageName, { color: theme.text }]}>
                      {language.name}
                    </Text>
                  </View>
                  {selectedLanguage === language.code && (
                    <Ionicons name="checkmark-circle" size={24} color={theme.primary} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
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
  avatarSection: {
    padding: 32,
    alignItems: 'center',
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 8,
    borderWidth: 4,
    borderRadius: 60,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  editAvatarButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFF',
  },
  avatarHint: {
    fontSize: 12,
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 12,
  },
  inputGroup: {
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  textInputItem: {
    padding: 16,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 8,
  },
  input: {
    fontSize: 16,
  },
  divider: {
    height: 1,
    marginHorizontal: 16,
  },
  // Premium section
  premiumCard: {
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  premiumHeader: {
    marginBottom: 16,
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  premiumBadgeText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  premiumContent: {
    marginBottom: 16,
  },
  premiumTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  premiumSubtitle: {
    fontSize: 14,
  },
  premiumFeatures: {
    marginBottom: 20,
  },
  premiumFeature: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  premiumFeatureText: {
    fontSize: 14,
    marginLeft: 8,
  },
  premiumActions: {
    flexDirection: 'row',
    gap: 12,
  },
  manageButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  manageButtonText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  cancelButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  upgradCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  upgradIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FFF9E6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  upgradContent: {
    flex: 1,
  },
  upgradTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  upgradSubtitle: {
    fontSize: 13,
  },
  // Preferences
  preferenceItem: {
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  preferenceLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  preferenceLabel: {
    fontSize: 16,
    marginLeft: 12,
  },
  preferenceRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  preferenceValue: {
    fontSize: 16,
    marginRight: 8,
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
  // Modals
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '70%',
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
    maxHeight: 400,
  },
  // Avatar options
  avatarOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  avatarOptionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarOptionText: {
    fontSize: 16,
    flex: 1,
  },
  // Language options
  languageOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
  },
  languageLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  languageFlag: {
    fontSize: 32,
    marginRight: 12,
  },
  languageName: {
    fontSize: 16,
    fontWeight: '500',
  },
  soonBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  soonBadgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
});