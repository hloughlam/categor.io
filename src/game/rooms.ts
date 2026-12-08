import { avatarPalette } from '../theme';

import { createId, emptyTotals, randomCode } from './catalog';
import { categoriesFromPacks } from './packs';
import { parseSettings } from './settings';
import type { Category, Game, GameSettings, Player } from './types';

/** Seats drop after this quiet window. Long enough for a locked phone; short enough to clear a closed app. */
export const ROOM_STALE_MS = 45_000;

export type PublicPlayer = {
  id: string;
  name: string;
  color: string;
  isHost: boolean;
};

export type PublicRoom = {
  code: string;
  settings: GameSettings;
  categories: Category[];
  players: PublicPlayer[];
};

type Seat = PublicPlayer & {
  token: string;
  lastSeen: number;
};

type RoomRecord = {
  code: string;
  settings: GameSettings;
  categories: Category[];
  players: Seat[];
};

export type RoomResult = {
  room: PublicRoom;
  playerId: string;
  token: string;
};

export type RoomErrorCode = 'bad-name' | 'bad-code' | 'missing' | 'full';

export class RoomError extends Error {
  constructor(readonly code: RoomErrorCode) {
    super(code);
    this.name = 'RoomError';
  }
}

function publicRoom(record: RoomRecord): PublicRoom {
  return {
    code: record.code,
    settings: record.settings,
    categories: record.categories,
    players: record.players.map(({ id, name, color, isHost }) => ({ id, name, color, isHost })),
  };
}

function asName(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const name = value.trim().slice(0, 16);
  return name.length >= 2 ? name : null;
}

function asCode(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const code = value.trim().toUpperCase();
  return /^[A-Z]{4}$/.test(code) ? code : null;
}

export class RoomStore {
  constructor(
    private rooms = new Map<string, RoomRecord>(),
    private now: () => number = () => Date.now(),
  ) {}

  create(nameValue: unknown, settingsValue: unknown): RoomResult {
    const name = asName(nameValue);
    if (!name) throw new RoomError('bad-name');
    const settings = parseSettings(settingsValue);
    let code = randomCode();
    for (let attempt = 0; attempt < 20 && this.rooms.has(code); attempt += 1) {
      code = randomCode();
    }
    if (this.rooms.has(code)) throw new RoomError('bad-code');
    const playerId = createId('p');
    const token = createId('t');
    const host: Seat = {
      id: playerId,
      name,
      color: avatarPalette[0],
      isHost: true,
      token,
      lastSeen: this.now(),
    };
    const record: RoomRecord = {
      code,
      settings,
      categories: categoriesFromPacks(settings.packIds),
      players: [host],
    };
    this.rooms.set(code, record);
    return { room: publicRoom(record), playerId, token };
  }

  join(codeValue: unknown, nameValue: unknown): RoomResult {
    const code = asCode(codeValue);
    const name = asName(nameValue);
    if (!code) throw new RoomError('bad-code');
    if (!name) throw new RoomError('bad-name');
    const record = this.liveRoom(code);
    if (!record) throw new RoomError('missing');
    if (record.players.length >= record.settings.playerLimit) throw new RoomError('full');
    const playerId = createId('p');
    const token = createId('t');
    record.players.push({
      id: playerId,
      name,
      color: avatarPalette[record.players.length % avatarPalette.length],
      isHost: false,
      token,
      lastSeen: this.now(),
    });
    return { room: publicRoom(record), playerId, token };
  }

  heartbeat(codeValue: unknown, token: string): PublicRoom | null {
    const record = this.seatRoom(codeValue, token);
    if (!record) return null;
    return publicRoom(record);
  }

  leave(codeValue: unknown, token: string): PublicRoom | null {
    const code = asCode(codeValue);
    if (!code) return null;
    const record = this.liveRoom(code);
    if (!record) return null;
    const index = record.players.findIndex((player) => player.token === token);
    if (index < 0) return publicRoom(record);
    const leaving = record.players[index];
    record.players.splice(index, 1);
    if (record.players.length === 0) {
      this.rooms.delete(code);
      return null;
    }
    if (leaving?.isHost) record.players[0].isHost = true;
    return publicRoom(record);
  }

  get(codeValue: unknown): PublicRoom | null {
    const code = asCode(codeValue);
    if (!code) return null;
    const record = this.liveRoom(code);
    return record ? publicRoom(record) : null;
  }

  private liveRoom(code: string): RoomRecord | null {
    const record = this.rooms.get(code);
    if (!record) return null;
    const cutoff = this.now() - ROOM_STALE_MS;
    record.players = record.players.filter((player) => player.lastSeen >= cutoff);
    if (record.players.length === 0) {
      this.rooms.delete(code);
      return null;
    }
    if (!record.players.some((player) => player.isHost)) record.players[0].isHost = true;
    return record;
  }

  private seatRoom(codeValue: unknown, token: string): RoomRecord | null {
    const code = asCode(codeValue);
    if (!code || !token) return null;
    const record = this.rooms.get(code);
    if (!record) return null;
    const seat = record.players.find((player) => player.token === token);
    if (!seat) return null;
    seat.lastSeen = this.now();
    return this.liveRoom(code);
  }
}

export function gameFromPublicRoom(room: PublicRoom, playerId: string): Game {
  return {
    code: room.code,
    phase: 'lobby',
    letter: 'A',
    usedLetters: [],
    players: room.players.map((player) => ({
      ...player,
      isYou: player.id === playerId,
      isNpc: false,
    })),
    categories: room.categories,
    settings: room.settings,
    answers: { [playerId]: {} },
    score: null,
    totals: emptyTotals(room.players.map((player) => player.id)),
    roundNumber: 1,
  };
}

export function mergeLobbyPlayers(game: Game, room: PublicRoom, playerId: string): Game {
  const players: Player[] = room.players.map((player) => ({
    ...player,
    isYou: player.id === playerId,
    isNpc: false,
  }));
  return {
    ...game,
    players,
    settings: room.settings,
    categories: room.categories,
    totals: emptyTotals(players.map((player) => player.id)),
  };
}
