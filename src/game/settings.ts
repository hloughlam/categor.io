import { PACKS } from './packs';
import { defaultSettings, type GameSettings, type RoundEndMode } from './types';

const PLAYER_LIMITS = [4, 6, 8] as const;
const ROUND_COUNTS = [3, 5, 7] as const;
const ROUND_SECONDS = [45, 60, 90] as const;
const ROUND_END_MODES: RoundEndMode[] = ['first', 'plus5', 'plus10'];
const PACK_IDS = new Set(PACKS.map((pack) => pack.id));

function asPlayerLimit(value: unknown): GameSettings['playerLimit'] | null {
  return PLAYER_LIMITS.find((limit) => limit === value) ?? null;
}

function asRoundCount(value: unknown): GameSettings['roundCount'] | null {
  return ROUND_COUNTS.find((count) => count === value) ?? null;
}

function asRoundSeconds(value: unknown): GameSettings['roundSeconds'] | null {
  return ROUND_SECONDS.find((seconds) => seconds === value) ?? null;
}

function asRoundEndMode(value: unknown): RoundEndMode | null {
  return ROUND_END_MODES.find((mode) => mode === value) ?? null;
}

function asPackIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [...defaultSettings.packIds];
  const packIds = value.filter((id): id is string => typeof id === 'string' && PACK_IDS.has(id));
  return packIds.length ? [...new Set(packIds)] : [...defaultSettings.packIds];
}

export function parseSettings(value: unknown): GameSettings {
  if (!value || typeof value !== 'object') return { ...defaultSettings, packIds: [...defaultSettings.packIds] };
  const raw = value as Record<string, unknown>;
  return {
    playerLimit: asPlayerLimit(raw.playerLimit) ?? defaultSettings.playerLimit,
    roundCount: asRoundCount(raw.roundCount) ?? defaultSettings.roundCount,
    roundSeconds: asRoundSeconds(raw.roundSeconds) ?? defaultSettings.roundSeconds,
    roundEndMode: asRoundEndMode(raw.roundEndMode) ?? defaultSettings.roundEndMode,
    packIds: asPackIds(raw.packIds),
  };
}
