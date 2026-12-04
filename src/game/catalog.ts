export const LETTERS = 'ABCDEFGHIJKLMNOPRSTW'.split('');

export const NPC_NAMES = ['Maya', 'Jules', 'Theo', 'Noor', 'Ellis', 'Riley', 'Sam'];

export function shuffle<T>(items: T[]): T[] {
  const next = [...items];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

export function pickLetter(used: string[]): { letter: string; used: string[] } {
  const remaining = LETTERS.filter((letter) => !used.includes(letter));
  const pool = remaining.length > 0 ? remaining : LETTERS;
  const letter = pool[Math.floor(Math.random() * pool.length)] ?? 'C';
  return {
    letter,
    used: remaining.length > 0 ? [...used, letter] : [letter],
  };
}

export function randomCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  return Array.from({ length: 4 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join('');
}

export function createId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

export function graceSeconds(mode: 'first' | 'plus5' | 'plus10'): number {
  if (mode === 'plus5') return 5;
  if (mode === 'plus10') return 10;
  return 0;
}

export function addScores(base: Record<string, number>, extra: Record<string, number>): Record<string, number> {
  const next = { ...base };
  for (const [id, value] of Object.entries(extra)) {
    next[id] = (next[id] ?? 0) + value;
  }
  return next;
}

export function emptyTotals(playerIds: string[]): Record<string, number> {
  return Object.fromEntries(playerIds.map((id) => [id, 0]));
}
