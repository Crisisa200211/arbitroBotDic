import { clearSessionData, getSessionData, LoginResponse, setSessionData } from '@/services/session';

export type RefereeProfile = {
  id: number;
  name: string;
  email: string;
};

function getApiBaseUrl() {
  return process.env.EXPO_PUBLIC_API_URL;
}

export async function loginReferee(email: string): Promise<LoginResponse> {
  const response = await fetch(`${getApiBaseUrl()}/arbitros/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      correo: email,
    }),
  });

  let payload: LoginResponse | { message?: string };

  try {
    payload = await response.json();
  } catch {
    throw new Error('No se pudo leer la respuesta del servidor.');
  }

  if (!response.ok) {
    throw new Error(payload.message ?? 'No fue posible iniciar sesion.');
  }

  const data = payload as LoginResponse;
  setSessionData(data);
  return data;
}

export async function getCurrentProfile(): Promise<RefereeProfile | null> {
  const session = getSessionData();

  if (!session) {
    return null;
  }

  return {
    id: session.arbitro.id,
    name: session.arbitro.nombre,
    email: session.arbitro.correo,
  };
}

export async function logoutReferee(): Promise<void> {
  clearSessionData();
}
