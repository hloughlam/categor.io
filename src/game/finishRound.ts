import { scoreRound } from './scoring';
import type { Answers, Game, RoundScore } from './types';

export type FinishSnapshot = {
  epoch: number;
  code: string;
  roundNumber: number;
  answers: Answers;
};

function withConfirmation(score: RoundScore, confirmed: Set<string>): RoundScore {
  return {
    ...score,
    breakdown: score.breakdown.map((entry) => ({
      ...entry,
      confirmed: confirmed.has(`${entry.playerId}::${entry.categoryId}`),
    })),
  };
}

export function applyFinishedRound(
  latest: Game | null,
  snapshot: FinishSnapshot,
  confirmed: Set<string>,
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
    score: withConfirmation(scoreRound(frozen), confirmed),
  };
}
