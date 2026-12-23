export const sizes = [6, 7, 8, 9];
export const empty = 0;
export const cross = 1;
export const queen = 2;

function shuffle(items, random) {
  for (let index = items.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [items[index], items[other]] = [items[other], items[index]];
  }
  return items;
}

function neighbors(index, size) {
  const column = index % size;
  return [
    index - size,
    index + size,
    column > 0 ? index - 1 : -1,
    column < size - 1 ? index + 1 : -1,
  ].filter(next => next >= 0 && next < size * size);
}

// Each solution lists the queen's column in every row.
export function solve(regions, size, limit = 2) {
  const solutions = [];
  const columns = [];

  function place(row, usedColumns, usedRegions) {
    if (row === size) {
      solutions.push([...columns]);
      return;
    }
    for (let column = 0; column < size && solutions.length < limit; column++) {
      const region = regions[row * size + column];
      if (usedColumns & 1 << column || usedRegions & 1 << region) continue;
      if (row > 0 && Math.abs(columns[row - 1] - column) < 2) continue;
      columns[row] = column;
      place(row + 1, usedColumns | 1 << column, usedRegions | 1 << region);
    }
  }

  place(0, 0, 0);
  return solutions;
}

function randomQueens(size, random) {
  const columns = [];
  function place(row) {
    if (row === size) return true;
    for (const column of shuffle([...Array(size).keys()], random)) {
      if (columns.slice(0, row).includes(column)) continue;
      if (row > 0 && Math.abs(columns[row - 1] - column) < 2) continue;
      columns[row] = column;
      if (place(row + 1)) return true;
    }
    return false;
  }
  place(0);
  return columns;
}

function growRegions(size, queens, random) {
  const regions = Array(size * size).fill(-1);
  queens.forEach((column, row) => { regions[row * size + column] = row; });
  for (let remaining = size * size - size; remaining > 0; remaining--) {
    const options = [];
    regions.forEach((region, index) => {
      if (region < 0) return;
      for (const next of neighbors(index, size)) {
        if (regions[next] < 0) options.push([next, region]);
      }
    });
    const [index, region] = options[Math.floor(random() * options.length)];
    regions[index] = region;
  }
  return regions;
}

export function isConnected(regions, size, region) {
  const cells = regions.flatMap((value, index) => value === region ? [index] : []);
  const seen = new Set(cells.slice(0, 1));
  for (const index of seen) {
    for (const next of neighbors(index, size)) {
      if (regions[next] === region) seen.add(next);
    }
  }
  return seen.size === cells.length;
}

// Moves one queen cell of an unwanted solution into a neighboring region, which
// rules that solution out while the intended one stays valid.
function breakSolution(regions, size, other, queens, random) {
  const cells = other.flatMap((column, row) => column === queens[row] ? [] : [row * size + column]);
  for (const index of shuffle(cells, random)) {
    const from = regions[index];
    const targets = neighbors(index, size).map(next => regions[next]).filter(region => region !== from);
    for (const region of shuffle(targets, random)) {
      regions[index] = region;
      if (isConnected(regions, size, from)) return true;
      regions[index] = from;
    }
  }
  return false;
}

export function generatePuzzle(size, random = Math.random) {
  for (;;) {
    const queens = randomQueens(size, random);
    const regions = growRegions(size, queens, random);
    for (let repair = 0; repair < size * size; repair++) {
      const other = solve(regions, size).find(solution => solution.some((column, row) => column !== queens[row]));
      if (!other) return { size, regions };
      if (!breakSolution(regions, size, other, queens, random)) break;
    }
  }
}

export function createGame({ size, regions }) {
  return { size, regions, marks: Array(size * size).fill(empty), history: [] };
}

// Changes made with `join` are undone together with the previous change.
export function setMark(game, index, mark, join = false) {
  if (game.marks[index] === mark) return false;
  const change = [index, game.marks[index]];
  if (join && game.history.length) game.history.at(-1).push(change);
  else game.history.push([change]);
  game.marks[index] = mark;
  return true;
}

// One tap toggles ✕ and also clears a queen. The second tap of a double tap crowns
// a queen instead, and undoes together with the first.
export function tap(game, index, double = false) {
  if (double) return setMark(game, index, queen, true);
  return setMark(game, index, game.marks[index] === empty ? cross : empty);
}

export function undoMove(game) {
  const changes = game.history.pop();
  if (!changes) return false;
  for (const [index, mark] of changes.reverse()) game.marks[index] = mark;
  return true;
}

export function findConflicts({ size, regions, marks }) {
  const queens = marks.flatMap((mark, index) => mark === queen ? [index] : []);
  const conflicts = new Set();
  for (const first of queens) {
    for (const second of queens) {
      if (first >= second) continue;
      const rows = Math.abs(Math.floor(first / size) - Math.floor(second / size));
      const columns = Math.abs(first % size - second % size);
      if (!rows || !columns || regions[first] === regions[second] || (rows === 1 && columns === 1)) {
        conflicts.add(first).add(second);
      }
    }
  }
  return conflicts;
}

export function isSolved(game) {
  return game.marks.filter(mark => mark === queen).length === game.size && !findConflicts(game).size;
}
