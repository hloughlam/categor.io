import { Platform } from 'react-native';

import { WORD_BANK } from './packs';
import { isValidForLetter, normalizeAnswer } from './scoring';
import type { Answers, Category, Player } from './types';

const CREATIVE_IDS = new Set([
  'picnic',
  'band',
  'couch',
  'excuse',
  'superpower',
  'villain',
]);

const SEARCH_HINT: Record<string, string> = {
  movie: 'film',
  cartoon: 'cartoon',
  city: 'city',
  country: 'country',
  animal: 'animal',
  person: '',
  brand: '',
  food: 'food',
  job: 'occupation',
  jobtitle: 'job',
  language: 'programming language',
  company: 'company',
  startup: 'company',
  tool: 'software',
  gadget: 'device',
  hero: 'superhero',
  toy: 'toy',
  color: 'color',
  mascot: 'mascot',
};

const lookupCache = new Map<string, string[] | null>();

export function needsEntityCheck(categoryId: string) {
  return !CREATIVE_IDS.has(categoryId);
}

export function fold(value: string) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function stripDecorations(value: string) {
  return fold(value)
    .replace(/\s*\(.*?\)\s*/g, ' ')
    .replace(/^(the|a|an)\s+/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function titlesMatch(answer: string, title: string) {
  const a = stripDecorations(answer);
  const t = stripDecorations(title);
  if (!a || !t) return false;
  if (a === t) return true;
  if (t.startsWith(`${a} `) || a.startsWith(`${t} `)) return true;
  const words = a.split(' ');
  if (words.length >= 2 && t.startsWith(`${words[0]} ${words[1]}`)) return true;
  return false;
}

function inWordBank(categoryId: string, answer: string) {
  const wanted = normalizeAnswer(answer);
  return (WORD_BANK[categoryId] ?? []).some((entry) => normalizeAnswer(entry) === wanted);
}

async function wikipediaTitles(query: string): Promise<string[] | null> {
  const cached = lookupCache.get(query);
  if (cached !== undefined) return cached;

  const url =
    `https://en.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(query)}` +
    `&limit=8&namespace=0&format=json&origin=*`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const headers: Record<string, string> = {};
    if (Platform.OS !== 'web') {
      headers['Api-User-Agent'] = 'Categorio/1.0 (https://github.com/hloughlam/categor.io)';
    }
    const response = await fetch(url, { signal: controller.signal, headers });
    clearTimeout(timer);
    if (!response.ok) {
      lookupCache.set(query, null);
      return null;
    }
    const payload: unknown = await response.json();
    const titles =
      Array.isArray(payload) && Array.isArray(payload[1])
        ? payload[1].filter((item): item is string => typeof item === 'string')
        : [];
    lookupCache.set(query, titles);
    return titles;
  } catch {
    lookupCache.set(query, null);
    return null;
  }
}

function matched(answer: string, titles: string[]) {
  return titles.some((title) => titlesMatch(answer, title));
}

export async function isRealEntity(categoryId: string, answer: string): Promise<boolean> {
  if (inWordBank(categoryId, answer)) return true;

  const hint = SEARCH_HINT[categoryId];
  const queries = hint ? [`${answer.trim()} ${hint}`, answer.trim()] : [answer.trim()];

  let sawNetwork = false;
  for (const query of queries) {
    const titles = await wikipediaTitles(query);
    if (titles == null) {
      sawNetwork = true;
      continue;
    }
    if (matched(answer, titles)) return true;
  }

  // Wikipedia was unreachable: do not zero a possibly real answer.
  if (sawNetwork && queries.every((query) => lookupCache.get(query) == null)) return true;
  return false;
}

export async function findRejectedAnswers(
  players: Player[],
  categories: Category[],
  answers: Answers,
  letter: string,
): Promise<Set<string>> {
  const pending = new Map<string, Promise<boolean>>();
  const rejected = new Set<string>();
  const jobs: Promise<void>[] = [];

  for (const player of players) {
    for (const category of categories) {
      const answer = answers[player.id]?.[category.id] ?? '';
      if (!answer.trim() || !isValidForLetter(answer, letter)) continue;
      if (!needsEntityCheck(category.id)) continue;

      const cacheKey = `${category.id}::${normalizeAnswer(answer)}`;
      let check = pending.get(cacheKey);
      if (!check) {
        check = isRealEntity(category.id, answer);
        pending.set(cacheKey, check);
      }

      jobs.push(
        check.then((real) => {
          if (!real) rejected.add(`${player.id}::${category.id}`);
        }),
      );
    }
  }

  await Promise.all(jobs);
  return rejected;
}
