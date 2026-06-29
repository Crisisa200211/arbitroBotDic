export type ApiTeam = {
  id: number;
  nombre: string;
  created_at: string;
};

export type ApiReferee = {
  id: number;
  nombre: string;
  correo: string;
  created_at?: string;
};

export type ApiMatch = {
  id: number;
  fecha_hora: string;
  tiempo_juego: number;
  estado: string;
  equipo1_id: number;
  equipo2_id: number;
  goles_equipo1: number;
  goles_equipo2: number;
  arbitro_id: number;
  created_at: string;
  equipo1: ApiTeam;
  equipo2: ApiTeam;
  arbitro: ApiReferee;
};

export type LoginResponse = {
  arbitro: ApiReferee;
  message: string;
  partidos: ApiMatch[];
};

export type StartMatchResponse = {
  inicio: string;
  message: string;
};

export type FinalizeMatchResponse = {
  message: string;
};

export type SessionData = LoginResponse & {
  startedAtByMatchId: Record<string, string>;
};

let sessionData: SessionData | null = null;

export function setSessionData(data: LoginResponse | SessionData) {
  sessionData = {
    ...data,
    startedAtByMatchId: data.startedAtByMatchId ?? {},
  };
}

export function getSessionData() {
  return sessionData;
}

export function clearSessionData() {
  sessionData = null;
}
