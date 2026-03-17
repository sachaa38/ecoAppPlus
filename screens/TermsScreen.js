import { Ionicons } from '@expo/vector-icons';
import {
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';

export default function TermsScreen({ navigation }) {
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

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={[styles.header, { backgroundColor: theme.backgroundCard }]}>
          <Ionicons name="document-text" size={48} color={theme.primary} />
          <Text style={[styles.headerTitle, { color: theme.text }]}>
            Conditions Générales d'Utilisation
          </Text>
          <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
            Dernière mise à jour : 14 février 2026
          </Text>
        </View>

        <View style={styles.content}>
         <Section title="1. Acceptation des conditions">
            En téléchargeant, installant ou utilisant l'application Budget Manager (ci-après "l'Application"), 
            vous acceptez d'être lié par les présentes Conditions Générales d'Utilisation (CGU). 
            L'Application est un projet développé de manière indépendante par un particulier. 
            Si vous n'acceptez pas ces conditions, veuillez ne pas utiliser l'Application.
          </Section>

          <Section title="2. Description du service">
            Budget Manager est une application de gestion budgétaire personnelle qui permet aux utilisateurs de :
            {'\n\n'}• Créer et gérer des enveloppes budgétaires
            {'\n'}• Suivre leurs dépenses et transactions
            {'\n'}• Visualiser des statistiques financières
            {'\n'}• Personnaliser l'interface (Thèmes)
            {'\n\n'}L'Application fonctionne principalement en mode hors ligne et stocke les données localement sur votre appareil.
          </Section>

          <Section title="3. Compte utilisateur et données">
            <Text style={styles.bold}>3.1 Absence de compte{'\n'}</Text>
            L'Application ne nécessite pas la création d'un compte sur un serveur distant. Vos données sont liées à votre appareil.
            {'\n\n'}
            <Text style={styles.bold}>3.2 Responsabilité des données{'\n'}</Text>
            Toutes les données étant stockées localement, le développeur ne peut être tenu responsable de la perte de données en cas de suppression de l'application, de perte ou de panne de l'appareil.
          </Section>

          <Section title="5. Abonnement Premium">
            <Text style={styles.bold}>5.1 Services Premium{'\n'}</Text>
            L'Application propose des fonctionnalités supplémentaires via un achat unique ou abonnement géré par les stores.
            {'\n\n'}
            <Text style={styles.bold}>5.2 Tarifs et paiement{'\n'}</Text>
            Le paiement est exclusivement traité par Apple (App Store) ou Google (Play Store). Le développeur n'a accès à aucune information de paiement.
            {'\n\n'}
            <Text style={styles.bold}>5.4 Droit de rétractation{'\n'}</Text>
            Pour toute demande de remboursement, l'utilisateur doit s'adresser directement au support de l'App Store ou du Google Play Store, conformément aux politiques de ces plateformes.
          </Section>

          <Section title="6. Propriété intellectuelle">
            L'Application, son nom, son code source et son design sont la propriété exclusive du développeur. 
            Toute reproduction ou redistribution sans accord préalable est interdite.
          </Section>

          <Section title="7. Limitation de responsabilité">
            <Text style={styles.bold}>7.1 Absence de garantie{'\n'}</Text>
            L'Application est fournie "en l'état". Bien que je m'efforce de corriger les bugs sur mon temps libre, je ne garantis pas un fonctionnement sans erreurs.
            {'\n\n'}
            <Text style={styles.bold}>7.2 Conseils financiers{'\n'}</Text>
            Budget Manager est un outil technique. Il ne constitue en aucun cas un conseil financier professionnel. Vous êtes seul responsable de vos décisions économiques.
          </Section>

          <Section title="11. Loi applicable">
            Les présentes CGU sont régies par le droit français. En cas de litige, une solution amiable sera privilégiée avant toute action devant les tribunaux compétents.
          </Section>

          <Section title="12. Contact">
            Pour toute question ou signalement de bug concernant ce projet :
            {'\n\n'}• Email : <Text style={styles.bold}>pipouapp@gmail.com</Text>
          </Section>

          <View style={[styles.footer, { backgroundColor: theme.backgroundCard }]}>
            <Ionicons name="shield-checkmark" size={24} color={theme.success} />
            <Text style={[styles.footerText, { color: theme.textSecondary }]}>
              Budget Manager s'engage à respecter vos droits et à assurer la transparence de nos services.
            </Text>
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
  },
  content: {
    padding: 16,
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
  footer: {
    flexDirection: 'row',
    padding: 20,
    borderRadius: 12,
    marginTop: 16,
    alignItems: 'center',
  },
  footerText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    marginLeft: 12,
  },
});