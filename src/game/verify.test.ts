import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  classifyEntity,
  findRejectedAnswers,
  needsEntityCheck,
  titleSupportsCategory,
  titlesMatch,
  type EntityLookup,
} from './verify';
import type { Category, Player } from './types';

function lookup(map: Record<string, Awaited<ReturnType<EntityLookup>>>): EntityLookup {
  return async (query) => map[query] ?? { ok: true, titles: [] };
}

describe('needsEntityCheck', () => {
  it('verifies factual named-entity categories only', () => {
    assert.equal(needsEntityCheck('movie'), true);
    assert.equal(needsEntityCheck('city'), true);
    assert.equal(needsEntityCheck('country'), true);
    assert.equal(needsEntityCheck('person'), true);
    assert.equal(needsEntityCheck('brand'), true);
    assert.equal(needsEntityCheck('company'), true);
    assert.equal(needsEntityCheck('animal'), true);
    assert.equal(needsEntityCheck('cartoon'), true);
    assert.equal(needsEntityCheck('hero'), true);
    assert.equal(needsEntityCheck('language'), true);
    assert.equal(needsEntityCheck('startup'), true);
  });

  it('skips descriptive and house-rule categories', () => {
    assert.equal(needsEntityCheck('school'), false);
    assert.equal(needsEntityCheck('icecream'), false);
    assert.equal(needsEntityCheck('officesnack'), false);
    assert.equal(needsEntityCheck('food'), false);
    assert.equal(needsEntityCheck('job'), false);
    assert.equal(needsEntityCheck('jobtitle'), false);
    assert.equal(needsEntityCheck('color'), false);
    assert.equal(needsEntityCheck('toy'), false);
    assert.equal(needsEntityCheck('gadget'), false);
    assert.equal(needsEntityCheck('tool'), false);
    assert.equal(needsEntityCheck('mascot'), false);
    assert.equal(needsEntityCheck('picnic'), false);
    assert.equal(needsEntityCheck('band'), false);
    assert.equal(needsEntityCheck('excuse'), false);
  });
});

describe('titlesMatch', () => {
  it('accepts exact titles, parentheticals, and known aliases', () => {
    assert.equal(titlesMatch('Inception', 'Inception', 'movie'), true);
    assert.equal(titlesMatch('Inception', 'Inception (film)', 'movie'), true);
    assert.equal(titlesMatch('The Batman', 'Batman', 'movie'), true);
    assert.equal(titlesMatch('USA', 'United States', 'country'), true);
    assert.equal(titlesMatch('UK', 'United Kingdom', 'country'), true);
    assert.equal(titlesMatch('McDonalds', "McDonald's", 'brand'), true);
    assert.equal(titlesMatch('Gaga', 'Lady Gaga', 'person'), true);
    assert.equal(titlesMatch('Spiderman', 'Spider-Man', 'hero'), true);
  });

  it('accepts common city nicknames', () => {
    assert.equal(titlesMatch('NYC', 'New York (city)', 'city'), true);
    assert.equal(titlesMatch('Big Apple', 'New York (city)', 'city'), true);
    assert.equal(titlesMatch('LA', 'Los Angeles (city)', 'city'), true);
    assert.equal(titlesMatch('Philly', 'Philadelphia (city)', 'city'), true);
    assert.equal(titlesMatch('Chi-town', 'Chicago (city)', 'city'), true);
    assert.equal(titlesMatch('Beantown', 'Boston (city)', 'city'), true);
  });

  it('rejects OpenSearch near-misses, prefixes, and surnames that could be anyone', () => {
    assert.equal(titlesMatch('Inception', "Inception of Darwin's theory", 'movie'), false);
    assert.equal(titlesMatch('Bat', 'Batman', 'movie'), false);
    assert.equal(titlesMatch('New', 'New York', 'city'), false);
    assert.equal(titlesMatch('Iron', 'Iron Man', 'hero'), false);
    assert.equal(titlesMatch('Theory', "Inception of Darwin's theory", 'movie'), false);
    assert.equal(titlesMatch('US', 'United States', 'movie'), false);
    assert.equal(titlesMatch('Smith', 'Will Smith', 'person'), false);
    assert.equal(titlesMatch('Smith', 'Adam Smith', 'person'), false);
    assert.equal(titlesMatch('Lee', 'Bruce Lee', 'person'), false);
    assert.equal(titlesMatch('Johnson', 'Dwayne Johnson', 'person'), false);
    assert.equal(titlesMatch('Johnson', 'Andrew Johnson', 'person'), false);
    assert.equal(titlesMatch('Obama', 'Barack Obama', 'person'), false);
  });
});

describe('titleSupportsCategory', () => {
  it('requires a category marker, not just an exact title', () => {
    assert.equal(titleSupportsCategory('Inception (film)', 'movie'), true);
    assert.equal(titleSupportsCategory('Inception', 'movie'), false);
    assert.equal(titleSupportsCategory('Paris (city)', 'city'), true);
    assert.equal(titleSupportsCategory('Paris', 'movie'), false);
    assert.equal(titleSupportsCategory('Paris (city)', 'movie'), false);
    assert.equal(titleSupportsCategory('Apple (company)', 'movie'), false);
    assert.equal(titleSupportsCategory('Python (programming language)', 'language'), true);
    assert.equal(titleSupportsCategory('Python (programming language)', 'animal'), false);
  });
});

describe('classifyEntity', () => {
  it('confirms a hinted title only when the result also belongs to the category', async () => {
    const real = lookup({
      'Interstellar film': { ok: true, titles: ['Interstellar', 'Interstellar (film)'] },
    });
    assert.equal(await classifyEntity('movie', 'Interstellar', real), 'real');
  });

  it('does not treat a successful empty search as fake', async () => {
    const empty = lookup({
      'Iblorbocalypse film': { ok: true, titles: [] },
    });
    assert.equal(await classifyEntity('movie', 'Iblorbocalypse', empty), 'unknown');
  });

  it('does not penalize legitimate answers Wikipedia fails to return', async () => {
    const miss = lookup({
      'Chi-town city': { ok: true, titles: [] },
      'Big Apple city': { ok: true, titles: [] },
      'McDonalds brand': { ok: true, titles: [] },
    });
    assert.equal(await classifyEntity('city', 'Chi-town', miss), 'unknown');
    assert.equal(await classifyEntity('city', 'Big Apple', miss), 'unknown');
    assert.equal(await classifyEntity('brand', 'McDonalds', miss), 'unknown');
  });

  it('accepts legitimate alternate names and city nicknames when the hinted title fits the category', async () => {
    assert.equal(
      await classifyEntity(
        'country',
        'USA',
        lookup({ 'USA country': { ok: true, titles: ['United States (country)'] } }),
      ),
      'real',
    );
    assert.equal(
      await classifyEntity(
        'brand',
        'McDonalds',
        lookup({ 'McDonalds brand': { ok: true, titles: ["McDonald's (brand)"] } }),
      ),
      'real',
    );
    assert.equal(
      await classifyEntity(
        'city',
        'NYC',
        lookup({ 'NYC city': { ok: true, titles: ['New York (city)'] } }),
      ),
      'real',
    );
    assert.equal(
      await classifyEntity(
        'city',
        'Big Apple',
        lookup({ 'Big Apple city': { ok: true, titles: ['New York (city)'] } }),
      ),
      'real',
    );
    assert.equal(
      await classifyEntity(
        'city',
        'LA',
        lookup({ 'LA city': { ok: true, titles: ['Los Angeles (city)'] } }),
      ),
      'real',
    );
    assert.equal(
      await classifyEntity(
        'city',
        'Philly',
        lookup({ 'Philly city': { ok: true, titles: ['Philadelphia (city)'] } }),
      ),
      'real',
    );
  });

  it('does not treat an exact Wikipedia title as proof of the requested category', async () => {
    assert.equal(
      await classifyEntity(
        'movie',
        'Paris',
        lookup({ 'Paris film': { ok: true, titles: ['Paris'] } }),
      ),
      'unknown',
    );
    assert.equal(
      await classifyEntity(
        'movie',
        'Paris',
        lookup({ 'Paris film': { ok: true, titles: ['Paris (city)'] } }),
      ),
      'unknown',
    );
    assert.equal(
      await classifyEntity(
        'movie',
        'Apple',
        lookup({ 'Apple film': { ok: true, titles: ['Apple (company)'] } }),
      ),
      'unknown',
    );
    assert.equal(
      await classifyEntity(
        'animal',
        'Python',
        lookup({ 'Python animal': { ok: true, titles: ['Python (programming language)'] } }),
      ),
      'unknown',
    );
    assert.equal(
      await classifyEntity(
        'language',
        'Python',
        lookup({ 'Python programming language': { ok: true, titles: ['Python (programming language)'] } }),
      ),
      'real',
    );
  });

  it('does not confirm a person from an ambiguous surname', async () => {
    const people = lookup({
      Smith: { ok: true, titles: ['Will Smith', 'Adam Smith', 'Smith (surname)'] },
      Lee: { ok: true, titles: ['Bruce Lee', 'Stan Lee'] },
      Johnson: { ok: true, titles: ['Dwayne Johnson', 'Andrew Johnson'] },
    });
    assert.equal(await classifyEntity('person', 'Smith', people), 'unknown');
    assert.equal(await classifyEntity('person', 'Lee', people), 'unknown');
    assert.equal(await classifyEntity('person', 'Johnson', people), 'unknown');
  });

  it('does not treat a prefix OpenSearch hit as proof of a real entity', async () => {
    const nearMiss = lookup({
      'Interstellar film': { ok: true, titles: ['Interstellar cloud'] },
    });
    assert.equal(await classifyEntity('movie', 'Interstellar', nearMiss), 'unknown');
  });

  it('does not mark answers fake when any lookup errors or times out', async () => {
    const timeout = lookup({
      'Iblorbocalypse film': { ok: false },
    });
    assert.equal(await classifyEntity('movie', 'Iblorbocalypse', timeout), 'unknown');
  });

  it('does not Wikipedia-check creative house rules or descriptive categories', async () => {
    const alwaysEmpty: EntityLookup = async () => ({ ok: true, titles: [] });
    assert.equal(await classifyEntity('picnic', 'Invisible ants', alwaysEmpty), 'real');
    assert.equal(await classifyEntity('band', 'Iguana Jazz Explosion', alwaysEmpty), 'real');
    assert.equal(await classifyEntity('school', 'Ink', alwaysEmpty), 'real');
    assert.equal(await classifyEntity('icecream', 'Impossible swirl', alwaysEmpty), 'real');
    assert.equal(await classifyEntity('officesnack', 'Instant noodles', alwaysEmpty), 'real');
  });

  it('accepts word-bank answers without a lookup', async () => {
    const unused: EntityLookup = async () => {
      throw new Error('lookup should not run');
    };
    assert.equal(await classifyEntity('movie', 'Inception', unused), 'real');
    assert.equal(await classifyEntity('person', 'Obama', unused), 'real');
  });
});

describe('findRejectedAnswers', () => {
  const you: Player = {
    id: 'you',
    name: 'Ada',
    color: '#000',
    isHost: true,
    isYou: true,
    isNpc: false,
  };
  const movie: Category = { id: 'movie', label: 'Movies' };
  const picnic: Category = { id: 'picnic', label: 'Never bring to a picnic' };

  it('does not reject a successful search with no matching title', async () => {
    const rejected = await findRejectedAnswers(
      [you],
      [movie, picnic],
      {
        you: {
          movie: 'Iblorbocalypse',
          picnic: 'Invisible ants',
        },
      },
      'I',
      lookup({
        'Iblorbocalypse film': { ok: true, titles: [] },
      }),
    );

    assert.equal(rejected.size, 0);
  });

  it('never rejects when a request fails', async () => {
    const rejected = await findRejectedAnswers(
      [you],
      [movie],
      { you: { movie: 'Iblorbocalypse' } },
      'I',
      lookup({
        'Iblorbocalypse film': { ok: false },
      }),
    );

    assert.equal(rejected.size, 0);
  });
});
