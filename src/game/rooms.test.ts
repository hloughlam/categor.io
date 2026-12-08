import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { RoomError, RoomStore, gameFromPublicRoom } from './rooms';
import { defaultSettings } from './types';

describe('RoomStore', () => {
  it('lets a second player join the same room and see both seats', () => {
    const store = new RoomStore();
    const created = store.create('Nico', { ...defaultSettings, playerLimit: 6, packIds: ['general'] });
    const joined = store.join(created.room.code, 'Jules');

    assert.equal(joined.room.code, created.room.code);
    assert.deepEqual(
      joined.room.players.map((player) => player.name),
      ['Nico', 'Jules'],
    );
    assert.equal(joined.room.players[0]?.isHost, true);
    assert.equal(joined.room.players[1]?.isHost, false);
    assert.equal(store.get(created.room.code)?.players.length, 2);

    const nicoView = gameFromPublicRoom(joined.room, created.playerId);
    const julesView = gameFromPublicRoom(joined.room, joined.playerId);
    assert.equal(nicoView.players.find((player) => player.isYou)?.name, 'Nico');
    assert.equal(julesView.players.find((player) => player.isYou)?.name, 'Jules');
    assert.equal(
      nicoView.players.map((player) => player.name).join(','),
      julesView.players.map((player) => player.name).join(','),
    );
  });

  it('rejects a missing or full room', () => {
    const store = new RoomStore();
    assert.throws(() => store.join('ZZZZ', 'Jules'), (error: unknown) => error instanceof RoomError && error.code === 'missing');
    const created = store.create('Nico', { ...defaultSettings, playerLimit: 4 });
    store.join(created.room.code, 'Ava');
    store.join(created.room.code, 'Bo');
    store.join(created.room.code, 'Cy');
    assert.throws(() => store.join(created.room.code, 'Dee'), (error: unknown) => error instanceof RoomError && error.code === 'full');
  });

  it('removes a player on leave and promotes a new host', () => {
    const store = new RoomStore();
    const created = store.create('Nico', defaultSettings);
    const joined = store.join(created.room.code, 'Jules');
    const afterHostLeaves = store.leave(created.room.code, created.token);
    assert.equal(afterHostLeaves?.players.length, 1);
    assert.equal(afterHostLeaves?.players[0]?.name, 'Jules');
    assert.equal(afterHostLeaves?.players[0]?.isHost, true);
    assert.equal(store.leave(created.room.code, joined.token), null);
    assert.equal(store.get(created.room.code), null);
  });

  it('drops a seat that stops heartbeating', () => {
    let now = 1_000;
    const store = new RoomStore(new Map(), () => now);
    const created = store.create('Nico', defaultSettings);
    store.join(created.room.code, 'Jules');
    now += 13_000;
    store.heartbeat(created.room.code, created.token);
    const room = store.get(created.room.code);
    assert.deepEqual(
      room?.players.map((player) => player.name),
      ['Nico'],
    );
  });
});
