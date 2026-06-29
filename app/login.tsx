import { Href, router } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';

import { AppButton } from '@/components/AppButton';
import { HeaderLogos } from '@/components/HeaderLogos';
import { Screen } from '@/components/Screen';
import { loginReferee } from '@/services/auth';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = async () => {
    const sanitizedEmail = email.trim().toLowerCase();

    if (!sanitizedEmail || !sanitizedEmail.includes('@')) {
      Alert.alert('Correo invalido', 'Captura un correo valido para continuar.');
      return;
    }

    try {
      setIsSubmitting(true);
      await loginReferee(sanitizedEmail);
      router.replace('/(tabs)' as Href);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'No fue posible iniciar sesion.';
      Alert.alert('Error de acceso', message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Screen contentContainerStyle={styles.content}>
      <HeaderLogos />

      <View style={styles.hero}>
        <Text style={styles.kicker}>ACCESO BOTDIC</Text>
        <Text style={styles.title}>Acceso del arbitro</Text>
        <Text style={styles.subtitle}>
          Ingresa tu correo para identificar al arbitro y cargar sus encuentros.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Correo electronico</Text>
        <TextInput
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          onChangeText={setEmail}
          placeholder="arbitro@liga.com"
          placeholderTextColor="#6f879a"
          style={styles.input}
          value={email}
        />

        <AppButton
          disabled={isSubmitting}
          onPress={handleLogin}
          title={isSubmitting ? 'Entrando...' : 'Entrar'}
        />

       
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  hero: {
    marginBottom: 28,
  },
  kicker: {
    color: '#58c466',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.4,
    marginBottom: 10,
  },
  title: {
    color: '#f5fbff',
    fontSize: 34,
    fontWeight: '800',
    marginBottom: 10,
  },
  subtitle: {
    color: '#9cb4c8',
    fontSize: 15,
    lineHeight: 22,
  },
  card: {
    backgroundColor: '#10273a',
    borderColor: '#17374f',
    borderRadius: 22,
    borderWidth: 1,
    padding: 20,
  },
  label: {
    color: '#dce7f1',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 10,
  },
  input: {
    backgroundColor: '#081b2b',
    borderColor: '#17374f',
    borderRadius: 14,
    borderWidth: 1,
    color: '#f5fbff',
    fontSize: 16,
    marginBottom: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  note: {
    color: '#8ea5bd',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 12,
  },
});
