import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { applyFinishedRound } from './finishRound';
import { defaultSettings, type Game, type Player } from './types';

const you: Player = {
  id: 'you',
  name: 'Ada',
  color: '#000',
  isHost: true,
  isYou: true,
  isNpc: false,
};

function playGame(overrides: Partial<Game> = {}): Game {
  return {
    code: 'ABCD',
    phase: 'play',
    letter: 'I',
    usedLetters: ['I'],
    players: [you],
    categories: [{ id: 'movie', label: 'Movies' }],
    settings: defaultSettings,
    answers: { you: { movie: 'Inception' } },
    score: null,
    totals: { you: 0 },
    roundNumber: 1,
    checking: true,
    ...overrides,
  };
}

describe('applyFinishedRound', () => {
  const snapshot = {
    epoch: 4,
    code: 'ABCD',
    roundNumber: 1,
    answers: { you: { movie: 'Inception' }, 'npc-1': { movie: 'Interstellar' } },
  };

  it('scores the frozen snapshot and moves to reveal', () => {
    const next = applyFinishedRound(playGame(), snapshot, new Set(), 4);
    assert.equal(next?.phase, 'reveal');
    assert.equal(next?.checking, false);
    assert.deepEqual(next?.answers, snapshot.answers);
    assert.equal(next?.score?.totals.you, 2);
    assert.equal(next?.score?.breakdown[0]?.confirmed, false);
  });

  it('does not complete the same round twice', () => {
    const first = applyFinishedRound(playGame(), snapshot, new Set(['you::movie']), 4);
    const second = applyFinishedRound(first, snapshot, new Set(), 4);
    assert.equal(second, first);
    assert.equal(first?.score?.breakdown[0]?.reason, 'unique');
  });

  it('keeps snapshot answers if the live board changed mid-check', () => {
    const latest = playGame({ answers: { you: { movie: 'Iblorbocalypse' } } });
    const next = applyFinishedRound(latest, snapshot, new Set(), 4);
    assert.equal(next?.answers.you?.movie, 'Inception');
    assert.equal(next?.answers['npc-1']?.movie, 'Interstellar');
  });

  it('scores an unconfirmed invented answer from the snapshot instead of rejecting it', () => {
    const invented = {
      epoch: 4,
      code: 'ABCD',
      roundNumber: 1,
      answers: { you: { movie: 'Iblorbocalypse' } },
    };
    const next = applyFinishedRound(playGame(), invented, new Set(), 4);
    assert.equal(next?.phase, 'reveal');
    assert.equal(next?.score?.breakdown[0]?.reason, 'unique');
    assert.equal(next?.score?.breakdown[0]?.confirmed, false);
    assert.equal(next?.score?.totals.you, 2);
  });

  it('records confirmation without changing unique or matching points', () => {
    const next = applyFinishedRound(playGame(), snapshot, new Set(['you::movie']), 4);
    assert.equal(next?.score?.breakdown[0]?.confirmed, true);
    assert.equal(next?.score?.breakdown[0]?.reason, 'unique');
    assert.equal(next?.score?.totals.you, 2);
  });

  it('ignores stale verification after leave, epoch bump, or round change', () => {
    assert.equal(applyFinishedRound(null, snapshot, new Set(), 4), null);
    assert.equal(applyFinishedRound(playGame(), snapshot, new Set(), 5)?.phase, 'play');
    assert.equal(applyFinishedRound(playGame({ roundNumber: 2 }), snapshot, new Set(), 4)?.phase, 'play');
    assert.equal(applyFinishedRound(playGame({ code: 'WXYZ' }), snapshot, new Set(), 4)?.phase, 'play');
    assert.equal(
      applyFinishedRound(playGame({ phase: 'lobby', checking: false }), snapshot, new Set(), 4)?.phase,
      'lobby',
    );
  });
});
