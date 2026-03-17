import * as Notifications from 'expo-notifications';
import { Alert } from 'react-native';


// Configuration
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});



export const requestNotificationPermissions = async () => {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  
  if (finalStatus !== 'granted') {
    Alert.alert(
      'Permissions requises',
      'Veuillez activer les notifications dans les paramètres de votre téléphone.'
    );
    return false;
  }
  
  return true;
};

export const scheduleBudgetAlert = async (envelopeName, amount, c) => {

  const hasPermission = await requestNotificationPermissions();
  if (!hasPermission) return;

  await Notifications.scheduleNotificationAsync({
    
    content: {
      title: '⚠️ Alerte budget',
      body: `Vous avez dépassé le budget de "${envelopeName}" de ${amount}${c}`,
      sound: true,
    },
    trigger: null, // Immédiat
  });
};

export const scheduleMonthlyReminder = async () => {
  const hasPermission = await requestNotificationPermissions();
  if (!hasPermission) return;

  // Rappel le 1er de chaque mois à 9h
  await Notifications.scheduleNotificationAsync({
    content: {
      title: '📅 Nouveau mois',
      body: 'N\'oubliez pas d\'allouer votre budget pour ce mois !',
      sound: true,
    },
    trigger: {
      day: 1,
      hour: 9,
      minute: 0,
      repeats: true,
    },
  });
};

export const cancelAllNotifications = async () => {
  await Notifications.cancelAllScheduledNotificationsAsync();
};