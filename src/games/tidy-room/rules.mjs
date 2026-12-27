// mulberry32: the same seed always gives the same mess.
function randomFrom(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(value ^ (value >>> 15), value | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

// Where each loose item lies: the array order is its spot on the floor.
export function scatter(zone, seed) {
  const random = randomFrom(seed);
  const spots = zone.items.map(({ id }) => ({ id, tilt: Math.round(random() * 30) - 15 }));
  for (let index = spots.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [spots[index], spots[other]] = [spots[other], spots[index]];
  }
  return spots;
}

export function createRoom(zones, seed) {
  return { version: 1, seed, current: 0, zones: zones.map(() => ({ placed: {}, wiped: false })) };
}

// Each zone gets its own mess from the one saved seed.
export function zoneSeed(room, index = room.current) {
  return (room.seed + index * 7919) >>> 0;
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

// Why the item cannot go in the slot right now, or null when it can.
export function problem(zone, game, itemId, slotId) {
  const item = zone.items.find(({ id }) => id === itemId);
  const slot = zone.slots.find(({ id }) => id === slotId);
  if (!item || !slot || Object.hasOwn(game.placed, itemId)) return 'unavailable';
  if (!slot.accepts.includes(item.kind)) return 'kind';
  if (slot.rank && item.rank !== slot.rank) return 'rank';
  if (item.layer && zone.items.some(other => other.layer < item.layer && !Object.hasOwn(game.placed, other.id))) {
    return 'layer';
  }
  if (slot.pair) {
    const stored = zone.items.filter(other => game.placed[other.id] === slotId);
    if (stored.length >= 2) return 'full';
    if (stored.length === 1) return stored[0].pattern === item.pattern ? null : 'pair';
    // A second drawer for the same pattern would leave another pair homeless.
    const started = zone.items.some(other => other.pattern === item.pattern && Object.hasOwn(game.placed, other.id));
    if (started) return 'split';
  }
  return null;
}

export function canPlace(zone, game, itemId, slotId) {
  return problem(zone, game, itemId, slotId) === null;
}

export function place(zone, game, itemId, slotId) {
  if (!canPlace(zone, game, itemId, slotId)) return false;
  game.placed[itemId] = slotId;
  return true;
}

// The first move that works, trying the items in the order given.
export function hint(zone, game, itemIds) {
  for (const itemId of itemIds) {
    const slot = zone.slots.find(({ id }) => canPlace(zone, game, itemId, id));
    if (slot) return { itemId, slotId: slot.id };
  }
  return null;
}

export function remaining(zone, game) {
  return zone.items.filter(({ id }) => !Object.hasOwn(game.placed, id)).length;
}

export function isOrganized(zone, game) {
  return remaining(zone, game) === 0;
}

export function wipe(zone, game) {
  if (game.wiped || !isOrganized(zone, game)) return false;
  game.wiped = true;
  return true;
}

export function advance(room) {
  if (!room.zones[room.current].wiped || room.current === room.zones.length - 1) return false;
  room.current++;
  return true;
}

// Rebuilds a saved room by replaying its moves. Returns null if anything is off.
export function restore(zones, saved) {
  if (saved?.version !== 1 || !Number.isInteger(saved.seed) || !Array.isArray(saved.zones) ||
      saved.zones.length !== zones.length || !Number.isInteger(saved.current) || !zones[saved.current]) return null;
  const room = createRoom(zones, saved.seed);
  room.current = saved.current;
  for (const [index, zone] of zones.entries()) {
    const { placed, wiped } = saved.zones[index] ?? {};
    if (!placed || typeof placed !== 'object' || typeof wiped !== 'boolean') return null;
    const game = room.zones[index];
    const moves = Object.entries(placed);
    if (!moves.every(([itemId, slotId]) => place(zone, game, itemId, slotId))) return null;
    if (wiped && !wipe(zone, game)) return null;
    if (index < saved.current && !game.wiped) return null;
    if (index > saved.current && (moves.length || wiped)) return null;
  }
  return room;
}
