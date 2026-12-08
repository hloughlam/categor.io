import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { startJoinedGame } from './startGame';
import { defaultSettings } from './types';

describe('startJoinedGame', () => {
  it('uses default house rules instead of remembered create settings', () => {
    const remembered = {
      playerLimit: 8 as const,
      roundCount: 7 as const,
      roundSeconds: 90 as const,
      roundEndMode: 'plus10' as const,
      packIds: ['kids', 'custom'],
    };
    const game = startJoinedGame('Nico', 'ylrm');

    assert.ok(game);
    assert.equal(game.code, 'YLRM');
    assert.equal(game.players.find((player) => player.isYou)?.isHost, false);
    assert.deepEqual(game.settings, defaultSettings);
    assert.notDeepEqual(game.settings, remembered);
    assert.equal(game.players.length, defaultSettings.playerLimit);
  });

  it('rejects a short name or a non four-letter code', () => {
    assert.equal(startJoinedGame('N', 'YLRM'), null);
    assert.equal(startJoinedGame('Nico', 'YR'), null);
  });
});
