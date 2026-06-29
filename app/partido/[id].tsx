import { Href, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '@/components/AppButton';
import { HeaderLogos } from '@/components/HeaderLogos';
import { ScoreButton } from '@/components/ScoreButton';
import { Screen } from '@/components/Screen';
import { Match, finalizeMatch, getMatchById } from '@/services/matches';

type GoalEvent = {
  id: string;
  teamName: string;
  scoreLabel: string;
  timeLabel: string;
};

function formatStopwatch(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export default function MatchConsoleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [match, setMatch] = useState<Match | null>(null);
  const [homeScore, setHomeScore] = useState(0);
  const [awayScore, setAwayScore] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isFinishing, setIsFinishing] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isTimerPaused, setIsTimerPaused] = useState(false);
  const [goalHistory, setGoalHistory] = useState<GoalEvent[]>([]);
  const redirectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stopwatchIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    let isMounted = true;

    getMatchById(id)
      .then((response) => {
        if (!isMounted) {
          return;
        }

        setMatch(response ?? null);
        setHomeScore(response?.homeScore ?? 0);
        setAwayScore(response?.awayScore ?? 0);
        setGoalHistory([]);
        setIsTimerPaused(false);
        setElapsedSeconds(
          response?.startedAt
            ? Math.max(0, Math.floor((Date.now() - new Date(response.startedAt).getTime()) / 1000))
            : 0
        );
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;

      if (redirectTimeoutRef.current) {
        clearTimeout(redirectTimeoutRef.current);
      }

      if (stopwatchIntervalRef.current) {
        clearInterval(stopwatchIntervalRef.current);
      }
    };
  }, [id]);

  useEffect(() => {
    if (!match?.startedAt || isFinishing || isTimerPaused) {
      return;
    }

    stopwatchIntervalRef.current = setInterval(() => {
      setElapsedSeconds((current) => current + 1);
    }, 1000);

    return () => {
      if (stopwatchIntervalRef.current) {
        clearInterval(stopwatchIntervalRef.current);
        stopwatchIntervalRef.current = null;
      }
    };
  }, [isFinishing, isTimerPaused, match?.startedAt]);

  const registerGoal = (teamName: string, nextHomeScore: number, nextAwayScore: number) => {
    const timeLabel = formatStopwatch(elapsedSeconds);

    setGoalHistory((current) => [
      {
        id: `${teamName}-${timeLabel}-${current.length + 1}`,
        teamName,
        scoreLabel: `${nextHomeScore} - ${nextAwayScore}`,
        timeLabel,
      },
      ...current,
    ]);
  };

  const handleHomeGoal = () => {
    const nextHomeScore = homeScore + 1;
    setHomeScore(nextHomeScore);
    registerGoal(match.homeTeam.name, nextHomeScore, awayScore);
  };

  const handleAwayGoal = () => {
    const nextAwayScore = awayScore + 1;
    setAwayScore(nextAwayScore);
    registerGoal(match.awayTeam.name, homeScore, nextAwayScore);
  };

  const confirmFinishMatch = () => {
    if (!match) {
      return;
    }

    Alert.alert(
      'Finalizar partido',
      'Deseas finalizar el partido?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Finalizar',
          onPress: handleFinishMatch,
        },
      ]
    );
  };

  const handleFinishMatch = async () => {
    if (!match) {
      return;
    }

    try {
      if (stopwatchIntervalRef.current) {
        clearInterval(stopwatchIntervalRef.current);
        stopwatchIntervalRef.current = null;
      }

      setIsFinishing(true);
      setIsTimerPaused(true);
      setSuccessMessage('');

      const updatedMatch = await finalizeMatch(match.id, homeScore, awayScore);
      setMatch(updatedMatch);
      setSuccessMessage('Partido finalizado con exito.');

      redirectTimeoutRef.current = setTimeout(() => {
        router.replace('/(tabs)' as Href);
      }, 2500);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'No fue posible finalizar el partido.';
      Alert.alert('Error', message);
      setIsFinishing(false);
    }
  };

  if (isLoading) {
    return (
      <Screen contentContainerStyle={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#58c466" />
        <Text style={styles.loadingText}>Cargando consola del partido...</Text>
      </Screen>
    );
  }

  if (!match) {
    return (
      <Screen contentContainerStyle={styles.loadingContainer}>
        <Text style={styles.emptyTitle}>No se encontro el partido.</Text>
        <AppButton onPress={() => router.replace('/(tabs)' as Href)} title="Volver al listado" />
      </Screen>
    );
  }

  return (
    <Screen scroll contentContainerStyle={styles.content}>
      <HeaderLogos />

      <Text style={styles.kicker}>PARTIDO INICIADO</Text>
      <Text style={styles.title}>Consola del arbitro</Text>
      <Text style={styles.startInfo}>
        {match.startedAtDateLabel && match.startedAtTimeLabel
          ? `Inicio real: ${match.startedAtDateLabel} a las ${match.startedAtTimeLabel}`
          : 'Inicio real pendiente.'}
      </Text>
      <View style={styles.timerCard}>
        <Text style={styles.timerLabel}>Cronometro visual</Text>
        <Text style={styles.timerValue}>{formatStopwatch(elapsedSeconds)}</Text>
        <Text style={styles.timerMeta}>
          {isTimerPaused ? 'Cronometro detenido' : 'Cronometro corriendo'} · Duracion del encuentro:{' '}
          {match.durationMinutes} min
        </Text>
      </View>
      <View style={styles.timerButtons}>
        <View style={styles.timerButton}>
          <AppButton
            disabled={isFinishing || isTimerPaused}
            onPress={() => setIsTimerPaused(true)}
            title="Detener cronometro"
            variant="secondary"
          />
        </View>
        <View style={styles.timerButton}>
          <AppButton
            disabled={isFinishing || !isTimerPaused}
            onPress={() => setIsTimerPaused(false)}
            title="Continuar"
            variant="primary"
          />
        </View>
      </View>
      {successMessage ? <Text style={styles.successMessage}>{successMessage}</Text> : null}

      <View style={styles.scoreboard}>
        <View style={styles.teamBlock}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{match.homeTeam.initials}</Text>
          </View>
          <Text style={styles.teamName}>{match.homeTeam.name}</Text>
        </View>

        <View style={styles.centerScore}>
          <Text style={styles.scoreText}>
            {homeScore} - {awayScore}
          </Text>
          <Text style={styles.matchMeta}>{match.venue}</Text>
        </View>

        <View style={styles.teamBlock}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{match.awayTeam.initials}</Text>
          </View>
          <Text style={styles.teamName}>{match.awayTeam.name}</Text>
        </View>
      </View>

      <View style={styles.actions}>
        <ScoreButton
          disabled={isFinishing}
          label={`Sumar gol a ${match.homeTeam.shortName}`}
          onPress={handleHomeGoal}
        />
        <ScoreButton
          disabled={isFinishing}
          label={`Sumar gol a ${match.awayTeam.shortName}`}
          onPress={handleAwayGoal}
        />
      </View>

      <View style={styles.historyCard}>
        <Text style={styles.historyTitle}>Historial de goles</Text>
        {goalHistory.length === 0 ? (
          <Text style={styles.historyEmpty}>Aun no se registran goles en este encuentro.</Text>
        ) : (
          goalHistory.map((event) => (
            <View key={event.id} style={styles.historyRow}>
              <Text style={styles.historyTeam}>{event.teamName}</Text>
              <Text style={styles.historyMeta}>
                {event.timeLabel} · Marcador {event.scoreLabel}
              </Text>
            </View>
          ))
        )}
      </View>

      <AppButton
        disabled={isFinishing}
        onPress={confirmFinishMatch}
        title={isFinishing ? 'Finalizando...' : 'Finalizar encuentro'}
        variant="danger"
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 20,
    paddingBottom: 36,
  },
  loadingContainer: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  loadingText: {
    color: '#dce7f1',
    marginTop: 12,
  },
  emptyTitle: {
    color: '#f5fbff',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 16,
    textAlign: 'center',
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
    marginBottom: 14,
  },
  startInfo: {
    color: '#dce7f1',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 14,
  },
  timerCard: {
    alignItems: 'center',
    backgroundColor: '#10273a',
    borderColor: '#17374f',
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 18,
    paddingHorizontal: 18,
    paddingVertical: 16,
  },
  timerLabel: {
    color: '#8ea5bd',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  timerValue: {
    color: '#58c466',
    fontSize: 36,
    fontWeight: '800',
    marginBottom: 6,
  },
  timerMeta: {
    color: '#dce7f1',
    fontSize: 14,
    textAlign: 'center',
  },
  timerButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 18,
  },
  timerButton: {
    flex: 1,
  },
  successMessage: {
    backgroundColor: '#113b24',
    borderColor: '#58c466',
    borderRadius: 12,
    borderWidth: 1,
    color: '#dff7e4',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 18,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  scoreboard: {
    alignItems: 'center',
    backgroundColor: '#10273a',
    borderColor: '#17374f',
    borderRadius: 22,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
    padding: 20,
  },
  teamBlock: {
    alignItems: 'center',
    flex: 1,
  },
  badge: {
    alignItems: 'center',
    backgroundColor: '#58c466',
    borderRadius: 28,
    height: 56,
    justifyContent: 'center',
    marginBottom: 10,
    width: 56,
  },
  badgeText: {
    color: '#081b2b',
    fontSize: 22,
    fontWeight: '800',
  },
  teamName: {
    color: '#f5fbff',
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  centerScore: {
    alignItems: 'center',
    flex: 1,
  },
  scoreText: {
    color: '#f5fbff',
    fontSize: 34,
    fontWeight: '800',
    marginBottom: 8,
  },
  matchMeta: {
    color: '#8ea5bd',
    fontSize: 13,
    textAlign: 'center',
  },
  actions: {
    marginBottom: 18,
  },
  historyCard: {
    backgroundColor: '#10273a',
    borderColor: '#17374f',
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 18,
    padding: 18,
  },
  historyTitle: {
    color: '#f5fbff',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  historyEmpty: {
    color: '#8ea5bd',
    fontSize: 14,
    lineHeight: 21,
  },
  historyRow: {
    backgroundColor: '#0c2234',
    borderRadius: 12,
    marginBottom: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  historyTeam: {
    color: '#f5fbff',
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  historyMeta: {
    color: '#9cb4c8',
    fontSize: 13,
  },
});
