export const PREMIUM_FEATURES = {
  FREE: {
    MAX_CUSTOM_ENVELOPES: 3,
    HISTORICAL_MONTHS: 3,      // Voir 3 mois d'historique
    EXPORT_DATA: false,
    ADVANCED_STATS: false,
  },
  PREMIUM: {
    MAX_CUSTOM_ENVELOPES: 'unlimited',
    HISTORICAL_MONTHS: 'unlimited',
    EXPORT_DATA: true,
    ADVANCED_STATS: true,
    BUDGET_TEMPLATES: true,    // Templates de budgets
    CUSTOM_CATEGORIES: true,
    CLOUD_SYNC: true,
  }
};