import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  getOfferings,
  openSubscriptionManagement,
  purchasePackage,
  restorePurchases,
} from '../config/purchases';
import { useTheme } from '../contexts/ThemeContext';
import { useBudgetStore } from '../store/budgetStore';

const FEATURES = [
  {
    icon: 'infinite',
    title: 'Enveloppes illimitées',
    description: 'Créez autant d\'enveloppes que nécessaire',
  },
  {
    icon: 'stats-chart',
    title: 'Statistiques avancées',
    description: 'Graphiques détaillés et analyses de tendances',
  },
  {
    icon: 'time',
    title: 'Historique complet',
    description: 'Accédez à tous vos mois précédents',
  },
  {
    icon: 'download',
    title: 'Export de données',
    description: 'Exportez vos données en CSV ou JSON',
  },
  {
    icon: 'color-palette',
    title: 'Thèmes personnalisés',
    description: 'Personnalisez l\'apparence de l\'app',
  },
  {
    icon: 'shield-checkmark',
    title: 'Support prioritaire',
    description: 'Assistance rapide et dédiée',
  },
];

export default function PremiumScreen({ navigation }) {
  const theme = useTheme();

  const isPremium = useBudgetStore(state => state.isPremium);
  const setPremium = useBudgetStore(state => state.setPremium);

  const [offerings, setOfferings] = useState(null);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);

  useEffect(() => {
    loadOfferings();
  }, []);

const loadOfferings = async () => {
  try {
    setLoading(true);
    const current = await getOfferings();

    if (current && current.availablePackages) {
      // ✅ SOLUTION 1 : Utiliser 'includes' pour ignorer le suffixe du Base Plan
      // ✅ OU SOLUTION 2 : Filtrer par l'identifiant du PACKAGE (yearly/monthly)
      const validPackages = current.availablePackages.filter(pkg => 
        pkg.identifier === 'monthly' || 
        pkg.identifier === 'yearly' ||
        pkg.product.identifier.includes('premium_monthly') || 
        pkg.product.identifier.includes('premium_yearly')
      );

      console.log('✅ Packages trouvés après filtre:', validPackages);

      if (validPackages.length > 0) {
        setOfferings({
          ...current,
          availablePackages: validPackages
        });
        
        // Sélection intelligente du package par défaut
        const yearly = validPackages.find(p => p.identifier === 'yearly');
        setSelectedPackage(yearly || validPackages[0]);
      } else {
        // C'est ici que tu tombais avant !
        console.warn('⚠️ Aucun package valide trouvé. Voici ce que RC renvoie:', current.availablePackages);
        setOfferings(null);
      }
    }
  } catch (error) {
    console.error('❌ Erreur loadOfferings:', error);
  } finally {
    setLoading(false);
  }
};


  // ===== ACHAT =====
  const handleSubscribe = async () => {
    if (!selectedPackage) return;

    Alert.alert(
      "Confirmer l'abonnement",
      `Abonnement : ${selectedPackage.product.title}\nPrix : ${selectedPackage.product.priceString}\n\nRenouvellement automatique. Annulez à tout moment depuis le Play Store.`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Confirmer',
          onPress: async () => {
            try {
              setPurchasing(true);
              const result = await purchasePackage(selectedPackage);

              if (result.success) {
                const isPremiumNow = result.customerInfo.entitlements.active['premium'] !== undefined;
                await setPremium(isPremiumNow);

                if (isPremiumNow) {
                  Alert.alert(
                    '🎉 Bienvenue Premium !',
                    'Toutes les fonctionnalités sont maintenant débloquées !',
                    [{ text: 'Génial !', onPress: () => navigation.goBack() }]
                  );
                }
              } else if (!result.cancelled) {
                Alert.alert('Erreur', result.error || 'L\'achat a échoué.');
              }
            } finally {
              setPurchasing(false);
            }
          },
        },
      ]
    );
  };

  // ===== RESTAURATION =====
  const handleRestore = async () => {
    try {
      setPurchasing(true);
      const result = await restorePurchases();

      if (result.success) {
        const isPremiumNow = result.customerInfo.entitlements.active['premium'] !== undefined;
        await setPremium(isPremiumNow);

        Alert.alert(
          isPremiumNow ? '✅ Abonnement restauré !' : 'Aucun abonnement',
          isPremiumNow
            ? 'Votre abonnement Premium a été restauré.'
            : 'Aucun abonnement Premium actif trouvé.'
        );
      } else {
        Alert.alert('Erreur', 'Impossible de restaurer les achats.');
      }
    } finally {
      setPurchasing(false);
    }
  };

  // ===== DÉSABONNEMENT =====
  const handleCancelSubscription = () => {
    Alert.alert(
      'Annuler l\'abonnement',
      'Pour annuler votre abonnement, vous serez redirigé vers le Google Play Store.\n\nVous conserverez l\'accès Premium jusqu\'à la fin de la période en cours.',
      [
        { text: 'Garder Premium', style: 'cancel' },
        {
          text: 'Gérer sur Play Store',
          style: 'destructive',
          onPress: openSubscriptionManagement,
        },
      ]
    );
  };

  // ===== ÉCRAN PREMIUM ACTIF =====
  if (isPremium) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={[styles.activeHeader, { backgroundColor: theme.backgroundCard }]}>
            <Ionicons name="diamond" size={72} color="#FFD700" />
            <Text style={[styles.activeTitle, { color: theme.text }]}>
              Version Premium active ✨
            </Text>
            <Text style={[styles.activeSubtitle, { color: theme.textSecondary }]}>
              Profitez de toutes les fonctionnalités !
            </Text>
          </View>

          {/* Liste des avantages actifs */}
          <View style={styles.featuresSection}>
            <Text style={[styles.featuresTitle, { color: theme.text }]}>
              Vos avantages actifs
            </Text>
            {FEATURES.map((feature, index) => (
              <View
                key={index}
                style={[styles.featureCard, { backgroundColor: theme.backgroundCard }]}
              >
                <View style={[
                  styles.featureIconContainer,
                  { backgroundColor: theme.successLight }
                ]}>
                  <Ionicons name={feature.icon} size={24} color={theme.success} />
                </View>
                <View style={styles.featureContent}>
                  <Text style={[styles.featureTitle, { color: theme.text }]}>
                    {feature.title}
                  </Text>
                  <Text style={[styles.featureDescription, { color: theme.textSecondary }]}>
                    {feature.description}
                  </Text>
                </View>
                <Ionicons name="checkmark-circle" size={22} color={theme.success} />
              </View>
            ))}
          </View>

          {/* Gestion abonnement */}
          <View style={[styles.manageSection, { backgroundColor: theme.backgroundCard }]}>
            <Text style={[styles.manageSectionTitle, { color: theme.text }]}>
              Gérer mon abonnement
            </Text>

            <TouchableOpacity
              style={[styles.manageButton, { borderColor: theme.border }]}
              onPress={openSubscriptionManagement}
            >
              <Ionicons name="settings-outline" size={22} color={theme.text} />
              <Text style={[styles.manageButtonText, { color: theme.text }]}>
                Voir sur Google Play
              </Text>
              <Ionicons name="open-outline" size={18} color={theme.textLight} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.cancelButton, { borderColor: theme.error }]}
              onPress={handleCancelSubscription}
            >
              <Ionicons name="close-circle-outline" size={22} color={theme.error} />
              <Text style={[styles.cancelButtonText, { color: theme.error }]}>
                Annuler l'abonnement
              </Text>
              <Ionicons name="chevron-forward" size={18} color={theme.error} />
            </TouchableOpacity>

            <Text style={[styles.cancelNote, { color: theme.textLight }]}>
              L'annulation prend effet à la fin de la période de facturation en cours.
              Vous garderez l'accès Premium jusqu'à cette date.
            </Text>
          </View>
        </ScrollView>

        <View style={[styles.footer, { backgroundColor: theme.backgroundCard, borderTopColor: theme.border }]}>
          <TouchableOpacity
            style={[styles.closeButton, { backgroundColor: theme.primary }]}
            onPress={() => navigation.goBack()}
          >
            <Text style={[styles.closeButtonText, { color: theme.textInverse }]}>
              Fermer
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // ===== ÉCRAN D'ABONNEMENT (NON PREMIUM) =====
  if (loading) {
    return (
      <View style={[styles.container, styles.centered, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary} />
        <Text style={[styles.loadingText, { color: theme.textSecondary }]}>
          Chargement des offres...
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* En-tête */}
        <View style={[styles.header, { backgroundColor: theme.backgroundCard }]}>
          <Ionicons name="diamond" size={64} color="#FFD700" />
          <Text style={[styles.headerTitle, { color: theme.text }]}>
            Passez à Premium
          </Text>
          <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
            Débloquez toutes les fonctionnalités
          </Text>
        </View>

        {/* Plans depuis RevenueCat */}
        {offerings ? (
          <View style={styles.plansSection}>
            {offerings.availablePackages.map((pkg) => {
  const isYearly = pkg.product.identifier === 'premium_yearly';  // ✅ NOUVEAU
  const isSelected = selectedPackage?.product?.identifier === pkg.product.identifier;

              return (
                <TouchableOpacity
                  key={pkg.identifier}
                  style={[
                    styles.planCard,
                    { backgroundColor: theme.backgroundCard, borderColor: theme.border },
                    isSelected && {
                      borderColor: theme.primary,
                      backgroundColor: theme.primaryLight + '20'
                    }
                  ]}
                  onPress={() => setSelectedPackage(pkg)}
                >
                  {isYearly && (
                    <View style={[styles.planBadge, { backgroundColor: theme.success }]}>
                      <Text style={[styles.planBadgeText, { color: theme.textInverse }]}>
                        Économisez 30%
                      </Text>
                    </View>
                  )}

                  <View style={styles.planContent}>
                    <View style={styles.planLeft}>
                      <Text style={[styles.planName, { color: theme.text }]}>
                        {pkg.product.title}
                      </Text>
                      {isYearly && (
                        <Text style={[styles.planSavings, { color: theme.success }]}>
                          Soit plus de 10 € sur 12 mois
                      
                        </Text>
                      )}
                    </View>
                    <View style={styles.planRight}>
                      <Text style={[styles.planPrice, { color: theme.primary }]}>
                        {pkg.product.priceString}
                      </Text>
                      <Text style={[styles.planPeriod, { color: theme.textSecondary }]}>
                        /{isYearly ? 'an' : 'mois'}
                      </Text>
                    </View>
                  </View>

                  {isSelected && (
                    <View style={styles.checkmark}>
                      <Ionicons name="checkmark-circle" size={24} color={theme.primary} />
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        ) : (
          // Fallback si pas de connexion : afficher les prix statiques
          <View style={styles.plansSection}>
            {[
              { id: 'monthly', name: 'Mensuel', price: '2,99 €', period: 'mois' },
              { id: 'yearly', name: 'Annuel', price: '24,99 €', period: 'an', badge: 'Économisez 33%' },
            ].map(plan => (
              <TouchableOpacity
                key={plan.id}
                style={[
                  styles.planCard,
                  { backgroundColor: theme.backgroundCard, borderColor: theme.border },
                  selectedPackage?.identifier === plan.id && {
                    borderColor: theme.primary,
                    backgroundColor: theme.primaryLight + '20',
                  }
                ]}
                onPress={() => setSelectedPackage({ identifier: plan.id, product: { priceString: plan.price } })}
              >
                {plan.badge && (
                  <View style={[styles.planBadge, { backgroundColor: theme.success }]}>
                    <Text style={[styles.planBadgeText, { color: theme.textInverse }]}>
                      {plan.badge}
                    </Text>
                  </View>
                )}
                <View style={styles.planContent}>
                  <Text style={[styles.planName, { color: theme.text }]}>{plan.name}</Text>
                  <View style={styles.planRight}>
                    <Text style={[styles.planPrice, { color: theme.primary }]}>{plan.price}</Text>
                    <Text style={[styles.planPeriod, { color: theme.textSecondary }]}>/{plan.period}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
            <View style={[styles.offlineBanner, { backgroundColor: theme.errorLight }]}>
              <Ionicons name="wifi-outline" size={16} color={theme.error} />
              <Text style={[styles.offlineBannerText, { color: theme.error }]}>
                Connexion requise pour s'abonner
              </Text>
            </View>
          </View>
        )}

        {/* Fonctionnalités */}
        <View style={styles.featuresSection}>
          <Text style={[styles.featuresTitle, { color: theme.text }]}>
            Ce qui est inclus
          </Text>
          {FEATURES.map((feature, index) => (
            <View
              key={index}
              style={[styles.featureCard, { backgroundColor: theme.backgroundCard }]}
            >
              <View style={[
                styles.featureIconContainer,
                { backgroundColor: theme.primaryLight + '30' }
              ]}>
                <Ionicons name={feature.icon} size={24} color={theme.primary} />
              </View>
              <View style={styles.featureContent}>
                <Text style={[styles.featureTitle, { color: theme.text }]}>
                  {feature.title}
                </Text>
                <Text style={[styles.featureDescription, { color: theme.textSecondary }]}>
                  {feature.description}
                </Text>
              </View>
              <Ionicons name="checkmark" size={20} color={theme.success} />
            </View>
          ))}
        </View>

        {/* Garantie */}
        <View style={[styles.guaranteeCard, { backgroundColor: theme.successLight }]}>
          <Ionicons name="shield-checkmark" size={32} color={theme.success} />
          <View style={styles.guaranteeText}>
            <Text style={[styles.guaranteeTitle, { color: theme.success }]}>
              Paiement 100% sécurisé
            </Text>
            <Text style={[styles.guaranteeDescription, { color: theme.success }]}>
              Géré directement par votre boutique d'applications
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Footer */}
      <View style={[styles.footer, { backgroundColor: theme.backgroundCard, borderTopColor: theme.border }]}>
        <TouchableOpacity
          style={[
            styles.subscribeButton,
            { backgroundColor: offerings ? theme.primary : theme.textLight }
          ]}
          onPress={handleSubscribe}
          disabled={purchasing || !offerings}
        >
          {purchasing ? (
            <ActivityIndicator color={theme.textInverse} />
          ) : (
            <>
              <Text style={[styles.subscribeButtonText, { color: theme.textInverse }]}>
                S'abonner maintenant
              </Text>
              {selectedPackage?.product?.priceString && (
                <Text style={[styles.subscribeButtonSubtext, { color: theme.primaryLight }]}>
                  {selectedPackage.product.priceString}
                </Text>
              )}
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.restoreButton}
          onPress={handleRestore}
          disabled={purchasing}
        >
          <Text style={[styles.restoreButtonText, { color: theme.primary }]}>
            Restaurer mes achats
          </Text>
        </TouchableOpacity>

        <Text style={[styles.termsText, { color: theme.textLight }]}>
          Renouvellement automatique. Annulez à tout moment depuis le Play Store.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 16, fontSize: 16 },
  // Header
  header: { padding: 32, alignItems: 'center' },
  headerTitle: { fontSize: 28, fontWeight: 'bold', marginTop: 16, marginBottom: 8 },
  headerSubtitle: { fontSize: 16, textAlign: 'center' },
  // Active header
  activeHeader: { padding: 32, alignItems: 'center' },
  activeTitle: { fontSize: 24, fontWeight: 'bold', marginTop: 16, marginBottom: 8, textAlign: 'center' },
  activeSubtitle: { fontSize: 16, textAlign: 'center' },
  // Plans
  plansSection: { padding: 16, gap: 12 },
  planCard: { borderRadius: 12, padding: 20, borderWidth: 2, position: 'relative' },
  planBadge: { position: 'absolute', top: -10, right: 20, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 },
  planBadgeText: { fontSize: 12, fontWeight: 'bold' },
  planContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  planLeft: { flex: 1 },
  planName: { fontSize: 18, fontWeight: 'bold', marginBottom: 4 },
  planSavings: { fontSize: 13, fontWeight: '500' },
  planRight: { alignItems: 'flex-end' },
  planPrice: { fontSize: 24, fontWeight: 'bold' },
  planPeriod: { fontSize: 14 },
  checkmark: { marginTop: 12 },
  offlineBanner: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 8, gap: 8 },
  offlineBannerText: { fontSize: 13, fontWeight: '500' },
  // Features
  featuresSection: { padding: 16, paddingTop: 8 },
  featuresTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 16 },
  featureCard: { borderRadius: 12, padding: 16, marginBottom: 8, flexDirection: 'row', alignItems: 'center' },
  featureIconContainer: { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  featureContent: { flex: 1 },
  featureTitle: { fontSize: 15, fontWeight: '600', marginBottom: 2 },
  featureDescription: { fontSize: 13 },
  // Guarantee
  guaranteeCard: { margin: 16, marginTop: 8, padding: 20, borderRadius: 12, flexDirection: 'row', alignItems: 'center' },
  guaranteeText: { flex: 1, marginLeft: 16 },
  guaranteeTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 4 },
  guaranteeDescription: { fontSize: 13 },
  // Manage section (premium actif)
  manageSection: { margin: 16, borderRadius: 12, padding: 20 },
  manageSectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 16 },
  manageButton: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 10, borderWidth: 1, marginBottom: 12, gap: 12 },
  manageButtonText: { flex: 1, fontSize: 15, fontWeight: '500' },
  cancelButton: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 10, borderWidth: 1, gap: 12 },
  cancelButtonText: { flex: 1, fontSize: 15, fontWeight: '500' },
  cancelNote: { fontSize: 12, marginTop: 12, lineHeight: 18 },
  // Footer
  footer: { padding: 16, borderTopWidth: 1 },
  subscribeButton: { borderRadius: 12, padding: 18, alignItems: 'center', marginBottom: 12 },
  subscribeButtonText: { fontSize: 18, fontWeight: 'bold' },
  subscribeButtonSubtext: { fontSize: 14, marginTop: 4 },
  restoreButton: { padding: 12, alignItems: 'center' },
  restoreButtonText: { fontSize: 14, fontWeight: '600' },
  termsText: { fontSize: 11, textAlign: 'center', marginTop: 8 },
  closeButton: { borderRadius: 12, padding: 16, alignItems: 'center' },
  closeButtonText: { fontSize: 16, fontWeight: '600' },
});
