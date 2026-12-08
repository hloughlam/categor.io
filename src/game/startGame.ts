import { avatarPalette } from '../theme';

import { createId, emptyTotals, NPC_NAMES, pickLetter } from './catalog';
import { categoriesFromPacks } from './packs';
import { defaultSettings, type Game, type GameSettings, type Player } from './types';

function youPlayer(name: string, isHost: boolean): Player {
  return {
    id: 'you',
    name: name.trim(),
    color: avatarPalette[0],
    isHost,
    isYou: true,
    isNpc: false,
  };
}

const EXTRA_NPC_NAMES = ['Ash', 'Quinn', 'Ira'] as const;

function npcPlayers(count: number, startIndex: number, hostFirst = false, skipName?: string): Player[] {
  const skip = skipName?.trim().toLowerCase();
  const names = [...NPC_NAMES, ...EXTRA_NPC_NAMES].filter((name) => name.toLowerCase() !== skip);
  return names.slice(0, count).map((name, index) => ({
    id: createId('npc'),
    name,
    color: avatarPalette[(startIndex + index) % avatarPalette.length],
    isHost: hostFirst && index === 0,
    isYou: false,
    isNpc: true,
  }));
}

function seatPlayers(name: string, limit: GameSettings['playerLimit'], youAreHost: boolean): Player[] {
  const you = youPlayer(name, youAreHost);
  const npcCount = Math.max(1, limit - 1);
  if (youAreHost) return [you, ...npcPlayers(npcCount, 1, false, name)];
  return [...npcPlayers(npcCount, 2, true, name), you];
}

export function freshGame(name: string, settings: GameSettings, code: string, youAreHost: boolean): Game {
  const players = seatPlayers(name, settings.playerLimit, youAreHost);
  const { letter, used } = pickLetter([]);
  return {
    code,
    phase: 'lobby',
    letter,
    usedLetters: used,
    players,
    categories: categoriesFromPacks(settings.packIds),
    settings,
    answers: { you: {} },
    score: null,
    totals: emptyTotals(players.map((player) => player.id)),
    roundNumber: 1,
  };
}

export function startJoinedGame(name: string, code: string): Game | null {
  const trimmedName = name.trim();
  const trimmedCode = code.trim().toUpperCase();
  if (trimmedName.length < 2 || !/^[A-Z]{4}$/.test(trimmedCode)) return null;
  return freshGame(trimmedName, defaultSettings, trimmedCode, false);
}
