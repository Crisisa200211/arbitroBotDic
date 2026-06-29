import { Href, router } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '@/components/AppButton';
import { HeaderLogos } from '@/components/HeaderLogos';
import { Screen } from '@/components/Screen';
import { RefereeProfile, getCurrentProfile, logoutReferee } from '@/services/auth';

export default function ProfileScreen() {
  const [profile, setProfile] = useState<RefereeProfile | null>(null);

  useFocusEffect(
    useCallback(() => {
      let isMounted = true;

      getCurrentProfile().then((response) => {
        if (isMounted) {
          setProfile(response);
        }
      });

      return () => {
        isMounted = false;
      };
    }, [])
  );

  const handleLogout = async () => {
    Alert.alert('Cerrar sesion', 'Seguro que desea cerrar su sesion?', [
      {
        text: 'Cancelar',
        style: 'cancel',
      },
      {
        text: 'Aceptar',
        onPress: async () => {
          await logoutReferee();
          router.replace('/login' as Href);
        },
      },
    ]);
  };

  return (
    <Screen scroll contentContainerStyle={styles.content}>
      <HeaderLogos />

      <Text style={styles.kicker}>PERFIL</Text>
      <Text style={styles.title}>Datos del arbitro</Text>

      <View style={styles.card}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{profile?.name?.slice(0, 1) ?? 'A'}</Text>
        </View>

        <Text style={styles.name}>{profile?.name ?? 'Arbitro BOTDIC'}</Text>
        <Text style={styles.email}>{profile?.email ?? 'arbitro@liga.com'}</Text>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Nombre</Text>
          <Text style={styles.infoValue}>{profile?.name ?? 'Sin informacion'}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Correo</Text>
          <Text style={styles.infoValue}>{profile?.email ?? 'Sin informacion'}</Text>
        </View>
      </View>

      <AppButton onPress={handleLogout} title="Cerrar sesion" variant="secondary" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 20,
    paddingBottom: 36,
  },
  kicker: {
    color: '#58c466',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.4,
    marginBottom: 8,
  },
  title: {
    color: '#f5fbff',
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 20,
  },
  card: {
    alignItems: 'center',
    backgroundColor: '#10273a',
    borderColor: '#17374f',
    borderRadius: 22,
    borderWidth: 1,
    marginBottom: 20,
    padding: 24,
  },
  avatar: {
    alignItems: 'center',
    backgroundColor: '#58c466',
    borderRadius: 32,
    height: 64,
    justifyContent: 'center',
    marginBottom: 14,
    width: 64,
  },
  avatarText: {
    color: '#081b2b',
    fontSize: 28,
    fontWeight: '800',
  },
  name: {
    color: '#f5fbff',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 4,
  },
  email: {
    color: '#9cb4c8',
    fontSize: 14,
    marginBottom: 22,
  },
  infoRow: {
    backgroundColor: '#0c2234',
    borderRadius: 14,
    marginBottom: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    width: '100%',
  },
  infoLabel: {
    color: '#8ea5bd',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  infoValue: {
    color: '#f5fbff',
    fontSize: 16,
    fontWeight: '600',
  },
});
