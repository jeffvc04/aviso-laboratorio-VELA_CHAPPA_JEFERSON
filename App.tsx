import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import {
  ensureNotificationPermission,
  showLocalNotification,
} from './src/notifications/localNotifications';
import {
  getExpoPushToken,
  sendRemoteNotification,
} from './src/notifications/remoteNotifications';

export default function App() {
  const [pushToken, setPushToken] = useState<string | null>(null);
  const [sendingRemote, setSendingRemote] = useState(false);

  const handleLocalNotify = async () => {
    try {
      const allowed = await ensureNotificationPermission();
      if (!allowed) {
        Alert.alert(
          'Permiso denegado',
          'Activa los avisos en ajustes del teléfono.'
        );
        return;
      }

      await showLocalNotification();
    } catch (error) {
      Alert.alert('Error', 'No se pudo preparar la notificación local.');
    }
  };

  const handleRemoteNotify = async () => {
    try {
      setSendingRemote(true);
      const token = await getExpoPushToken();
      setPushToken(token);
      console.log('Expo Push Token:', token);

      await sendRemoteNotification();
      Alert.alert('Enviado', 'La notificación remota fue solicitada al servidor.');
    } catch (error: any) {
      const detail =
        error instanceof Error ? error.message : JSON.stringify(error);
      console.error('Remote error:', error);
      Alert.alert('Error remoto', detail || 'Error desconocido');
    } finally {
      setSendingRemote(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Laboratorio de avisos</Text>
      <Text style={styles.description}>
        Pulsa un botón para probar notificaciones locales o remotas (FCM V1).
      </Text>

      <Pressable style={styles.button} onPress={handleLocalNotify}>
        <Text style={styles.buttonText}>Enviar notificación local</Text>
      </Pressable>

      <Pressable
        style={[
          styles.button,
          styles.remoteButton,
          sendingRemote && styles.disabled,
        ]}
        onPress={handleRemoteNotify}
        disabled={sendingRemote}
      >
        <Text style={styles.buttonText}>
          {sendingRemote ? 'Enviando remota...' : 'Enviar notificación remota'}
        </Text>
      </Pressable>

      {pushToken && (
        <Text style={styles.tokenText} selectable>
          Token: {pushToken}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  title: { fontSize: 25, fontWeight: 'bold', marginBottom: 12 },
  description: { textAlign: 'center', marginBottom: 24 },
  button: {
    backgroundColor: '#087f8c',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
    marginBottom: 14,
  },
  remoteButton: {
    backgroundColor: '#1b4965',
  },
  disabled: {
    opacity: 0.6,
  },
  buttonText: { color: 'white', fontWeight: 'bold', fontSize: 15 },
  tokenText: {
    marginTop: 16,
    fontSize: 12,
    color: '#444',
    textAlign: 'center',
  },
});