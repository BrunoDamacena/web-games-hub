import assert from 'node:assert/strict';
import { test } from 'node:test';
import { icon } from '../src/games/tidy-room/art.mjs';
import { height, scenes, width } from '../src/games/tidy-room/scene.mjs';
import { bed, bookshelf, desk, floor, wardrobe, zones } from '../src/games/tidy-room/room.mjs';
import {
  advance, brush, canPlace, createRoom, dustPoints, hint, isOrganized, place, problem, remaining, restore, scatter, wipe, zoneSeed,
} from '../src/games/tidy-room/rules.mjs';

const empty = () => ({ placed: {}, wiped: false });

function moves(zone, game) {
  return zone.items.flatMap(item => zone.slots
    .filter(slot => canPlace(zone, game, item.id, slot.id))
    .map(slot => [item.id, slot.id]));
}

function finish(zone, game) {
  while (!isOrganized(zone, game)) {
    const next = hint(zone, game, zone.items.map(item => item.id));
    assert.ok(next, `${zone.id} is stuck`);
    assert.equal(place(zone, game, next.itemId, next.slotId), true);
  }
}

test('the zones have the 60 items from the design', () => {
  assert.deepEqual(zones.map(zone => zone.items.length), [14, 8, 12, 14, 12]);
  for (const zone of zones) {
    assert.equal(new Set(zone.items.map(item => item.id)).size, zone.items.length);
    assert.equal(new Set(zone.slots.map(slot => slot.id)).size, zone.slots.length);
  }
});

test('no sequence of accepted moves can get a zone stuck', () => {
  for (const zone of zones) {
    for (let playout = 0; playout < 300; playout++) {
      const game = empty();
      const order = scatter(zone, playout).map(spot => spot.id);
      let turn = playout;
      while (!isOrganized(zone, game)) {
        assert.ok(hint(zone, game, order), `${zone.id} has no hint`);
        const options = moves(zone, game);
        turn = (turn * 31 + 17) % 10007;
        assert.equal(place(zone, game, ...options[turn % options.length]), true);
      }
    }
  }
});

test('floor items go only to their own destination and stay put', () => {
  const game = empty();
  assert.equal(problem(floor, game, 'can', 'hamper'), 'kind');
  assert.equal(problem(floor, game, 'unknown', 'bin'), 'unavailable');
  assert.equal(problem(floor, game, 'can', 'unknown'), 'unavailable');
  assert.equal(place(floor, game, 'can', 'bin'), true);
  assert.equal(place(floor, game, 'can', 'bin'), false);
  assert.equal(remaining(floor, game), 13);
});

test('bed layers go on from the bottom up', () => {
  const game = empty();
  assert.equal(problem(bed, game, 'duvet', 'mattress'), 'layer');
  assert.equal(problem(bed, game, 'pillow-a', 'headboard'), 'layer');
  for (const id of ['sheet', 'duvet', 'throw']) assert.equal(place(bed, game, id, 'mattress'), true);
  assert.equal(problem(bed, game, 'plush', 'headboard'), 'layer');
  assert.equal(place(bed, game, 'pillow-b', 'headboard'), true);
  assert.equal(place(bed, game, 'pillow-a', 'headboard'), true);
  assert.equal(place(bed, game, 'plush', 'headboard'), true);
});

test('the lamp belongs in the left corner', () => {
  assert.equal(problem(desk, empty(), 'lamp', 'right'), 'kind');
  assert.equal(canPlace(desk, empty(), 'lamp', 'left'), true);
});

test('ordered items accept only their own position, in any order', () => {
  assert.equal(problem(bookshelf, empty(), 'manga', 'top-1'), 'rank');
  assert.equal(canPlace(bookshelf, empty(), 'manga', 'top-4'), true);
  assert.equal(problem(wardrobe, empty(), 'black', 'hanger-1'), 'rank');
  assert.equal(canPlace(wardrobe, empty(), 'white', 'hanger-1'), true);
});

test('socks pair up without stranding another pair', () => {
  const game = empty();
  assert.equal(place(wardrobe, game, 'striped-a', 'drawer-2'), true);
  assert.equal(problem(wardrobe, game, 'striped-b', 'drawer-1'), 'split');
  assert.equal(problem(wardrobe, game, 'dotted-a', 'drawer-2'), 'pair');
  assert.equal(place(wardrobe, game, 'striped-b', 'drawer-2'), true);
  assert.equal(problem(wardrobe, game, 'dotted-a', 'drawer-2'), 'full');
});

test('the next zone unlocks only after wiping', () => {
  const room = createRoom(zones, 5);
  assert.equal(wipe(floor, room.zones[0]), false);
  finish(floor, room.zones[0]);
  assert.equal(advance(room), false);
  assert.equal(wipe(floor, room.zones[0]), true);
  assert.equal(wipe(floor, room.zones[0]), false);
  const before = zoneSeed(room);
  assert.equal(advance(room), true);
  assert.equal(room.current, 1);
  assert.notEqual(zoneSeed(room), before);
});

test('a saved room resumes at every stage', () => {
  const room = createRoom(zones, 9);
  const roundTrip = () => assert.deepEqual(restore(zones, JSON.parse(JSON.stringify(room))), room);
  for (const [index, zone] of zones.entries()) {
    const game = room.zones[index];
    const next = hint(zone, game, zone.items.map(item => item.id));
    place(zone, game, next.itemId, next.slotId);
    roundTrip();
    finish(zone, game);
    roundTrip();
    wipe(zone, game);
    roundTrip();
    advance(room);
  }
  assert.equal(room.current, 4);
});

test('a damaged save is rejected', () => {
  const fresh = () => createRoom(zones, 1);
  const broken = [
    null, 'text', {}, { ...fresh(), version: 2 }, { ...fresh(), current: 5 }, { ...fresh(), current: 1 },
    { ...fresh(), zones: [] }, { ...fresh(), zones: [null, null, null, null, null] },
  ];
  const wrongSlot = fresh();
  wrongSlot.zones[0].placed.can = 'hamper';
  const earlyWipe = fresh();
  earlyWipe.zones[0].wiped = true;
  const skippedAhead = fresh();
  skippedAhead.zones[2].placed.lamp = 'left';
  for (const saved of [...broken, wrongSlot, earlyWipe, skippedAhead]) assert.equal(restore(zones, saved), null);
});

test('the scatter depends only on the seed and keeps every item', () => {
  assert.deepEqual(scatter(floor, 42), scatter(floor, 42));
  assert.notDeepEqual(scatter(floor, 42), scatter(floor, 43));
  assert.deepEqual(scatter(floor, 42).map(spot => spot.id).sort(), floor.items.map(item => item.id).sort());
});

test('every item has a drawing', () => {
  for (const zone of zones) {
    for (const item of zone.items) assert.doesNotMatch(icon(item), /undefined/, item.id);
  }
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

test('every zone has a picture with room for everything', () => {
  const apart = ([x, y, w, h], [ox, oy, ow, oh]) => Math.abs(x - ox) >= (w + ow) / 2 || Math.abs(y - oy) >= (h + oh) / 2;
  for (const zone of zones) {
    const scene = scenes[zone.id];
    assert.equal(scene.items.length, zone.items.length, zone.id);
    assert.deepEqual(Object.keys(scene.slots).sort(), zone.slots.map(slot => slot.id).sort());
    const items = scene.items.map(([x, y]) => [x, y, scene.itemSize, scene.itemSize]);
    const slots = zone.slots.map(slot => [...scene.slots[slot.id].at, ...scene.slots[slot.id].size]);
    for (const [index, [x, y, w, h]] of [...items, ...slots].entries()) {
      assert.ok(x - w / 2 >= 0 && x + w / 2 <= width && y - h / 2 >= 0 && y + h / 2 <= height, `${zone.id} ${index} leaves the picture`);
    }
    for (const [index, slot] of slots.entries()) {
      // Wide enough to tap on a phone, and clear of everything else.
      assert.ok(slot[2] >= 53 && slot[3] >= 53, `${zone.id} slot ${index} is small`);
      for (const other of slots.slice(index + 1)) assert.ok(apart(slot, other), `${zone.id} slots overlap at ${index}`);
      // A loose item may sit over a slot's edge, but never over its middle.
      for (const item of items) assert.ok(Math.abs(item[0] - slot[0]) >= item[2] / 2 || Math.abs(item[1] - slot[1]) >= item[3] / 2, `${zone.id} item covers slot ${index}`);
    }
    // Items may pile up as long as each centre stays tappable.
    for (const [index, [x, y]] of items.entries()) {
      for (const [ox, oy] of items.slice(index + 1)) assert.ok(Math.abs(x - ox) >= 34 || Math.abs(y - oy) >= 34, `${zone.id} items hide each other at ${index}`);
    }
    // Every item that can be stored has a place to be drawn, except the bed covers.
    for (const slot of zone.slots) {
      const most = zone.items.filter(item => slot.accepts.includes(item.kind) && item.kind !== 'cover').length;
      const needed = slot.rank ? 1 : slot.pair ? 2 : most;
      assert.ok(scene.slots[slot.id].stored.length >= needed, `${zone.id} ${slot.id} cannot show its contents`);
    }
  }
});
