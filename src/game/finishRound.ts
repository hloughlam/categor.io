import { scoreRound } from './scoring';
import type { Answers, Game } from './types';

export type FinishSnapshot = {
  epoch: number;
  code: string;
  roundNumber: number;
  answers: Answers;
};

export function applyFinishedRound(
  latest: Game | null,
  snapshot: FinishSnapshot,
  rejected: Set<string>,
  currentEpoch: number,
): Game | null {
  if (!latest) return latest;
  if (snapshot.epoch !== currentEpoch) return latest;
  if (latest.phase !== 'play') return latest;
  if (latest.code !== snapshot.code || latest.roundNumber !== snapshot.roundNumber) return latest;

  const frozen: Game = {
    ...latest,
    answers: snapshot.answers,
    checking: false,
  };

  return {
    ...frozen,
    phase: 'reveal',
    score: scoreRound(frozen, rejected),
  };
}
