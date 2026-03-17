import * as RNIap from 'react-native-iap';

const itemSkus = {
  monthly: 'premium_monthly',
  yearly: 'premium_yearly',
};

export const initIAP = async () => {
  try {
    await RNIap.initConnection();
    console.log('IAP Connection initialized');
  } catch (err) {
    console.warn('IAP init error', err);
  }
};

export const getProducts = async () => {
  try {
    const products = await RNIap.getSubscriptions({
      skus: Object.values(itemSkus),
    });
    return products;
  } catch (err) {
    console.warn('Get products error', err);
    return [];
  }
};

export const purchaseSubscription = async (sku) => {
  try {
    await RNIap.requestSubscription({ sku });
  } catch (err) {
    console.warn('Purchase error', err);
  }
};

export const restorePurchases = async () => {
  try {
    const purchases = await RNIap.getAvailablePurchases();
    return purchases;
  } catch (err) {
    console.warn('Restore error', err);
    return [];
  }
};