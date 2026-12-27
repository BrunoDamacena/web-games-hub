import { formOf } from './art.mjs';
import { rivals, types } from './room.mjs';
import { height, width } from './scene.mjs';
import { shapes } from './shapes.mjs';

export const basketSize = 3;
export const openBaskets = 2;
export const backpackSize = 5;

// Overlaps are measured on a grid this fine, in picture units. Sharing this many cells
// is enough to hold the thing underneath down; fewer cannot be seen. Piles are laid to
// avoid overlaps under `clear`, which are hard to judge by eye.
const cell = 3;
const holds = 3;
const clear = 12;

export function zoneSeed(room, index = room.current) {
  return (room.seed + index * 7919) >>> 0;
}

// Mulberry32: small, seeded and good enough to shuffle a room.
function random(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = Math.imul(state ^ (state >>> 15), state | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled(list, next) {
  const copy = [...list];
  for (let index = copy.length - 1; index > 0; index--) {
    const other = Math.floor(next() * (index + 1));
    [copy[index], copy[other]] = [copy[other], copy[index]];
  }
  return copy;
}

const pick = (list, next) => list[Math.floor(next() * list.length)];

// Whether a thing is painted at a point of the picture: its drawing, turned and laid
// flat as `icon` shows it, together with the thickness below.
export function covers({ art, x, y, tilt }, atX, atY) {
  const { size, depth, flat } = formOf(art);
  const scale = 24 / size;
  const turn = tilt * Math.PI / 180;
  const cos = Math.cos(turn);
  const sin = Math.sin(turn);
  const across = (atX - x) * scale;
  for (const sunk of [0, depth / 2, depth]) {
    const down = ((atY - y) * scale - sunk) / flat;
    const column = Math.floor(across * cos + down * sin + 12);
    const row = Math.floor(down * cos - across * sin + 12);
    if (column >= 0 && column < 24 && shapes[art][row] & 1 << column) return true;
  }
  return false;
}

// The grid cells a thing covers.
function footprint(item) {
  const cells = new Set();
  const reach = formOf(item.art).size * 0.8;
  for (let row = Math.floor((item.y - reach) / cell); row <= (item.y + reach) / cell; row++) {
    for (let column = Math.floor((item.x - reach) / cell); column <= (item.x + reach) / cell; column++) {
      if (covers(item, (column + 0.5) * cell, (row + 0.5) * cell)) cells.add(row * 1000 + column);
    }
  }
  return cells;
}

// Later items lie on top of earlier ones. Which lie over each never changes, so it is
// worked out once per deal.
const stacks = new WeakMap();
function above(deal) {
  if (!stacks.has(deal)) {
    const prints = deal.items.map(footprint);
    stacks.set(deal, prints.map((print, index) => {
      const found = [];
      for (let at = index + 1; at < prints.length; at++) {
        let shared = 0;
        for (const key of prints[at]) if (print.has(key) && ++shared === holds) break;
        if (shared === holds) found.push(at);
      }
      return found;
    }));
  }
  return stacks.get(deal);
}

// The other way round: what each thing is holding down.
const holding = new WeakMap();
function beneath(deal) {
  if (!holding.has(deal)) {
    const lists = deal.items.map(() => []);
    above(deal).forEach((over, under) => over.forEach(index => lists[index].push(under)));
    holding.set(deal, lists);
  }
  return holding.get(deal);
}

export const blockers = (deal, state, index) => above(deal)[index].filter(other => !state.gone.has(other));

// The topmost thing at a point, forgiving a near miss on the thin ones, or null.
export function itemAt(deal, state, x, y, slack = 6) {
  const around = [[slack, 0], [-slack, 0], [0, slack], [0, -slack]];
  for (const offsets of [[[0, 0]], around]) {
    for (let index = deal.items.length - 1; index >= 0; index--) {
      if (!state.gone.has(index) && offsets.some(([dx, dy]) => covers(deal.items[index], x + dx, y + dy))) return index;
    }
  }
  return null;
}

export const isFree = (deal, state, index) => !state.gone.has(index) && blockers(deal, state, index).length === 0;

const free = (deal, state) => deal.items.map((_, index) => index).filter(index => isFree(deal, state, index));

// The open basket that would take this type right now, or -1.
export const basketFor = (state, type) => state.baskets.findIndex(basket => basket?.type === type && basket.count < basketSize);

// Retires full baskets, opens the next ones and empties the backpack into them.
function settle(deal, state, events) {
  let changed = true;
  while (changed) {
    changed = false;
    for (let slot = 0; slot < openBaskets; slot++) {
      if (state.baskets[slot]?.count === basketSize) {
        events.push({ kind: 'full', slot, type: state.baskets[slot].type });
        state.baskets[slot] = null;
      }
      if (!state.baskets[slot]) {
        // Two open baskets are never of the same type.
        const next = state.queue.findIndex(type => !state.baskets.some(basket => basket?.type === type));
        if (next < 0) continue;
        state.baskets[slot] = { type: state.queue.splice(next, 1)[0], count: 0 };
        changed = true;
      }
      const basket = state.baskets[slot];
      const held = state.backpack.findIndex(index => deal.items[index].type === basket.type);
      if (held >= 0 && basket.count < basketSize) {
        events.push({ kind: 'move', slot, item: state.backpack.splice(held, 1)[0], from: held });
        basket.count++;
        changed = true;
      }
    }
  }
}

export function start(deal) {
  const state = { queue: [...deal.queue], baskets: Array(openBaskets).fill(null), backpack: [], gone: new Set(), taken: [] };
  settle(deal, state, []);
  return state;
}

// Puts an item in its basket, or in the backpack. Returns what happened, or why it cannot.
export function take(deal, state, index) {
  if (!deal.items[index] || state.gone.has(index)) return { refused: 'gone' };
  if (blockers(deal, state, index).length) return { refused: 'blocked' };
  const slot = basketFor(state, deal.items[index].type);
  if (slot < 0 && state.backpack.length >= backpackSize) return { refused: 'full' };
  state.gone.add(index);
  state.taken.push(index);
  if (slot < 0) state.backpack.push(index);
  else state.baskets[slot].count++;
  const events = [{ kind: slot < 0 ? 'carry' : 'drop', slot, item: index }];
  settle(deal, state, events);
  return { events };
}

export const remaining = (deal, state) => deal.items.length - state.gone.size;
export const isOrganized = (deal, state) => remaining(deal, state) === 0 && state.backpack.length === 0;

// Lost once the backpack is full and nothing within reach fits an open basket.
export function isLost(deal, state) {
  return state.backpack.length >= backpackSize
    && !free(deal, state).some(index => basketFor(state, deal.items[index].type) >= 0);
}

const copy = state => ({
  queue: [...state.queue],
  baskets: state.baskets.map(basket => basket && { ...basket }),
  backpack: [...state.backpack],
  gone: new Set(state.gone),
  taken: [...state.taken],
});

// Plays on, baskets first and then digging for what they need. Returns 2 for a cleared room, or how far it got.
function playOut(deal, state, next) {
  while (state.gone.size < deal.items.length) {
    const reachable = free(deal, state);
    const fits = reachable.filter(index => basketFor(state, deal.items[index].type) >= 0);
    if (!fits.length && state.backpack.length >= backpackSize) return state.gone.size / deal.items.length;
    const index = fits.length ? pick(fits, next) : dig(deal, state, reachable, next);
    take(deal, state, index);
  }
  return 2;
}

// Tries out each pick many times over and suggests the one that most often goes well.
export function hint(deal, state, tries = 200) {
  const room = state.backpack.length < backpackSize;
  const choices = free(deal, state).filter(index => room || basketFor(state, deal.items[index].type) >= 0);
  if (choices.length < 2) return choices[0] ?? null;
  const next = random(state.gone.size + 1);
  const rounds = Math.max(3, Math.ceil(tries / choices.length));
  let best = null;
  let bestScore = -1;
  for (const index of choices) {
    const after = copy(state);
    take(deal, after, index);
    let score = 0;
    for (let round = 0; round < rounds; round++) score += playOut(deal, copy(after), next);
    // Between equals, filling a basket is the safer pick.
    if (basketFor(state, deal.items[index].type) >= 0) score += 0.5;
    if (score > bestScore) [best, bestScore] = [index, score];
  }
  return best;
}

// What to carry when nothing fits: something that digs towards an open basket, or that
// goes with what is already held.
function dig(deal, state, choices, next) {
  const under = beneath(deal);
  let best;
  let bestWorth = -1;
  for (const index of choices) {
    let worth = next() * 3;
    for (const held of state.backpack) if (deal.items[held].type === deal.items[index].type) worth += 2;
    for (const below of under[index]) {
      if (!state.gone.has(below) && basketFor(state, deal.items[below].type) >= 0 && blockers(deal, state, below).length === 1) worth += 8;
    }
    if (worth > bestWorth) [best, bestWorth] = [index, worth];
  }
  return best;
}

// Finds an order of baskets and picks that clears a pile. The order is chosen while
// playing: whenever a basket leaves, the next is of a type that can use it. Returns null
// if this try got stuck.
function solve(deal, supply, next) {
  const state = { queue: [], baskets: Array(openBaskets).fill(null), backpack: [], gone: new Set(), taken: [] };
  const left = new Map(supply);
  const queue = [];
  const solution = [];
  const count = (indices, type) => indices.filter(index => deal.items[index].type === type).length;
  for (;;) {
    for (let slot; (slot = state.baskets.indexOf(null)) >= 0;) {
      const open = state.baskets.map(basket => basket?.type);
      const eligible = [...left.keys()].filter(type => left.get(type) && !open.includes(type));
      if (!eligible.length) break;
      const reachable = free(deal, state);
      // Usually what the player carries or can see, but not always.
      const weights = eligible.map(type => (1 + 3 * count(state.backpack, type) + count(reachable, type)) ** 4);
      let mark = next() * weights.reduce((sum, weight) => sum + weight, 0);
      const type = eligible[Math.max(0, weights.findIndex(weight => (mark -= weight) < 0))];
      left.set(type, left.get(type) - 1);
      queue.push(type);
      state.queue.push(type);
      settle(deal, state, []);
    }
    if (state.gone.size === deal.items.length) return { queue, solution };
    const reachable = free(deal, state);
    const fits = reachable.filter(index => basketFor(state, deal.items[index].type) >= 0);
    if (!fits.length && state.backpack.length >= backpackSize) return null;
    // Now and then something is carried although there was a basket for something else.
    const carry = state.backpack.length < backpackSize - 2 && next() < 0.1;
    const index = fits.length && !carry ? pick(fits, next) : dig(deal, state, reachable, next);
    take(deal, state, index);
    solution.push(index);
  }
}

// Lays out a zone: picks the things, piles them up and finds baskets that can clear them.
export function createDeal(zone, seed) {
  const next = random(seed);
  const chosen = [];
  for (const { id } of shuffled(types, next)) {
    const clash = rivals.some(pair => pair.includes(id) && pair.some(other => chosen.includes(other)));
    if (!clash && chosen.length < zone.kinds) chosen.push(id);
  }
  const baskets = Array.from({ length: zone.baskets }, (_, index) => chosen[index % chosen.length]);
  const supply = chosen.map(type => [type, baskets.filter(other => other === type).length]);
  for (;;) {
    const deal = heap(zone, baskets, next);
    for (let attempt = 0; attempt < 60; attempt++) {
      const found = solve(deal, supply, next);
      if (found) return Object.assign(deal, found);
    }
  }
}

// Nudges a thing until none of it hangs over the edge of the picture.
function inside(item) {
  const cells = [...footprint(item)];
  // A key is row * 1000 + column, and a column left of the picture is negative.
  const rows = cells.map(key => Math.round(key / 1000));
  const columns = cells.map((key, at) => key - rows[at] * 1000);
  // Cells are sampled at their centres, so a thing may reach a little past them.
  const shift = (low, high, limit) => Math.ceil(Math.max(0, cell - low * cell) - Math.max(0, (high + 2) * cell - limit));
  item.x += shift(Math.min(...columns), Math.max(...columns), width);
  item.y += shift(Math.min(...rows), Math.max(...rows), height);
  return item;
}

// Piles up three things for every basket.
function heap(zone, baskets, next) {
  const things = shuffled(baskets.flatMap(type => Array.from({ length: basketSize }, () => {
    const { art, name } = pick(types.find(({ id }) => id === type).items, next);
    return { type, art, name };
  })), next);

  // Things gather in heaps; bigger areas get more of them.
  const sizes = zone.areas.map(([left, top, right, bottom]) => (right - left + 50) * (bottom - top + 50));
  const total = sizes.reduce((sum, size) => sum + size, 0);
  const heaps = zone.areas.flatMap((area, index) => {
    const [left, , right] = area;
    const count = Math.max(2, Math.round(sizes[index] / total * 10));
    return Array.from({ length: count }, (_, at) => ({
      area, x: left + (at + 0.2 + next() * 0.6) / count * (right - left), y: area[1] + next() * (area[3] - area[1]),
    }));
  });
  const within = (value, low, high) => Math.round(Math.min(high, Math.max(low, value)));
  const laid = [];
  const slivers = print => laid.filter(other => {
    let count = 0;
    for (const key of print) if (other.has(key) && ++count === clear) return false;
    return count > 0;
  }).length;
  const drop = (thing, index) => {
    const { area: [left, top, right, bottom], x, y } = pick(heaps, next);
    // Later things land nearer the middle of a heap and higher up, so it mounds.
    const rise = index / things.length;
    return inside({
      ...thing,
      x: within(x + (next() + next() - 1) * 86 * (1 - rise / 2), left, right),
      y: within(y + (next() + next() - 1) * 58 * (1 - rise / 2) - rise * 12, top, bottom),
      tilt: Math.floor(next() * 91) - 45,
    });
  };
  // Of a few places for each thing, takes the one that leaves the fewest slivers.
  const items = things.map((thing, index) => {
    let best;
    for (let attempt = 0; attempt < 8 && best?.slivers !== 0; attempt++) {
      const item = drop(thing, index);
      const print = footprint(item);
      const found = { item, print, slivers: slivers(print) };
      if (!best || found.slivers < best.slivers) best = found;
    }
    laid.push(best.print);
    return best.item;
  });

  return { items, queue: [], solution: [] };
}

export function createGame(zones, seed) {
  return { seed, current: 0, zones: zones.map(() => ({ taken: [], wiped: false })) };
}

export const snapshot = game => ({ version: 4, ...game });

export function wipe(deal, state, progress) {
  if (progress.wiped || !isOrganized(deal, state)) return false;
  progress.wiped = true;
  return true;
}

export function advance(game) {
  if (!game.zones[game.current].wiped || game.current === game.zones.length - 1) return false;
  game.current++;
  return true;
}

// Replays the saved picks of one zone. Returns null if any of them is impossible.
export function replay(deal, taken) {
  const state = start(deal);
  return taken.every(index => !take(deal, state, index).refused) ? state : null;
}

// Checks a saved game. Returns it ready to play, or null if anything is off.
export function restore(zones, saved) {
  if (saved?.version !== 4 || !Number.isInteger(saved.seed) || !Array.isArray(saved.zones) ||
      saved.zones.length !== zones.length || !Number.isInteger(saved.current) || !zones[saved.current]) return null;
  const game = createGame(zones, saved.seed);
  game.current = saved.current;
  for (const [index, zone] of zones.entries()) {
    const { taken, wiped } = saved.zones[index] ?? {};
    if (!Array.isArray(taken) || typeof wiped !== 'boolean') return null;
    if (index > saved.current) {
      if (taken.length || wiped) return null;
      continue;
    }
    game.zones[index] = { taken: [...taken], wiped };
    // Dealing takes a moment, so an untouched zone is not dealt just to be checked.
    if (!taken.length && !wiped && index === saved.current) continue;
    const deal = createDeal(zone, zoneSeed(game, index));
    const state = replay(deal, taken);
    if (!state || (wiped && !isOrganized(deal, state)) || (index < saved.current && !wiped)) return null;
  }
  return game;
}

// Evenly spaced points inside a patch of dust, to measure how much of it has been wiped.
export function dustPoints(polygon, step = 6) {
  const xs = polygon.map(([x]) => x);
  const ys = polygon.map(([, y]) => y);
  const inside = (x, y) => polygon.reduce((odd, [ax, ay], index) => {
    const [bx, by] = polygon[(index + 1) % polygon.length];
    return (ay > y) !== (by > y) && x < ax + (bx - ax) * (y - ay) / (by - ay) ? !odd : odd;
  }, false);
  const points = [];
  for (let y = Math.min(...ys) + step / 2; y < Math.max(...ys); y += step) {
    for (let x = Math.min(...xs) + step / 2; x < Math.max(...xs); x += step) {
      if (inside(x, y)) points.push([x, y]);
    }
  }
  return points;
}

// Marks the points a swipe touched and returns the share of the patch now clean.
export function brush(covered, points, x, y, radius) {
  points.forEach(([px, py], index) => {
    if (Math.hypot(px - x, py - y) <= radius) covered.add(index);
  });
  return covered.size / points.length;
}
