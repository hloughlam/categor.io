import type { GamePhase } from './types';

export function hrefForPhase(phase: GamePhase) {
  if (phase === 'play') return '/play';
  if (phase === 'reveal') return '/results';
  if (phase === 'finals') return '/finals';
  return '/lobby';
}
