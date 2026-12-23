export const sizes = [4, 6, 8, 10];
export const empty = 0;
export const fire = 1;
export const ice = 2;

function shuffle(items, random) {
  for (let index = items.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [items[index], items[other]] = [items[other], items[index]];
  }
  return items;
}

const patternCache = new Map();

// Every way to fill one line: balanced and without three equal symbols in a row.
function linePatterns(size) {
  if (!patternCache.has(size)) {
    const patterns = [];
    for (let bits = 0; bits < 1 << size; bits++) {
      const line = Array.from({ length: size }, (_, i) => bits >> i & 1 ? ice : fire);
      if (line.filter(value => value === fire).length !== size / 2) continue;
      if (line.some((value, i) => value === line[i + 1] && value === line[i + 2])) continue;
      patterns.push(line);
    }
    patternCache.set(size, patterns);
  }
  return patternCache.get(size);
}

// Cell indexes of every row, followed by every column.
export function linesOf(size) {
  const range = [...Array(size).keys()];
  return [
    ...range.map(row => range.map(column => row * size + column)),
    ...range.map(column => range.map(row => row * size + column)),
  ];
}

// The patterns that still fit one row or column, given what is filled so far.
export function lineOptions(cells, size, links, lines, number) {
  const line = lines[number];
  const first = number < size ? 0 : size;
  // Patterns already completed by parallel lines are taken.
  const taken = lines.slice(first, first + size)
    .filter(other => other !== line && other.every(index => cells[index]))
    .map(other => other.map(index => cells[index]).join(''));
  const inside = links.flatMap(({ a, b, same }) => {
    const from = line.indexOf(a);
    const to = line.indexOf(b);
    return from < 0 || to < 0 ? [] : [[from, to, same]];
  });
  return linePatterns(size).filter(pattern =>
    line.every((index, i) => !cells[index] || cells[index] === pattern[i]) &&
    inside.every(([from, to, same]) => (pattern[from] === pattern[to]) === same) &&
    !taken.includes(pattern.join('')));
}

// Fills every cell that follows from looking at one row or column at a time.
// Returns the grid as far as it could be deduced, or null on a contradiction.
export function deduce({ size, givens, links }) {
  const cells = [...givens];
  const lines = linesOf(size);
  let changed = true;

  while (changed) {
    changed = false;
    for (const [number, line] of lines.entries()) {
      const options = lineOptions(cells, size, links, lines, number);
      if (!options.length) return null;
      line.forEach((index, i) => {
        if (!cells[index] && options.every(pattern => pattern[i] === options[0][i])) {
          cells[index] = options[0][i];
          changed = true;
        }
      });
    }
  }
  return cells;
}

function randomSolution(size, random) {
  const rows = [];
  function place() {
    if (rows.length === size) {
      const columns = rows[0].map((_, column) => rows.map(row => row[column]).join(''));
      return new Set(columns).size === size;
    }
    for (const pattern of shuffle([...linePatterns(size)], random)) {
      if (rows.includes(pattern)) continue;
      const fits = pattern.every((value, column) => {
        const above = rows.map(row => row[column]);
        if (above.filter(other => other === value).length >= size / 2) return false;
        return !(above.at(-1) === value && above.at(-2) === value);
      });
      if (!fits) continue;
      rows.push(pattern);
      if (place()) return true;
      rows.pop();
    }
    return false;
  }
  place();
  return rows.flat();
}

export function generatePuzzle(size, random = Math.random) {
  const solution = randomSolution(size, random);
  const pairs = linesOf(size).flatMap(line => line.slice(1).map((b, i) => [line[i], b]));
  const links = shuffle(pairs, random).slice(0, size * 2)
    .map(([a, b]) => ({ a, b, same: solution[a] === solution[b] }));
  const givens = [...solution];

  // Hide every symbol that the player can still work out from the rest.
  for (const index of shuffle([...givens.keys()], random)) {
    givens[index] = empty;
    if (deduce({ size, givens, links })?.every(Boolean) !== true) givens[index] = solution[index];
  }
  return { size, givens, links: links.filter(({ a, b }) => !givens[a] || !givens[b]) };
}

export function createGame(puzzle) {
  return { ...puzzle, cells: [...puzzle.givens], history: [] };
}

export function setCell(game, index, value) {
  if (game.givens[index]) return false;
  game.history.push([index, game.cells[index]]);
  game.cells[index] = value;
  return true;
}

export function cycle(game, index) {
  return setCell(game, index, (game.cells[index] + 1) % 3);
}

export function undoMove(game) {
  const move = game.history.pop();
  if (!move) return false;
  game.cells[move[0]] = move[1];
  return true;
}

export function findConflicts({ size, cells, links }) {
  const conflicts = new Set();
  const flag = indexes => indexes.forEach(index => conflicts.add(index));
  const lines = linesOf(size);

  lines.forEach((line, number) => {
    for (const symbol of [fire, ice]) {
      const matching = line.filter(index => cells[index] === symbol);
      if (matching.length > size / 2) flag(matching);
    }
    for (let i = 2; i < size; i++) {
      const run = line.slice(i - 2, i + 1);
      if (cells[run[0]] && run.every(index => cells[index] === cells[run[0]])) flag(run);
    }
    if (!line.every(index => cells[index])) return;
    const first = number < size ? 0 : size;
    for (const other of lines.slice(first, number)) {
      if (other.every((index, i) => cells[index] === cells[line[i]])) flag([...other, ...line]);
    }
  });
  for (const { a, b, same } of links) {
    if (cells[a] && cells[b] && (cells[a] === cells[b]) !== same) flag([a, b]);
  }
  return conflicts;
}

export function isSolved(game) {
  return game.cells.every(Boolean) && !findConflicts(game).size;
}
