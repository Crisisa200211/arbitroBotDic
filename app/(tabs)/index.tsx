import { Href, router } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '@/components/AppButton';
import { HeaderLogos } from '@/components/HeaderLogos';
import { MatchCard } from '@/components/MatchCard';
import { Screen } from '@/components/Screen';
import { Match, getUpcomingMatches, startMatch } from '@/services/matches';

export default function MatchesScreen() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadMatches = useCallback(async (refreshing = false) => {
    if (refreshing) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }

    try {
      const response = await getUpcomingMatches();
      setMatches(response);
    } finally {
      if (refreshing) {
        setIsRefreshing(false);
      } else {
        setIsLoading(false);
      }
    }
  }, []);

  const handleStartPress = (match: Match) => {
    Alert.alert(
      'Iniciar encuentro',
      `Deseas iniciar ${match.homeTeam.name} vs ${match.awayTeam.name}?`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Iniciar',
          onPress: async () => {
            try {
              const startedMatch = await startMatch(match.id);
              router.push(`/partido/${startedMatch.id}` as Href);
            } catch (error) {
              const message =
                error instanceof Error ? error.message : 'No fue posible iniciar el encuentro.';
              Alert.alert('Error', message);
            }
          },
        },
      ]
    );
  };

  useFocusEffect(
    useCallback(() => {
      loadMatches();
    }, [loadMatches])
  );

  return (
    <Screen
      scroll
      contentContainerStyle={styles.content}
      onRefresh={() => loadMatches(true)}
      refreshing={isRefreshing}>
      <HeaderLogos />

      <View style={styles.header}>
        <Text style={styles.kicker}>BOTDIC ARBITRO</Text>
        <Text style={styles.title}>Listado de partidos</Text>
        <Text style={styles.subtitle}>
          Solo se muestran los encuentros proximos. Puedes jalar hacia abajo para refrescar.
        </Text>
        <View style={styles.refreshButtonWrap}>
          <AppButton
            disabled={isLoading || isRefreshing}
            onPress={() => loadMatches(true)}
            title={isRefreshing ? 'Refrescando...' : 'Refrescar lista'}
            variant="secondary"
          />
        </View>
      </View>

      {isLoading ? (
        <View style={styles.loadingState}>
          <ActivityIndicator size="large" color="#58c466" />
          <Text style={styles.loadingText}>Cargando encuentros...</Text>
        </View>
      ) : matches.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>No hay encuentros proximos.</Text>
          <Text style={styles.emptyText}>
            Cuando un partido ya inicio o finalizo deja de aparecer en esta lista.
          </Text>
        </View>
      ) : (
        matches.map((match) => (
          <MatchCard
            key={match.id}
            match={match}
            onPress={() => handleStartPress(match)}
          />
        ))
      )}

      <Text style={styles.footer}>Todos los horarios estan en hora local.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 20,
    paddingBottom: 36,
  },
  header: {
    marginBottom: 20,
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
    marginBottom: 8,
  },
  subtitle: {
    color: '#9cb4c8',
    fontSize: 14,
    lineHeight: 21,
  },
  refreshButtonWrap: {
    marginTop: 14,
    maxWidth: 180,
  },
  loadingState: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  loadingText: {
    color: '#dce7f1',
    marginTop: 12,
  },
  emptyState: {
    alignItems: 'center',
    backgroundColor: '#10273a',
    borderColor: '#17374f',
    borderRadius: 22,
    borderWidth: 1,
    padding: 24,
  },
  emptyTitle: {
    color: '#f5fbff',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyText: {
    color: '#9cb4c8',
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
  },
  footer: {
    color: '#aabed0',
    fontSize: 13,
    marginTop: 8,
    textAlign: 'center',
  },
});
