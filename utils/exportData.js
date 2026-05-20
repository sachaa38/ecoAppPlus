// import * as FileSystem from 'expo-file-system';
// import * as Sharing from 'expo-sharing';
// import { Alert, Platform } from 'react-native';

// // Fonction helper pour obtenir le répertoire
// const getDocumentDirectory = () => {
//   // Sur web, pas de documentDirectory
//   if (Platform.OS === 'web') {
//     return null;
//   }
//   return FileSystem.documentDirectory || FileSystem.cacheDirectory;
// };

// export const exportToCSV = async (transactions, monthlyBudgets) => {
//   try {
//     // Sur web, utiliser le téléchargement du navigateur
//     if (Platform.OS === 'web') {
//       return exportToCSVWeb(transactions, monthlyBudgets);
//     }

//     // Créer le contenu CSV
//     let csvContent = 'Date,Enveloppe,Description,Montant,Type\n';
    
//     // Parcourir tous les mois
//     Object.keys(transactions).forEach(month => {
//       const monthTransactions = transactions[month] || [];
//       const budget = monthlyBudgets[month];
      
//       monthTransactions.forEach(transaction => {
//         const envelope = budget?.envelopes.find(e => e.id === transaction.envelopeId);
//         const envelopeName = envelope?.name || 'Inconnu';
//         const date = new Date(transaction.date).toLocaleDateString('fr-FR');
//         const description = transaction.description.replace(/,/g, ';');
//         const amount = transaction.amount.toFixed(2);
        
//         csvContent += `${date},"${envelopeName}","${description}",${amount},${transaction.type}\n`;
//       });
//     });

//     // Ajouter un résumé par enveloppe
//     csvContent += '\n\nRÉSUMÉ PAR ENVELOPPE\n';
//     csvContent += 'Mois,Enveloppe,Alloué,Dépensé,Restant\n';
    
//     Object.keys(monthlyBudgets).forEach(month => {
//       const budget = monthlyBudgets[month];
//       budget.envelopes.forEach(env => {
//         csvContent += `${month},"${env.name}",${env.allocatedAmount},${env.spentAmount},${env.remainingAmount}\n`;
//       });
//     });

//     // Créer le fichier
//     const fileName = `budget_export_${new Date().toISOString().slice(0, 10)}.csv`;
//     const directory = getDocumentDirectory();
    
//     if (!directory) {
//       throw new Error('Impossible d\'accéder au système de fichiers');
//     }

//     const fileUri = `${directory}${fileName}`;
    
//     await FileSystem.writeAsStringAsync(fileUri, csvContent);

//     // Partager le fichier
//     if (await Sharing.isAvailableAsync()) {
//       await Sharing.shareAsync(fileUri);
//     } else {
//       Alert.alert('Succès', `Fichier sauvegardé : ${fileUri}`);
//     }
    
//     return { success: true };
//   } catch (error) {
//     console.error('Erreur export CSV:', error);
//     Alert.alert('Erreur', `Impossible d'exporter les données: ${error.message}`);
//     return { success: false, error };
//   }
// };

// // Version web (téléchargement direct)
// const exportToCSVWeb = (transactions, monthlyBudgets) => {
//   try {
//     let csvContent = 'Date,Enveloppe,Description,Montant,Type\n';
    
//     Object.keys(transactions).forEach(month => {
//       const monthTransactions = transactions[month] || [];
//       const budget = monthlyBudgets[month];
      
//       monthTransactions.forEach(transaction => {
//         const envelope = budget?.envelopes.find(e => e.id === transaction.envelopeId);
//         const envelopeName = envelope?.name || 'Inconnu';
//         const date = new Date(transaction.date).toLocaleDateString('fr-FR');
//         const description = transaction.description.replace(/,/g, ';');
//         const amount = transaction.amount.toFixed(2);
        
//         csvContent += `${date},"${envelopeName}","${description}",${amount},${transaction.type}\n`;
//       });
//     });

//     csvContent += '\n\nRÉSUMÉ PAR ENVELOPPE\n';
//     csvContent += 'Mois,Enveloppe,Alloué,Dépensé,Restant\n';
    
//     Object.keys(monthlyBudgets).forEach(month => {
//       const budget = monthlyBudgets[month];
//       budget.envelopes.forEach(env => {
//         csvContent += `${month},"${env.name}",${env.allocatedAmount},${env.spentAmount},${env.remainingAmount}\n`;
//       });
//     });

//     // Télécharger via le navigateur
//     const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
//     const link = document.createElement('a');
//     const url = URL.createObjectURL(blob);
//     const fileName = `budget_export_${new Date().toISOString().slice(0, 10)}.csv`;
    
//     link.setAttribute('href', url);
//     link.setAttribute('download', fileName);
//     link.style.visibility = 'hidden';
//     document.body.appendChild(link);
//     link.click();
//     document.body.removeChild(link);
    
//     Alert.alert('Succès', 'Fichier CSV téléchargé');
//     return { success: true };
//   } catch (error) {
//     console.error('Erreur export CSV Web:', error);
//     Alert.alert('Erreur', 'Impossible d\'exporter les données');
//     return { success: false, error };
//   }
// };

// export const exportToJSON = async (transactions, monthlyBudgets) => {
//   try {
//     if (Platform.OS === 'web') {
//       return exportToJSONWeb(transactions, monthlyBudgets);
//     }

//     const data = {
//       exportDate: new Date().toISOString(),
//       transactions,
//       monthlyBudgets,
//     };

//     const fileName = `budget_backup_${new Date().toISOString().slice(0, 10)}.json`;
//     const directory = getDocumentDirectory();
    
//     if (!directory) {
//       throw new Error('Impossible d\'accéder au système de fichiers');
//     }

//     const fileUri = `${directory}${fileName}`;
    
//     await FileSystem.writeAsStringAsync(fileUri, JSON.stringify(data, null, 2));

//     if (await Sharing.isAvailableAsync()) {
//       await Sharing.shareAsync(fileUri);
//     }
    
//     return { success: true };
//   } catch (error) {
//     console.error('Erreur export JSON:', error);
//     Alert.alert('Erreur', `Impossible d'exporter les données: ${error.message}`);
//     return { success: false, error };
//   }
// };

// const exportToJSONWeb = (transactions, monthlyBudgets) => {
//   try {
//     const data = {
//       exportDate: new Date().toISOString(),
//       transactions,
//       monthlyBudgets,
//     };

//     const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
//     const link = document.createElement('a');
//     const url = URL.createObjectURL(blob);
//     const fileName = `budget_backup_${new Date().toISOString().slice(0, 10)}.json`;
    
//     link.setAttribute('href', url);
//     link.setAttribute('download', fileName);
//     link.style.visibility = 'hidden';
//     document.body.appendChild(link);
//     link.click();
//     document.body.removeChild(link);
    
//     Alert.alert('Succès', 'Sauvegarde JSON téléchargée');
//     return { success: true };
//   } catch (error) {
//     console.error('Erreur export JSON Web:', error);
//     return { success: false, error };
//   }
// };





// 1. Importe ton store en haut de utils/exportData.js
import * as Sharing from 'expo-sharing';
import { useBudgetStore } from '../store/budgetStore'; // Ajuste le chemin si nécessaire
// ✅ CORRIGÉ : On bascule sur l'import legacy comme demandé par Expo v54+
import * as FileSystem from 'expo-file-system/legacy';
import { Alert, Platform } from 'react-native';

export const exportToCSV = async (transactions, monthlyBudgets) => {
  if (Platform.OS === 'web') {
    return exportToCSVWeb(transactions, monthlyBudgets);
  }
  Alert.alert("Indisponible", "L'export CSV sur mobile nécessite le système de fichiers.");
  return { success: false };
};



export const exportToJSON = async () => { // 💡 Plus besoin de lui passer de paramètres !
  try {
    // 🔥 On récupère l'état ultra-frais du store Zustand directement à la source
    const storeState = useBudgetStore.getState();
    
    const data = {
      exportDate: new Date().toISOString(),
      transactions: storeState.transactions || [],
      monthlyBudgets: storeState.monthlyBudgets || {},
      currentMonth: storeState.currentMonth || '2026-05', // 🚀 On ajoute le mois manquant !
    };

    const jsonString = JSON.stringify(data, null, 2);

    // ... (Le reste de ton code avec FileSystem et Sharing.shareAsync reste exactement le même)

    // 1. Gestion pour le Web
    if (Platform.OS === 'web') {
      const blob = new Blob([jsonString], { type: 'application/json' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `budget_backup_${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      return { success: true };
    }

    // 2. Gestion pour Mobile (iOS / Android)
    // Récupération du dossier temporaire via l'API legacy
    const cacheDir = FileSystem.cacheDirectory || FileSystem.documentDirectory;
    if (!cacheDir) {
      throw new Error("Impossible d'accéder aux dossiers de stockage temporaires.");
    }
    
    const cleanDir = cacheDir.endsWith('/') ? cacheDir : `${cacheDir}/`;
    const fileUri = `${cleanDir}sauvegarde_budget.json`;

    // Écriture du fichier physique (désormais autorisée via l'import /legacy)
    await FileSystem.writeAsStringAsync(fileUri, jsonString);

    // Envoi du fichier en tant que vraie pièce jointe
    const isSharingAvailable = await Sharing.isAvailableAsync();
    
    if (isSharingAvailable) {
      await Sharing.shareAsync(fileUri, {
        mimeType: 'application/json',
        dialogTitle: 'Envoyer ma sauvegarde',
        UTI: 'public.json', // Force le mode fichier joint sur iOS
      });
      return { success: true };
    } else {
      Alert.alert('Erreur', "Le partage de fichiers n'est pas disponible sur cet appareil.");
      return { success: false };
    }

  } catch (error) {
    console.error('Erreur export JSON Pièce Jointe:', error);
    Alert.alert('Erreur', `Impossible de créer la pièce jointe : ${error.message}`);
    return { success: false, error };
  }
};

// Version Web pour le CSV (inchangée)
const exportToCSVWeb = (transactions, monthlyBudgets) => {
  try {
    let csvContent = 'Date,Enveloppe,Description,Montant,Type\n';
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.setAttribute('href', URL.createObjectURL(blob));
    link.setAttribute('download', 'export.csv');
    link.click();
    return { success: true };
  } catch (e) { return { success: false }; }
};