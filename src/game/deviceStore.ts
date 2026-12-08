import AsyncStorage from '@react-native-async-storage/async-storage';

import { parseSettings } from './settings';
import type { GameSettings } from './types';

export const DEVICE_MEMORY_KEY = 'categor.device.v1';

export type DeviceMemory = {
  playerName: string;
  settings: GameSettings;
  lastCode: string;
};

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
      settings: parseSettings(record.settings),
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
