import { RoomError, type PublicRoom, type RoomErrorCode, type RoomResult } from './rooms';
import type { GameSettings } from './types';

export function roomApiBase(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/$/, '');
  if (fromEnv) return fromEnv;
  if (typeof window !== 'undefined' && window.location?.hostname) {
    return `${window.location.protocol}//${window.location.hostname}:8787`;
  }
  return 'http://127.0.0.1:8787';
}

const messages: Record<RoomErrorCode, string> = {
  'bad-name': 'Need a name of at least two letters.',
  'bad-code': 'Need a four-letter room code.',
  missing: 'No room with that code. Ask the host to open the lobby first.',
  full: 'That room is full.',
};

async function request(path: string, init?: RequestInit): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(`${roomApiBase()}${path}`, {
      ...init,
      headers: {
        'content-type': 'application/json',
        ...(init?.headers ?? {}),
      },
    });
  } catch {
    throw new Error('Cannot reach the room server. Start it with npm run server.');
  }
  if (response.status === 204) return null;
  const body = (await response.json().catch(() => ({}))) as { error?: RoomErrorCode; room?: PublicRoom };
  if (!response.ok) {
    const code = body.error;
    if (code && code in messages) throw new RoomError(code);
    throw new Error('The room server could not complete that.');
  }
  return body;
}

export async function createSharedRoom(name: string, settings: GameSettings): Promise<RoomResult> {
  return (await request('/rooms', {
    method: 'POST',
    body: JSON.stringify({ name, settings }),
  })) as RoomResult;
}

export async function joinSharedRoom(code: string, name: string): Promise<RoomResult> {
  return (await request(`/rooms/${code}/join`, {
    method: 'POST',
    body: JSON.stringify({ name }),
  })) as RoomResult;
}

export async function heartbeatSharedRoom(code: string, token: string): Promise<PublicRoom | null> {
  try {
    const body = (await request(`/rooms/${code}/heartbeat`, {
      method: 'POST',
      body: JSON.stringify({ token }),
    })) as { room: PublicRoom } | null;
    return body?.room ?? null;
  } catch (error) {
    if (error instanceof RoomError && error.code === 'missing') return null;
    throw error;
  }
}

export async function leaveSharedRoom(code: string, token: string): Promise<void> {
  try {
    await request(`/rooms/${code}/leave`, {
      method: 'POST',
      body: JSON.stringify({ token }),
    });
  } catch {
    // Leaving still clears local state if the room is already gone.
  }
}

export function roomErrorMessage(error: unknown): string {
  if (error instanceof RoomError) return messages[error.code];
  if (error instanceof Error && error.message) return error.message;
  return 'Could not reach that room.';
}
