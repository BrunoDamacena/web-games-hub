import test from 'node:test';
import assert from 'node:assert/strict';
import { artIds, formOf, icon } from '../src/games/tidy-room/art.mjs';
import { rivals, types, zones } from '../src/games/tidy-room/room.mjs';
import {
  advance, backpackSize, basketFor, basketSize, blockers, brush, createDeal, createGame, dustPoints, hint, isFree,
  isLost, isOrganized, itemAt, covers, replay, restore, snapshot, start, take, wipe, zoneSeed,
} from '../src/games/tidy-room/rules.mjs';
import { height, scenes, width } from '../src/games/tidy-room/scene.mjs';
import { shapes } from '../src/games/tidy-room/shapes.mjs';

// Books set far enough apart to all be free, unless given the same spot.
const table = (kinds, queue, spots) => ({
  queue,
  items: kinds.map((type, index) => ({ type, art: 'math', tilt: 0, x: spots?.[index] ?? index * 100, y: 0 })),
});
const takeAll = (deal, state, list) => list.map(index => take(deal, state, index));

test('every item has a drawing, and each type has several', () => {
  for (const type of types) {
    assert.ok(type.items.length >= 5, type.id);
    for (const { art } of type.items) assert.doesNotMatch(icon(art), /undefined/, art);
  }
  for (const scene of Object.values(scenes)) {
    for (const slot of Object.values(scene.slots)) {
      for (const art of slot.kept) assert.doesNotMatch(icon(art), /undefined/, art);
    }
  }
});

test('every drawing has a traced outline', () => {
  assert.deepEqual(Object.keys(shapes).sort(), [...artIds].sort());
  for (const id of artIds) assert.ok(shapes[id].length === 24 && shapes[id].some(row => row), id);
});

test('outlines, not boxes, decide what is hit and what lies on what', () => {
  const headphones = { type: 'a', art: 'headphones', tilt: 0, x: 100, y: 100 };
  // The middle of the headphones is empty, so what shows through it can be picked up.
  assert.equal(covers(headphones, 100, 108), false);
  const deal = { queue: [], items: [{ type: 'a', art: 'dice', tilt: 0, x: 100, y: 112 }, headphones] };
  const state = start(deal);
  assert.equal(itemAt(deal, state, 100, 112, 0), 0);
  assert.equal(itemAt(deal, state, 300, 300), null);
});

test('an item with another on top cannot be picked up', () => {
  const deal = table(['a', 'a'], ['a'], [0, 10]);
  const state = start(deal);
  assert.deepEqual(blockers(deal, state, 0), [1]);
  assert.equal(take(deal, state, 0).refused, 'blocked');
  take(deal, state, 1);
  assert.equal(isFree(deal, state, 0), true);
});

test('items go to their basket, or wait in the backpack', () => {
  const deal = table(['a', 'c'], ['a', 'b', 'c']);
  const state = start(deal);
  assert.equal(take(deal, state, 0).events[0].kind, 'drop');
  assert.equal(take(deal, state, 1).events[0].kind, 'carry');
  assert.deepEqual(state.backpack, [1]);
  assert.equal(take(deal, state, 1).refused, 'gone');
});

test('a full basket is replaced, and the backpack empties into the new one', () => {
  const deal = table(['c', 'c', 'c', 'a', 'a', 'a', 'b', 'b', 'b'], ['a', 'b', 'c']);
  const state = start(deal);
  takeAll(deal, state, [0, 1, 2, 3, 4]);
  const { events } = take(deal, state, 5);
  // The basket of 'c' arrives, fills from the backpack and leaves in turn.
  assert.deepEqual(events.map(event => event.kind), ['drop', 'full', 'move', 'move', 'move', 'full']);
  assert.equal(state.backpack.length, 0);
  assert.equal(state.queue.length, 0);
});

test('two open baskets are never of the same type', () => {
  const state = start(table([], ['a', 'a', 'b']));
  assert.deepEqual(state.baskets.map(basket => basket.type), ['a', 'b']);
});

test('the game is lost only when the backpack is full and nothing in reach fits', () => {
  const kinds = [...Array(backpackSize).fill('c'), 'a'];
  const deal = table(kinds, ['a', 'b', 'c']);
  const state = start(deal);
  takeAll(deal, state, [0, 1, 2, 3, 4]);
  assert.equal(isLost(deal, state), false);
  take(deal, state, 5);
  assert.equal(isLost(deal, state), true);
  assert.equal(hint(deal, state), null);
});

test('a full backpack refuses more, and a hint points at something that fits', () => {
  const deal = table([...Array(backpackSize + 1).fill('c'), 'a'], ['a', 'b', 'c']);
  const state = start(deal);
  takeAll(deal, state, [0, 1, 2, 3, 4]);
  assert.equal(take(deal, state, 5).refused, 'full');
  assert.equal(hint(deal, state), 6);
});

test('every deal can be cleared, with whole baskets and no rival types', () => {
  for (const zone of zones) {
    for (let seed = 0; seed < 12; seed++) {
      const deal = createDeal(zone, seed);
      assert.equal(deal.items.length, zone.baskets * basketSize);
      const used = new Set(deal.items.map(item => item.type));
      assert.equal(used.size, zone.kinds);
      for (const pair of rivals) assert.ok(!pair.every(id => used.has(id)), `${zone.id} ${seed}`);
      const state = start(deal);
      for (const index of deal.solution) assert.equal(take(deal, state, index).refused, undefined, `${zone.id} ${seed}`);
      assert.equal(isOrganized(deal, state), true, `${zone.id} ${seed}`);
    }
  }
});

test('a seed always deals the same room, and another seed a different one', () => {
  assert.deepEqual(createDeal(zones[0], 42), createDeal(zones[0], 42));
  assert.notDeepEqual(createDeal(zones[0], 42).items, createDeal(zones[0], 43).items);
});

test('rooms are piled up, inside the places meant for them', () => {
  for (const zone of zones) {
    for (const [left, top, right, bottom] of zone.areas) {
      assert.ok(left >= 0 && right <= width && top >= 0 && bottom <= height, zone.id);
    }
    for (let seed = 0; seed < 4; seed++) {
      const deal = createDeal(zone, seed);
      const state = start(deal);
      const free = deal.items.filter((_, index) => isFree(deal, state, index)).length;
      assert.ok(free >= 6 && free < deal.items.length * 0.6, `${zone.id} ${seed}: ${free} free`);
      assert.ok(deal.items.every(({ x, y }) => zone.areas.some(([left, top, right, bottom]) => x >= left - 40 && x <= right + 40 && y >= top - 40 && y <= bottom + 40)), zone.id);
      assert.ok(deal.items.every(({ art }) => formOf(art).size >= 34), zone.id);
      // Nothing hangs over the edge of the picture.
      for (const item of deal.items) {
        for (let along = -60; along <= 60; along += 3) {
          assert.equal(covers(item, -2, item.y + along) || covers(item, width + 2, item.y + along), false, `${zone.id} ${seed}`);
          assert.equal(covers(item, item.x + along, -2) || covers(item, item.x + along, height + 2), false, `${zone.id} ${seed}`);
        }
      }
    }
  }
});

test('the next zone unlocks only after wiping', () => {
  const room = createGame(zones, 9);
  const deal = createDeal(zones[0], zoneSeed(room));
  const state = start(deal);
  assert.equal(wipe(deal, state, room.zones[0]), false);
  deal.solution.forEach(index => take(deal, state, index));
  assert.equal(advance(room), false);
  assert.equal(wipe(deal, state, room.zones[0]), true);
  assert.equal(advance(room), true);
});

test('a saved game resumes, and a broken one is refused', () => {
  const room = createGame(zones, 77);
  const deal = createDeal(zones[0], zoneSeed(room));
  room.zones[0].taken = deal.solution.slice(0, 7);
  const saved = JSON.parse(JSON.stringify(snapshot(room)));
  assert.deepEqual(restore(zones, saved), room);
  assert.equal(replay(deal, room.zones[0].taken).gone.size, 7);
  assert.equal(restore(zones, { ...saved, version: 3 }), null);
  assert.equal(restore(zones, { ...saved, current: 1 }), null);
  const twice = structuredClone(saved);
  twice.zones[0].taken.push(twice.zones[0].taken[0]);
  assert.equal(restore(zones, twice), null);
  const unfinished = structuredClone(saved);
  unfinished.zones[0].wiped = true;
  assert.equal(restore(zones, unfinished), null);
});

test('wiping cleans a growing share of a patch, counted once', () => {
  const points = dustPoints([[0, 0], [240, 0], [240, 24], [0, 24]]);
  const covered = new Set();
  const first = brush(covered, points, 20, 12, 32);
  assert.ok(first > 0 && first < 0.3);
  assert.equal(brush(covered, points, 20, 12, 32), first);
  let share = first;
  for (let x = 0; x <= 240; x += 32) share = brush(covered, points, x, 12, 32);
  assert.equal(share, 1);
});

test('every zone has dust inside its picture, thick enough to be wiped', () => {
  for (const zone of zones) {
    const { dust } = scenes[zone.id];
    assert.ok(dust.length > 1, zone.id);
    for (const [index, outline] of dust.entries()) {
      assert.ok(outline.every(([x, y]) => x >= 0 && x <= width && y >= 0 && y <= height), `${zone.id} dust ${index} leaves the picture`);
      assert.ok(dustPoints(outline).length >= 10, `${zone.id} dust ${index} is too thin`);
    }
  }
});
