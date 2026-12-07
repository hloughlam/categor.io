import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { isValidForLetter, scoreRound } from './scoring';
import type { Category, Player } from './types';

const you: Player = {
  id: 'you',
  name: 'Ada',
  color: '#000',
  isHost: true,
  isYou: true,
  isNpc: false,
};
const rival: Player = {
  id: 'npc-1',
  name: 'Nico',
  color: '#111',
  isHost: false,
  isYou: false,
  isNpc: true,
};
const movie: Category = { id: 'movie', label: 'Movies' };
const picnic: Category = { id: 'picnic', label: 'Never bring to a picnic' };

function game(answers: Record<string, Record<string, string>>, letter = 'I') {
  return {
    players: [you, rival],
    categories: [movie, picnic],
    answers,
    letter,
  };
}

describe('isValidForLetter', () => {
  it('requires a non-empty answer that starts with the round letter', () => {
    assert.equal(isValidForLetter('Inception', 'I'), true);
    assert.equal(isValidForLetter(' inception', 'I'), true);
    assert.equal(isValidForLetter('Batman', 'I'), false);
    assert.equal(isValidForLetter('   ', 'I'), false);
  });
});

describe('scoreRound', () => {
  it('awards +2 unique and +1 matching, and 0 for empty, invalid, or fake', () => {
    const result = scoreRound(
      game({
        you: { movie: 'Inception', picnic: 'Invisible ants' },
        'npc-1': { movie: 'Inception', picnic: 'Ice sculptures' },
      }),
      new Set(['npc-1::picnic']),
    );

    const byKey = Object.fromEntries(
      result.breakdown.map((entry) => [`${entry.playerId}:${entry.categoryId}`, entry]),
    );

    assert.equal(byKey['you:movie']?.points, 1);
    assert.equal(byKey['you:movie']?.reason, 'shared');
    assert.equal(byKey['npc-1:movie']?.points, 1);
    assert.equal(byKey['npc-1:movie']?.reason, 'shared');
    assert.equal(byKey['you:picnic']?.points, 2);
    assert.equal(byKey['you:picnic']?.reason, 'unique');
    assert.equal(byKey['npc-1:picnic']?.points, 0);
    assert.equal(byKey['npc-1:picnic']?.reason, 'fake');
    assert.deepEqual(result.totals, { you: 3, 'npc-1': 1 });
  });

  it('scores invalid starting letters as 0 without treating them as fake', () => {
    const result = scoreRound(
      game({
        you: { movie: 'Batman', picnic: '' },
        'npc-1': { movie: '', picnic: 'Ants' },
      }),
    );

    const byKey = Object.fromEntries(
      result.breakdown.map((entry) => [`${entry.playerId}:${entry.categoryId}`, entry]),
    );

    assert.equal(byKey['you:movie']?.points, 0);
    assert.equal(byKey['you:movie']?.reason, 'invalid');
    assert.equal(byKey['you:picnic']?.points, 0);
    assert.equal(byKey['you:picnic']?.reason, 'empty');
    assert.equal(byKey['npc-1:picnic']?.points, 0);
    assert.equal(byKey['npc-1:picnic']?.reason, 'invalid');
    assert.deepEqual(result.totals, { you: 0, 'npc-1': 0 });
  });

  it('does not let a fake answer share points with a real duplicate', () => {
    const result = scoreRound(
      game({
        you: { movie: 'Inception', picnic: 'Ice' },
        'npc-1': { movie: 'Inception', picnic: 'Ice' },
      }),
      new Set(['npc-1::movie']),
    );

    const movies = result.breakdown.filter((entry) => entry.categoryId === 'movie');
    const yours = movies.find((entry) => entry.playerId === 'you');
    const theirs = movies.find((entry) => entry.playerId === 'npc-1');
    assert.equal(yours?.points, 2);
    assert.equal(yours?.reason, 'unique');
    assert.equal(theirs?.points, 0);
    assert.equal(theirs?.reason, 'fake');
  });
});
