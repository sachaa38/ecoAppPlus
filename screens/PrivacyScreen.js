import { Ionicons } from '@expo/vector-icons';
import {
    Linking,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';

export default function PrivacyScreen({ navigation }) {
  const theme = useTheme();

  const Section = ({ title, children }) => (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: theme.text }]}>
        {title}
      </Text>
      <Text style={[styles.sectionContent, { color: theme.textSecondary }]}>
        {children}
      </Text>
    </View>
  );

  const openCNIL = () => {
    Linking.openURL('https://www.cnil.fr');
  };

  const openEUPlatform = () => {
    Linking.openURL('https://ec.europa.eu/consumers/odr');
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={[styles.header, { backgroundColor: theme.backgroundCard }]}>
          <Ionicons name="shield-checkmark" size={48} color={theme.primary} />
          <Text style={[styles.headerTitle, { color: theme.text }]}>
            Politique de Confidentialité
          </Text>
          <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
            Conforme au RGPD • Dernière mise à jour : 14 février 2026
          </Text>
        </View>

        <View style={styles.content}>
          <View style={[styles.rgpdBanner, { backgroundColor: theme.primaryLight + '20' }]}>
            <Ionicons name="information-circle" size={24} color={theme.primary} />
            <Text style={[styles.rgpdText, { color: theme.text }]}>
              Cette politique est conforme au Règlement Général sur la Protection des Données (RGPD) 
              et à la loi française Informatique et Libertés.
            </Text>
          </View>

      <Section title="1. Responsable du traitement">
            <Text style={styles.bold}>Budget Manager{'\n'}</Text>
            Développeur indépendant (Projet passion){'\n'}
            Email : pipouapp@gmail.com{'\n\n'}
            
            Le traitement des données est géré directement par le créateur de l'application. 
            L'application ne dispose pas d'une structure de société commerciale et fonctionne 
            principalement sur une base de stockage local.
          </Section>

          <Section title="2. Données collectées">
            <Text style={styles.bold}>2.1 Données stockées localement{'\n'}</Text>
            Budget Manager fonctionne en mode hors ligne. Les données suivantes sont stockées UNIQUEMENT sur votre appareil :
            {'\n\n'}• Enveloppes budgétaires créées
            {'\n'}• Transactions enregistrées
            {'\n'}• Préférences d'application (devise, langue, thème)
            {'\n'}• Paramètres de sécurité (code PIN haché localement)
            {'\n\n'}
            <Text style={styles.bold}>2.2 Statistiques d'utilisation (Anonymes){'\n'}</Text>
            Pour améliorer l'application sur mon temps libre, je peux collecter des données strictement anonymes :
            {'\n'}• Fonctionnalités les plus utilisées
            {'\n'}• Rapports de crash via les outils standards (Google/Apple)
            {'\n\n'}
            Ces données ne permettent en aucun cas de vous identifier ou de consulter vos finances.
            {'\n\n'}
            <Text style={styles.bold}>2.3 Données de paiement{'\n'}</Text>
            Les paiements pour la version Premium sont gérés exclusivement par Apple (App Store) ou Google (Play Store). 
            Aucune information bancaire ne transite par l'application ou par le développeur.
          </Section>

          <Section title="3. Base légale du traitement">
            Le traitement de vos données repose sur :
            {'\n\n'}• <Text style={styles.bold}>Exécution du service</Text> : pour vous permettre de gérer votre budget.
            {'\n'}• <Text style={styles.bold}>Intérêt légitime</Text> : pour assurer la sécurité locale (Code PIN) et améliorer l'app.
          </Section>

          <Section title="5. Durée de conservation">
            <Text style={styles.bold}>5.1 Données locales{'\n'}</Text>
            Vos données restent sur votre appareil. Elles sont supprimées si :
            {'\n'}• Vous désinstallez l'Application
            {'\n'}• Vous videz le cache/les données de l'app dans vos réglages
          </Section>

          <Section title="6. Partage des données">
            <Text style={styles.bold}>Vos données financières ne sont JAMAIS partagées ni vendues.{'\n\n'}</Text>
            Tout reste dans la mémoire de votre téléphone. Aucun serveur tiers ne stocke vos comptes.
          </Section>

          <Section title="8. Vos droits (RGPD)">
            Conformément au RGPD, vous gardez le contrôle total sur vos données stockées localement. 
            Vous pouvez les modifier ou les supprimer à tout moment directement depuis l'application.
            {'\n\n'}
            Pour toute question relative à vos droits, contactez-moi à : pipouapp@gmail.com
          </Section>

          <Section title="9. Sécurité des données">
            L'application utilise les standards de sécurité de votre système (iOS/Android) :
            {/* {'\n\n'}• <Text style={styles.bold}>Hachage</Text> du code PIN en local
            {'\n'}• <Text style={styles.bold}>Biométrie</Text> (Face ID / Touch ID) si activée */}
            {'\n'}• <Text style={styles.bold}>Zéro transmission</Text> cloud de vos dépenses
          </Section>

          <Section title="13. Réclamations">
            Pour toute question ou problème, vous pouvez :
            {'\n\n'}
            <Text style={styles.bold}>1. Me contacter directement{'\n'}</Text>
            Email : pipouapp@gmail.com
            {'\n\n'}
            <Text style={styles.bold}>2. Saisir la CNIL{'\n'}</Text>
            Si vous estimez que vos droits ne sont pas respectés (www.cnil.fr).
          </Section>

          <Section title="14. Contact">
            Pour toute suggestion ou question concernant ce projet passion :
            {'\n\n'}
            Email : <Text style={styles.bold}>pipouapp@gmail.com</Text>
          </Section>

          <View style={styles.linksSection}>
            <Text style={[styles.linksTitle, { color: theme.text }]}>
              Liens utiles
            </Text>

            <TouchableOpacity
              style={[styles.linkButton, { backgroundColor: theme.backgroundCard }]}
              onPress={openCNIL}
            >
              <Ionicons name="open-outline" size={20} color={theme.primary} />
              <Text style={[styles.linkText, { color: theme.text }]}>
                Site de la CNIL
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.linkButton, { backgroundColor: theme.backgroundCard }]}
              onPress={openEUPlatform}
            >
              <Ionicons name="open-outline" size={20} color={theme.primary} />
              <Text style={[styles.linkText, { color: theme.text }]}>
                Plateforme européenne de règlement des litiges
              </Text>
            </TouchableOpacity>
          </View>

          <View style={[styles.footer, { backgroundColor: theme.successLight }]}>
            <Ionicons name="shield-checkmark" size={32} color={theme.success} />
            <View style={styles.footerContent}>
              <Text style={[styles.footerTitle, { color: theme.success }]}>
                Votre vie privée est notre priorité
              </Text>
              <Text style={[styles.footerText, { color: theme.textSecondary }]}>
                Vos données financières restent sur votre appareil. Aucune transmission à des tiers. 
                Conformité totale au RGPD.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 24,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 16,
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 13,
    marginTop: 8,
    textAlign: 'center',
  },
  content: {
    padding: 16,
  },
  rgpdBanner: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    alignItems: 'center',
  },
  rgpdText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    marginLeft: 12,
    fontWeight: '500',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  sectionContent: {
    fontSize: 14,
    lineHeight: 22,
  },
  bold: {
    fontWeight: '600',
  },
  linksSection: {
    marginTop: 16,
    marginBottom: 24,
  },
  linksTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  linkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  linkText: {
    fontSize: 14,
    marginLeft: 12,
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    padding: 20,
    borderRadius: 12,
    marginTop: 8,
  },
  footerContent: {
    flex: 1,
    marginLeft: 12,
  },
  footerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  footerText: {
    fontSize: 13,
    lineHeight: 18,
  },
});