import Purchases, { LOG_LEVEL } from 'react-native-purchases';

const REVENUECAT_ANDROID_KEY = 'goog_TrnfmCChxAOchrtIJeAoEZoddOC'; // ← Ta clé RevenueCat

export const configurePurchases = async () => {
  if (__DEV__) Purchases.setLogLevel(LOG_LEVEL.DEBUG);
  await Purchases.configure({ apiKey: REVENUECAT_ANDROID_KEY });
  console.log('✅ RevenueCat configuré');
};

export const getOfferings = async () => {
  try {
    const offerings = await Purchases.getOfferings();
    console.log(offerings)
    if (offerings.current?.availablePackages?.length > 0) {
      return offerings.current;
    }
    return null;
  } catch (error) {
    console.error('❌ Erreur offerings:', error);
    return null;
  }
};

export const purchasePackage = async (pkg) => {
  try {
    const { customerInfo } = await Purchases.purchasePackage(pkg);
    return { success: true, customerInfo };
  } catch (error) {
    if (error.userCancelled) {
      return { success: false, cancelled: true };
    }
    return { success: false, error: error.message };
  }
};

export const restorePurchases = async () => {
  try {
    const customerInfo = await Purchases.restorePurchases();
    return { success: true, customerInfo };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// export const checkPremiumStatus = async () => {
//   try {
//     const customerInfo = await Purchases.getCustomerInfo();
//     return customerInfo.entitlements.active['premium'] !== undefined;
//   } catch (error) {
//     console.error('❌ Erreur check premium:', error);
//     return false;
//   }
// };

export const checkPremiumStatus = async () => {
  try {
    const customerInfo = await Purchases.getCustomerInfo();
    const isPremium = customerInfo.entitlements.active['premium'] !== undefined;
    console.log('✅ Entitlements actifs:', Object.keys(customerInfo.entitlements.active));
    return isPremium;
  } catch (error) {
    console.error('❌ Erreur check premium:', error);
    // ✅ Ne pas retourner false par défaut — laisser le caller gérer le fallback
    throw error; // On propage pour que le catch du layout prenne la main
  }
};

export const identifyUser = async (email) => {
  try {
    if (!Purchases.isConfigured) {
      console.warn('⚠️ RevenueCat non configuré, identification ignorée');
      return;
    }
    await Purchases.logIn(email);
    console.log('✅ Utilisateur identifié dans RevenueCat:', email);
  } catch (error) {
    console.error('❌ Erreur identification RevenueCat:', error);
  }
};

// Ouvre la gestion d'abonnement Google Play
export const openSubscriptionManagement = async () => {
  try {
    await Purchases.showManageSubscriptions();
  } catch (error) {
    // Fallback : ouvrir le Play Store manuellement
    const { Linking } = require('react-native');
    Linking.openURL('https://play.google.com/store/account/subscriptions');
  }
};

export const setupPurchaseListener = (onPremiumChange) => {
  const remove = Purchases.addCustomerInfoUpdateListener((customerInfo) => {
    const isPremium = customerInfo.entitlements.active['premium'] !== undefined;
    onPremiumChange(isPremium);
  });
  return { remove };
};