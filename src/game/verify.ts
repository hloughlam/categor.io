import { WORD_BANK } from './packs';
import { isValidForLetter, normalizeAnswer } from './scoring';
import type { Answers, Category, Player } from './types';

/** Categories where Wikipedia is a reasonable source of named entities. */
const ENTITY_IDS = new Set([
  'movie',
  'city',
  'country',
  'person',
  'brand',
  'company',
  'animal',
  'cartoon',
  'hero',
  'language',
  'startup',
]);

/** Only hinted queries are used. An unhinted name search is not category evidence. */
const SEARCH_HINT: Record<string, string> = {
  movie: 'film',
  cartoon: 'cartoon',
  city: 'city',
  country: 'country',
  animal: 'animal',
  brand: 'brand',
  company: 'company',
  language: 'programming language',
  startup: 'company',
  hero: 'superhero',
  person: 'person',
};

const CATEGORY_MARKERS: Record<string, string[]> = {
  movie: ['film', 'movie', 'film series', 'cinema'],
  cartoon: ['cartoon', 'animated', 'anime', 'tv series'],
  city: ['city', 'town', 'capital', 'municipality'],
  country: ['country', 'republic', 'kingdom', 'sovereign state'],
  animal: ['animal', 'species', 'genus', 'bird', 'mammal', 'fish', 'snake'],
  brand: ['brand', 'company', 'corporation'],
  company: ['company', 'corporation', 'business'],
  language: ['language', 'programming language'],
  startup: ['company', 'software', 'product', 'startup'],
  hero: ['character', 'superhero', 'comics'],
  person: [
    'singer',
    'actor',
    'actress',
    'musician',
    'politician',
    'writer',
    'author',
    'rapper',
    'comedian',
    'director',
    'artist',
    'athlete',
    'president',
  ],
};

const NOT_A_PERSON = ['surname', 'family name', 'given name'];

const ALIASES: Record<string, Record<string, string>> = {
  country: {
    usa: 'united states',
    us: 'united states',
    america: 'united states',
    'united states of america': 'united states',
    uk: 'united kingdom',
    britain: 'united kingdom',
    'great britain': 'united kingdom',
  },
  city: {
    nyc: 'new york',
    'new york city': 'new york',
    'big apple': 'new york',
    'the big apple': 'new york',
    la: 'los angeles',
    'l a': 'los angeles',
    'los angeles': 'los angeles',
    sf: 'san francisco',
    'san fran': 'san francisco',
    philly: 'philadelphia',
    'chi town': 'chicago',
    chitown: 'chicago',
    beantown: 'boston',
    'bean town': 'boston',
    nola: 'new orleans',
  },
  person: {
    gaga: 'lady gaga',
    jlo: 'jennifer lopez',
  },
  brand: {
    mcdonalds: 'mcdonald s',
  },
  hero: {
    spiderman: 'spider man',
  },
};

export type LookupResult = { ok: true; titles: string[] } | { ok: false };

export type EntityLookup = (query: string) => Promise<LookupResult>;

export type EntityVerdict = 'real' | 'unknown';

export function needsEntityCheck(categoryId: string) {
  return ENTITY_IDS.has(categoryId);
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

export function coreName(value: string, categoryId?: string) {
  const stripped = fold(value.replace(/\s*\(.*?\)\s*/g, ' '))
    .replace(/^(the|a|an)\s+/, '')
    .replace(/\s+/g, ' ')
    .trim();
  const aliases = categoryId ? ALIASES[categoryId] : undefined;
  return aliases?.[stripped] ?? stripped;
}

function containsMarker(text: string, markers: string[]) {
  const haystack = fold(text);
  if (!haystack) return false;
  return markers.some((marker) => {
    const needle = fold(marker);
    return (
      haystack === needle ||
      haystack.startsWith(`${needle} `) ||
      haystack.endsWith(` ${needle}`) ||
      haystack.includes(` ${needle} `)
    );
  });
}

function parenthetical(title: string) {
  const match = title.match(/\(([^)]+)\)/);
  return match?.[1] ?? '';
}

function identifiablePerson(answer: string) {
  return coreName(answer, 'person').split(' ').filter(Boolean).length >= 2;
}

/**
 * People: confirm full names and aliases that expand to a full name (Gaga → Lady Gaga).
 * A single token is never enough, so Smith/Lee/Johnson stay unconfirmed even if Wikipedia
 * returns famous people with that surname. Primary biographies often have no parenthetical;
 * those count only for identifiable names. Surname articles never count.
 */
export function titleSupportsCategory(title: string, categoryId: string, answer = '') {
  const note = parenthetical(title);

  if (categoryId === 'person') {
    if (!identifiablePerson(answer)) return false;
    if (containsMarker(note, NOT_A_PERSON)) return false;
    if (!note) return true;
    return containsMarker(note, CATEGORY_MARKERS.person);
  }

  const own = CATEGORY_MARKERS[categoryId] ?? [];
  return Boolean(note && own.length > 0 && containsMarker(note, own));
}

export function titlesMatch(answer: string, title: string, categoryId?: string) {
  const a = coreName(answer, categoryId);
  const t = coreName(title, categoryId);
  return Boolean(a && t && a === t);
}

function inWordBank(categoryId: string, answer: string) {
  const wanted = normalizeAnswer(answer);
  return (WORD_BANK[categoryId] ?? []).some((entry) => normalizeAnswer(entry) === wanted);
}

export async function wikipediaLookup(query: string): Promise<LookupResult> {
  const url =
    `https://en.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(query)}` +
    `&limit=8&namespace=0&format=json&origin=*`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    try {
      const response = await fetch(url, {
        signal: controller.signal,
        headers: {
          'Api-User-Agent': 'Categorio/1.0 (https://github.com/hloughlam/categor.io)',
        },
      });
      if (!response.ok) return { ok: false };
      const payload: unknown = await response.json();
      const titles =
        Array.isArray(payload) && Array.isArray(payload[1])
          ? payload[1].filter((item): item is string => typeof item === 'string')
          : [];
      return { ok: true, titles };
    } finally {
      clearTimeout(timer);
    }
  } catch {
    return { ok: false };
  }
}

export async function classifyEntity(
  categoryId: string,
  answer: string,
  lookup: EntityLookup = wikipediaLookup,
): Promise<EntityVerdict> {
  if (!needsEntityCheck(categoryId)) return 'real';
  if (inWordBank(categoryId, answer)) return 'real';

  const hint = SEARCH_HINT[categoryId];
  if (!hint) return 'unknown';

  const result = await lookup(`${answer.trim()} ${hint}`);
  if (!result.ok) return 'unknown';

  const confirmed = result.titles.some(
    (title) => titlesMatch(answer, title, categoryId) && titleSupportsCategory(title, categoryId, answer),
  );
  return confirmed ? 'real' : 'unknown';
}

/** Wikipedia can confirm; it never rejects. Returns keys that were confirmed. */
export async function verifyRoundAnswers(
  players: Player[],
  categories: Category[],
  answers: Answers,
  letter: string,
  lookup: EntityLookup = wikipediaLookup,
): Promise<Set<string>> {
  const pending = new Map<string, Promise<EntityVerdict>>();
  const confirmed = new Set<string>();
  const jobs: Promise<void>[] = [];

  for (const player of players) {
    for (const category of categories) {
      const answer = answers[player.id]?.[category.id] ?? '';
      if (!answer.trim() || !isValidForLetter(answer, letter)) continue;
      if (!needsEntityCheck(category.id)) continue;

      const cacheKey = `${category.id}::${normalizeAnswer(answer)}`;
      let check = pending.get(cacheKey);
      if (!check) {
        check = classifyEntity(category.id, answer, lookup);
        pending.set(cacheKey, check);
      }

      jobs.push(
        check.then((verdict) => {
          if (verdict === 'real') confirmed.add(`${player.id}::${category.id}`);
        }),
      );
    }
  }

  await Promise.all(jobs);
  return confirmed;
}
