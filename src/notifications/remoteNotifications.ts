import * as Notifications from 'expo-notifications';
import { ensureNotificationPermission } from './localNotifications';

const PROJECT_ID = 'de6c3b93-98bf-4d28-9662-103e110f605c';
const WORKER_ENDPOINT = 'https://test-rnexpo-notif.eder-figueroa.workers.dev/send';

export async function getExpoPushToken(): Promise<string> {
  const allowed = await ensureNotificationPermission();
  if (!allowed) {
    throw new Error('Permiso de notificaciones denegado.');
  }

  const tokenResponse = await Notifications.getExpoPushTokenAsync({
    projectId: PROJECT_ID,
  });

  return tokenResponse.data;
}

export async function sendRemoteNotification(): Promise<void> {
  const token = await getExpoPushToken();

  if (!token || !token.startsWith('ExponentPushToken[')) {
    throw new Error(`Token inesperado recibido del dispositivo: "${token}"`);
  }

  const response = await fetch(WORKER_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      to: token,
      token,
      title: 'Aviso remoto - Laboratorio',
      body: `Notificación push enviada el ${new Date().toLocaleString('es-PE')}.`,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Error del servidor (${response.status}): ${errorText}`);
  }
}