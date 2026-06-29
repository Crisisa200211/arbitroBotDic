import {
  ApiMatch,
  FinalizeMatchResponse,
  StartMatchResponse,
  getSessionData,
  setSessionData,
} from '@/services/session';

export type Team = {
  id: number;
  name: string;
  shortName: string;
  initials: string;
};

export type MatchStatus = 'finalizado' | 'proximo' | 'en_curso';

export type Match = {
  id: string;
  status: MatchStatus;
  dateLabel: string;
  timeLabel: string;
  scheduledAt: string;
  venue: string;
  homeScore: number;
  awayScore: number;
  homeTeam: Team;
  awayTeam: Team;
  durationMinutes: number;
  startedAt?: string;
  startedAtDateLabel?: string;
  startedAtTimeLabel?: string;
};

function getApiBaseUrl() {
  return process.env.EXPO_PUBLIC_API_URL ?? 'https://api.ligabotdic.me';
}

function getShortName(name: string) {
  return name.split(' ')[0] ?? name;
}

function getInitials(name: string) {
  return name.trim().slice(0, 1).toUpperCase();
}

function mapStatus(status: string): MatchStatus {
  switch (status) {
    case 'FINALIZADO':
      return 'finalizado';
    case 'EN_CURSO':
      return 'en_curso';
    default:
      return 'proximo';
  }
}

function formatDateLabel(value: string) {
  return new Intl.DateTimeFormat('es-MX', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
    .format(new Date(value))
    .replace('.', '')
    .toUpperCase();
}

function formatTimeLabel(value: string) {
  return new Intl.DateTimeFormat('es-MX', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(value));
}

function mapApiMatch(match: ApiMatch): Match {
  const session = getSessionData();
  const startedAt = session?.startedAtByMatchId[String(match.id)];

  return {
    id: String(match.id),
    status: mapStatus(match.estado),
    dateLabel: formatDateLabel(match.fecha_hora),
    timeLabel: formatTimeLabel(match.fecha_hora),
    scheduledAt: match.fecha_hora,
    venue: `Duracion ${match.tiempo_juego} min`,
    homeScore: match.goles_equipo1,
    awayScore: match.goles_equipo2,
    durationMinutes: match.tiempo_juego,
    startedAt,
    startedAtDateLabel: startedAt ? formatDateLabel(startedAt) : undefined,
    startedAtTimeLabel: startedAt ? formatTimeLabel(startedAt) : undefined,
    homeTeam: {
      id: match.equipo1.id,
      name: match.equipo1.nombre,
      shortName: getShortName(match.equipo1.nombre),
      initials: getInitials(match.equipo1.nombre),
    },
    awayTeam: {
      id: match.equipo2.id,
      name: match.equipo2.nombre,
      shortName: getShortName(match.equipo2.nombre),
      initials: getInitials(match.equipo2.nombre),
    },
  };
}

export async function getMatches(): Promise<Match[]> {
  const session = getSessionData();
  return (session?.partidos ?? []).map(mapApiMatch);
}

export async function getUpcomingMatches(): Promise<Match[]> {
  const matches = await getMatches();
  return matches.filter((match) => match.status === 'proximo');
}

export async function getMatchById(id?: string): Promise<Match | undefined> {
  const matches = await getMatches();
  return matches.find((match) => match.id === id);
}

export async function startMatch(id: string): Promise<Match> {
  const session = getSessionData();

  if (!session) {
    throw new Error('No hay una sesion activa del arbitro.');
  }

  const response = await fetch(`${getApiBaseUrl()}/partidos/${id}/iniciar`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      correo: session.arbitro.correo,
    }),
  });

  let payload: StartMatchResponse | { message?: string };

  try {
    payload = await response.json();
  } catch {
    throw new Error('No se pudo leer la respuesta del inicio del partido.');
  }

  if (!response.ok) {
    throw new Error(payload.message ?? 'No fue posible iniciar el partido.');
  }

  const startedAt = (payload as StartMatchResponse).inicio;
  const partidos = session.partidos.map((match) =>
    String(match.id) === id
      ? {
          ...match,
          estado: 'EN_CURSO',
        }
      : match
  );

  setSessionData({
    ...session,
    partidos,
    startedAtByMatchId: {
      ...session.startedAtByMatchId,
      [id]: startedAt,
    },
  });

  const updatedMatch = partidos.find((match) => String(match.id) === id);

  if (!updatedMatch) {
    throw new Error('No se encontro el encuentro iniciado.');
  }

  return mapApiMatch(updatedMatch);
}

export async function finalizeMatch(
  id: string,
  homeScore: number,
  awayScore: number
): Promise<Match> {
  const session = getSessionData();

  if (!session) {
    throw new Error('No hay una sesion activa del arbitro.');
  }

  const response = await fetch(`${getApiBaseUrl()}/partidos/${id}/finalizar-arbitro`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      correo: session.arbitro.correo,
      goles_equipo1: homeScore,
      goles_equipo2: awayScore,
    }),
  });

  let payload: FinalizeMatchResponse | { message?: string };

  try {
    payload = await response.json();
  } catch {
    throw new Error('No se pudo leer la respuesta de finalizacion.');
  }

  if (!response.ok) {
    throw new Error(payload.message ?? 'No fue posible finalizar el partido.');
  }

  const partidos = session.partidos.map((match) =>
    String(match.id) === id
      ? {
          ...match,
          goles_equipo1: homeScore,
          goles_equipo2: awayScore,
          estado: 'FINALIZADO',
        }
      : match
  );

  setSessionData({
    ...session,
    partidos,
    startedAtByMatchId: session.startedAtByMatchId,
  });

  const updatedMatch = partidos.find((match) => String(match.id) === id);

  if (!updatedMatch) {
    throw new Error('No se encontro el encuentro finalizado.');
  }

  return mapApiMatch(updatedMatch);
}
