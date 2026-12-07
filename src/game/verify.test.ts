import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { classifyEntity, findRejectedAnswers, needsEntityCheck, titlesMatch, type EntityLookup } from './verify';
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
    assert.equal(titlesMatch('NYC', 'New York', 'city'), true);
    assert.equal(titlesMatch('McDonalds', "McDonald's", 'brand'), true);
    assert.equal(titlesMatch('Gaga', 'Lady Gaga', 'person'), true);
    assert.equal(titlesMatch('Obama', 'Barack Obama', 'person'), true);
  });

  it('rejects OpenSearch near-misses and prefixes', () => {
    assert.equal(titlesMatch('Inception', "Inception of Darwin's theory", 'movie'), false);
    assert.equal(titlesMatch('Bat', 'Batman', 'movie'), false);
    assert.equal(titlesMatch('New', 'New York', 'city'), false);
    assert.equal(titlesMatch('Iron', 'Iron Man', 'hero'), false);
    assert.equal(titlesMatch('Theory', "Inception of Darwin's theory", 'movie'), false);
    assert.equal(titlesMatch('US', 'United States', 'movie'), false);
  });
});

describe('classifyEntity', () => {
  it('treats Wikipedia hits as real and empty hits as fake', async () => {
    const real = lookup({
      'Interstellar film': { ok: true, titles: ['Interstellar', 'Interstellar (film)'] },
    });
    const fake = lookup({
      'Iblorbocalypse film': { ok: true, titles: [] },
      Iblorbocalypse: { ok: true, titles: [] },
    });

    assert.equal(await classifyEntity('movie', 'Interstellar', real), 'real');
    assert.equal(await classifyEntity('movie', 'Iblorbocalypse', fake), 'fake');
  });

  it('does not treat a prefix OpenSearch hit as proof of a real entity', async () => {
    const nearMiss = lookup({
      'Interstellar film': { ok: true, titles: ['Interstellar cloud'] },
      Interstellar: { ok: true, titles: ['Interstellar cloud'] },
    });
    assert.equal(await classifyEntity('movie', 'Interstellar', nearMiss), 'fake');
  });

  it('does not mark answers fake when any lookup errors or times out', async () => {
    const timeout = lookup({
      'Iblorbocalypse film': { ok: false },
      Iblorbocalypse: { ok: true, titles: [] },
    });
    const bothFail = lookup({
      'Iblorbocalypse film': { ok: false },
      Iblorbocalypse: { ok: false },
    });
    const hintedEmptyThenError = lookup({
      'Iblorbocalypse film': { ok: true, titles: [] },
      Iblorbocalypse: { ok: false },
    });

    assert.equal(await classifyEntity('movie', 'Iblorbocalypse', timeout), 'unknown');
    assert.equal(await classifyEntity('movie', 'Iblorbocalypse', bothFail), 'unknown');
    assert.equal(await classifyEntity('movie', 'Iblorbocalypse', hintedEmptyThenError), 'unknown');
  });

  it('does not Wikipedia-check creative house rules or descriptive categories', async () => {
    const alwaysFake: EntityLookup = async () => ({ ok: true, titles: [] });
    assert.equal(await classifyEntity('picnic', 'Invisible ants', alwaysFake), 'real');
    assert.equal(await classifyEntity('band', 'Iguana Jazz Explosion', alwaysFake), 'real');
    assert.equal(await classifyEntity('school', 'Ink', alwaysFake), 'real');
    assert.equal(await classifyEntity('icecream', 'Impossible swirl', alwaysFake), 'real');
    assert.equal(await classifyEntity('officesnack', 'Instant noodles', alwaysFake), 'real');
  });

  it('accepts word-bank answers without a lookup', async () => {
    const unused: EntityLookup = async () => {
      throw new Error('lookup should not run');
    };
    assert.equal(await classifyEntity('movie', 'Inception', unused), 'real');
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

  it('rejects only confirmed fakes', async () => {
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
        Iblorbocalypse: { ok: true, titles: [] },
      }),
    );

    assert.deepEqual([...rejected], ['you::movie']);
  });

  it('never rejects when a request fails', async () => {
    const rejected = await findRejectedAnswers(
      [you],
      [movie],
      { you: { movie: 'Iblorbocalypse' } },
      'I',
      lookup({
        'Iblorbocalypse film': { ok: false },
        Iblorbocalypse: { ok: true, titles: [] },
      }),
    );

    assert.equal(rejected.size, 0);
  });
});
