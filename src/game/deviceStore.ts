import AsyncStorage from '@react-native-async-storage/async-storage';

import { PACKS } from './packs';
import { defaultSettings, type GameSettings, type RoundEndMode } from './types';

export const DEVICE_MEMORY_KEY = 'categor.device.v1';

export type DeviceMemory = {
  playerName: string;
  settings: GameSettings;
  lastCode: string;
};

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

function asSettings(value: unknown): GameSettings {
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

export function parseDeviceMemory(raw: string | null): DeviceMemory | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as unknown;
    if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
    const record = data as Record<string, unknown>;
    const playerName = typeof record.playerName === 'string' ? record.playerName.trim().slice(0, 16) : '';
    const lastCode =
      typeof record.lastCode === 'string' && /^[A-Z]{4}$/.test(record.lastCode.toUpperCase())
        ? record.lastCode.toUpperCase()
        : '';
    return {
      playerName,
      settings: asSettings(record.settings),
      lastCode,
    };
  } catch {
    return null;
  }
}

export async function loadDeviceMemory(): Promise<DeviceMemory | null> {
  try {
    return parseDeviceMemory(await AsyncStorage.getItem(DEVICE_MEMORY_KEY));
  } catch {
    return null;
  }
}

export async function saveDeviceMemory(memory: DeviceMemory): Promise<void> {
  try {
    await AsyncStorage.setItem(DEVICE_MEMORY_KEY, JSON.stringify(memory));
  } catch {
    // The game still works if this device cannot persist.
  }
}
