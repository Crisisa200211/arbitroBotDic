import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Match } from '@/services/matches';

type MatchCardProps = {
  match: Match;
  onPress: () => void;
};

const statusLabels: Record<Match['status'], string> = {
  finalizado: 'FINALIZADO',
  proximo: 'PROXIMO',
  en_curso: 'EN CURSO',
};

export function MatchCard({ match, onPress }: MatchCardProps) {
  const scoreText =
    match.status === 'proximo' ? 'VS' : `${match.homeScore} - ${match.awayScore}`;

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={styles.topRow}>
        <Text style={styles.status}>{statusLabels[match.status]}</Text>
        <Text style={styles.date}>{match.dateLabel}</Text>
      </View>

      <View style={styles.body}>
        <View style={styles.teamColumn}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{match.homeTeam.initials}</Text>
          </View>
          <Text style={styles.teamName}>{match.homeTeam.name}</Text>
        </View>

        <View style={styles.centerColumn}>
          <Text style={styles.score}>{scoreText}</Text>
          <Text style={styles.time}>{match.timeLabel}</Text>
        </View>

        <View style={styles.teamColumn}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{match.awayTeam.initials}</Text>
          </View>
          <Text style={styles.teamName}>{match.awayTeam.name}</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#10273a',
    borderColor: '#17374f',
    borderRadius: 22,
    borderWidth: 1,
    marginBottom: 16,
    padding: 20,
  },
  pressed: {
    opacity: 0.8,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  status: {
    borderColor: '#36546f',
    borderRadius: 999,
    borderWidth: 1,
    color: '#b8c9d7',
    fontSize: 11,
    fontWeight: '700',
    overflow: 'hidden',
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  date: {
    color: '#58c466',
    fontSize: 15,
    fontWeight: '800',
  },
  body: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  teamColumn: {
    alignItems: 'center',
    flex: 1,
  },
  badge: {
    alignItems: 'center',
    backgroundColor: '#58c466',
    borderRadius: 22,
    height: 44,
    justifyContent: 'center',
    marginBottom: 10,
    width: 44,
  },
  badgeText: {
    color: '#081b2b',
    fontSize: 20,
    fontWeight: '800',
  },
  teamName: {
    color: '#f5fbff',
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },
  centerColumn: {
    alignItems: 'center',
    flex: 1,
  },
  score: {
    color: '#f5fbff',
    fontSize: 36,
    fontWeight: '800',
    marginBottom: 6,
  },
  time: {
    color: '#aabed0',
    fontSize: 14,
  },
});
