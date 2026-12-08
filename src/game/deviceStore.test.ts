import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { parseDeviceMemory } from './deviceStore';
import { defaultSettings } from './types';

describe('parseDeviceMemory', () => {
  it('returns null for empty or invalid payloads', () => {
    assert.equal(parseDeviceMemory(null), null);
    assert.equal(parseDeviceMemory(''), null);
    assert.equal(parseDeviceMemory('{'), null);
    assert.equal(parseDeviceMemory('[]'), null);
  });

  it('reads a name, last room code, and house rules', () => {
    const memory = parseDeviceMemory(
      JSON.stringify({
        playerName: '  Jules  ',
        lastCode: 'fern',
        settings: {
          playerLimit: 6,
          roundCount: 5,
          roundSeconds: 90,
          roundEndMode: 'plus10',
          packIds: ['general', 'kids', 'general', 'nope'],
        },
      }),
    );
    assert.deepEqual(memory, {
      playerName: 'Jules',
      lastCode: 'FERN',
      settings: {
        playerLimit: 6,
        roundCount: 5,
        roundSeconds: 90,
        roundEndMode: 'plus10',
        packIds: ['general', 'kids'],
      },
    });
  });

  it('falls back to defaults for unknown settings and codes', () => {
    const memory = parseDeviceMemory(
      JSON.stringify({
        playerName: 'A very long display name that should clip',
        lastCode: 'NO',
        settings: {
          playerLimit: 99,
          roundCount: 1,
          roundSeconds: 12,
          roundEndMode: 'never',
          packIds: ['mystery'],
        },
      }),
    );
    assert.equal(memory?.playerName, 'A very long disp');
    assert.equal(memory?.lastCode, '');
    assert.deepEqual(memory?.settings, {
      ...defaultSettings,
      packIds: ['general'],
    });
  });
});
