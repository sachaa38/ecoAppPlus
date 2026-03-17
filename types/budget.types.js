// Structure d'une enveloppe
export const Envelope = {
  id: string,
  name: string,
  icon: string,
  color: string,
  allocatedAmount: number,    // Montant alloué ce mois
  spentAmount: number,        // Montant dépensé
  remainingAmount: number,    // Reste
  isDefault: boolean,         // Enveloppe par défaut ou personnalisée
  rolloverEnabled: boolean,   // Report automatique
  createdAt: date,
};

// Structure d'une transaction
export const Transaction = {
  id: string,
  envelopeId: string,
  amount: number,
  description: string,
  date: date,
  type: 'expense' | 'income',
};

// Structure du budget mensuel
export const MonthlyBudget = {
  id: string,
  month: string,              // Format: "2025-02"
  totalBudget: number,        // Budget total du mois
  envelopes: Envelope[],
  createdAt: date,
};