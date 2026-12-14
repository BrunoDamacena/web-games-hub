export const size = 4;

// Tiles are listed row by row; 0 is the empty space.
const solved = [...Array.from({ length: size * size - 1 }, (_, index) => index + 1), 0];

export function isSolved({ tiles }) {
  return tiles.every((tile, index) => tile === solved[index]);
}

export function isSolvable(tiles) {
  const numbers = tiles.filter(Boolean);
  let inversions = 0;
  for (let i = 0; i < numbers.length; i++) {
    for (let j = i + 1; j < numbers.length; j++) {
      if (numbers[i] > numbers[j]) inversions++;
    }
  }
  const rowFromBottom = size - Math.floor(tiles.indexOf(0) / size);
  return (inversions + rowFromBottom) % 2 === 1;
}

export function generatePuzzle() {
  const tiles = [...solved];
  do {
    for (let i = tiles.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
    }
    // Half of all arrangements are impossible; one swap makes them solvable.
    if (!isSolvable(tiles)) {
      const [a, b] = tiles.flatMap((tile, index) => tile ? [index] : []);
      [tiles[a], tiles[b]] = [tiles[b], tiles[a]];
    }
  } while (isSolved({ tiles }));
  return tiles;
}

export function createGame(layout) {
  return { tiles: [...layout], history: [] };
}

// Moves the empty space along its row or column, shifting every tile on the way.
function shift(tiles, to) {
  let gap = tiles.indexOf(0);
  const sameRow = Math.floor(gap / size) === Math.floor(to / size);
  const step = (sameRow ? 1 : size) * Math.sign(to - gap);
  while (gap !== to) {
    tiles[gap] = tiles[gap + step];
    gap += step;
    tiles[gap] = 0;
  }
}

export function slide({ tiles, history }, index) {
  const gap = tiles.indexOf(0);
  if (!tiles[index]) return false;
  const sameRow = Math.floor(gap / size) === Math.floor(index / size);
  if (!sameRow && gap % size !== index % size) return false;
  history.push(gap);
  shift(tiles, index);
  return true;
}

export function undoMove({ tiles, history }) {
  if (!history.length) return false;
  shift(tiles, history.pop());
  return true;
}
