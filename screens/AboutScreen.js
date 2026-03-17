import { Ionicons } from '@expo/vector-icons';
import {
  Alert,
  Linking,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';

const APP_VERSION = '1.0.0';
const BUILD_NUMBER = '2026.02.13';

// ✅ À remplacer par ton vrai package ID quand l'app sera publiée
const PLAY_STORE_PACKAGE = 'com.tonnom.budgetmanager';
const PLAY_STORE_URL = `https://play.google.com/store/apps/details?id=${PLAY_STORE_PACKAGE}`;

export default function AboutScreen({ navigation }) {
  const theme = useTheme();

  // ===== NOTER L'APPLICATION =====
  const handleRateApp = async () => {
    // Essaie d'abord d'ouvrir directement l'app Play Store installée
    const playStoreAppUrl = `market://details?id=${PLAY_STORE_PACKAGE}`;

    try {
      const canOpenApp = await Linking.canOpenURL(playStoreAppUrl);

      if (canOpenApp) {
        // Ouvre l'app Play Store directement (meilleure UX)
        await Linking.openURL(playStoreAppUrl);
      } else {
        // Fallback : ouvre le navigateur web
        await Linking.openURL(PLAY_STORE_URL);
      }
    } catch (error) {
      // L'app n'est pas encore publiée ou erreur
      Alert.alert(
        'Bientôt disponible',
        'L\'application sera bientôt disponible sur le Play Store.\n\nMerci pour votre soutien ! 🙏',
        [{ text: 'OK' }]
      );
    }
  };

  // ===== PARTAGER L'APPLICATION =====
  const handleShareApp = async () => {
    try {
      const result = await Share.share(
        {
          // Message affiché dans toutes les apps (WhatsApp, SMS, email...)
          message:
            `💰 Je gère mon budget avec Budget Manager !\n\n` +
            `Cette app m'aide à organiser mes dépenses avec le système d'enveloppes.\n\n` +
            `📱 Télécharge-la gratuitement :\n${PLAY_STORE_URL}`,

          // Titre pour certaines apps (email, etc.)
          title: 'Budget Manager - Gestion de budget',
        },
        {
          // Titre de la feuille de partage Android
          dialogTitle: 'Partager Budget Manager',
        }
      );

      // Feedback selon l'action de l'utilisateur
      if (result.action === Share.sharedAction) {
        if (result.activityType) {
          console.log('✅ Partagé via:', result.activityType);
        } else {
          console.log('✅ Partage effectué');
        }
      } else if (result.action === Share.dismissedAction) {
        console.log('❌ Partage annulé');
      }
    } catch (error) {
      Alert.alert('Erreur', 'Impossible d\'ouvrir le menu de partage.');
      console.error('Erreur partage:', error);
    }
  };

  const handleContactSupport = () => {
    Linking.openURL('mailto:pipouapp@gmail.com?subject=Support Budget Manager&body=Version: ' + APP_VERSION);
  };

  const handlePrivacyPolicy = () => {
    navigation.navigate('Privacy');
  };

  const handleTerms = () => {
    navigation.navigate('Terms');
  };

  const AboutItem = ({ icon, iconColor, title, subtitle, onPress, showChevron = true }) => (
    <TouchableOpacity
      style={[styles.aboutItem, { borderBottomColor: theme.divider }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.aboutLeft}>
        <View style={[
          styles.iconContainer,
          { backgroundColor: (iconColor || theme.primary) + '20' }
        ]}>
          <Ionicons name={icon} size={22} color={iconColor || theme.primary} />
        </View>
        <View style={styles.aboutContent}>
          <Text style={[styles.aboutTitle, { color: theme.text }]}>
            {title}
          </Text>
          {subtitle && (
            <Text style={[styles.aboutSubtitle, { color: theme.textSecondary }]}>
              {subtitle}
            </Text>
          )}
        </View>
      </View>
      {showChevron && (
        <Ionicons name="chevron-forward" size={20} color={theme.textLight} />
      )}
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Logo et version */}
        <View style={[styles.logoSection, { backgroundColor: theme.backgroundCard }]}>
          <View style={[styles.logoContainer, { backgroundColor: theme.primaryLight + '30' }]}>
            <Ionicons name="wallet" size={48} color={theme.primary} />
          </View>
          <Text style={[styles.appName, { color: theme.text }]}>
            Budget Manager
          </Text>
          <Text style={[styles.appVersion, { color: theme.textSecondary }]}>
            Version {APP_VERSION}
          </Text>
          <Text style={[styles.buildNumber, { color: theme.textLight }]}>
            Build {BUILD_NUMBER}
          </Text>
        </View>

        {/* Actions */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
            ACTIONS
          </Text>
          <View style={[styles.aboutGroup, { backgroundColor: theme.backgroundCard }]}>
            <AboutItem
              icon="star"
              iconColor="#FFD700"
              title="Noter l'application"
              subtitle="Aidez-nous sur le Play Store ⭐"
              onPress={handleRateApp}
            />
            <AboutItem
              icon="share-social"
              iconColor={theme.primary}
              title="Partager l'app"
              subtitle="Recommandez à vos amis"
              onPress={handleShareApp}
            />
            <AboutItem
              icon="mail"
              iconColor={theme.success}
              title="Nous contacter"
              subtitle="pipouapp@gmail.com"
              onPress={handleContactSupport}
            />
          </View>
        </View>

        {/* Informations légales */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
            INFORMATIONS LÉGALES
          </Text>
          <View style={[styles.aboutGroup, { backgroundColor: theme.backgroundCard }]}>
            <AboutItem
              icon="shield-outline"
              title="Politique de confidentialité"
              onPress={handlePrivacyPolicy}
            />
            <AboutItem
              icon="document-text-outline"
              title="Conditions d'utilisation"
              onPress={handleTerms}
            />
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: theme.textLight }]}>
            Fait avec ❤️ pour mieux gérer son budget
          </Text>
          <Text style={[styles.footerCopyright, { color: theme.textLight }]}>
            © 2026 Budget Manager. Tous droits réservés.
          </Text>
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  logoSection: {
    padding: 40,
    alignItems: 'center',
  },
  logoContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  appName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  appVersion: {
    fontSize: 16,
    marginBottom: 4,
  },
  buildNumber: {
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
  aboutGroup: {
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  aboutItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
  },
  aboutLeft: {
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
  aboutContent: {
    flex: 1,
  },
  aboutTitle: {
    fontSize: 15,
    fontWeight: '500',
  },
  aboutSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  footer: {
    padding: 24,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 13,
    marginBottom: 4,
  },
  footerCopyright: {
    fontSize: 11,
  },
});
