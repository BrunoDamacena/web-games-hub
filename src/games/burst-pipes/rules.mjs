// Sides are numbered clockwise, so turning a card is adding to its sides.
export const north = 0;
export const east = 1;
export const south = 2;
export const west = 3;
const steps = [[-1, 0], [0, 1], [1, 0], [0, -1]];

// A card is two squares side by side, written as "left/right". The letters are the sides
// each square sends a pipe out of. "|" instead of "/" means the two squares are not linked.
const cards = new Map();
export function card(code) {
  if (!cards.has(code)) {
    const joined = code.includes('/');
    const halves = code.split(joined ? '/' : '|').map(half => [...half].map(letter => 'NESW'.indexOf(letter)));
    cards.set(code, { halves, joined });
  }
  return cards.get(code);
}

export const deckCodes = [
  // Caps, the cards that seal leaks
  'W/', 'W/', 'N/', 'S/', 'W|E',
  // Two pipe ends
  'W/E', 'W/E', 'W/E', 'N/E', 'N/E', 'S/E', 'S/E', 'W/N', 'W/S', 'N/N', 'S/S', 'N/S',
  // Three and four, which open new leaks as often as they close them
  'WN/E', 'WS/E', 'W/NE', 'W/SE', 'NS/E', 'W/NS', 'N/NS', 'S/NS',
  'WN/NE', 'WS/SE', 'WN/SE', 'WS/NE', 'NS/NE', 'WN/NS',
];

// The broken main in the middle of the house. More exits make a harder game.
export const levels = {
  easy: 'N/NS',
  normal: 'NWS/NS',
  hard: 'NWS/NES',
};

// The house has no walls: the board only stores the squares that hold pipe.
export const key = (row, column) => `${row},${column}`;
export const position = cell => cell.split(',').map(Number);

// Remembered, because the solver asks about the same squares over and over.
const neighbors = new Map();
export function neighbor(cell, side) {
  if (!neighbors.has(cell)) {
    const [row, column] = position(cell);
    neighbors.set(cell, steps.map(([down, right]) => key(row + down, column + right)));
  }
  return neighbors.get(cell)[side];
}

export const opposite = side => (side + 2) % 4;

// The two squares a card covers when its left half sits on `cell` after `turns` quarter turns.
export function footprint(code, turns, cell) {
  const { halves, joined } = card(code);
  const toOther = (east + turns) % 4;
  return halves.map((sides, half) => {
    const pipes = sides.map(side => (side + turns) % 4);
    const link = half === 0 ? toOther : opposite(toOther);
    return {
      cell: half === 0 ? cell : neighbor(cell, toOther),
      pipes,
      link: joined ? link : null,
    };
  });
}

const hasPipe = (tile, side) => tile.pipes.includes(side);

// Every pipe end that still points at an empty square.
export function openEnds(board) {
  const ends = [];
  for (const [cell, tile] of Object.entries(board)) {
    for (const side of tile.pipes) {
      const target = neighbor(cell, side);
      if (!board[target]) ends.push({ cell, side, target });
    }
  }
  return ends;
}

// Returns null when the card may go there, or the reason it may not.
export function findProblem(board, squares) {
  if (squares.some(square => board[square.cell])) return 'occupied';
  const covered = squares.map(square => square.cell);
  let connected = false;

  for (const square of squares) {
    for (let side = 0; side < 4; side++) {
      const next = board[neighbor(square.cell, side)];
      if (!next) continue;
      const incoming = hasPipe(next, opposite(side));
      if (incoming !== hasPipe(square, side)) return 'mismatch';
      connected ||= incoming;
    }
  }
  if (!connected) return 'detached';

  // A card needs two empty squares, so a leak into a lone hole could never be sealed.
  // Only the holes beside this card can be new.
  const tileAt = cell => squares.find(square => square.cell === cell) ?? board[cell];
  const stranded = covered.some(cell => [0, 1, 2, 3].some(side => {
    const hole = neighbor(cell, side);
    if (tileAt(hole)) return false;
    const around = [0, 1, 2, 3].map(way => tileAt(neighbor(hole, way)));
    return around.every(Boolean) && around.some((tile, way) => hasPipe(tile, opposite(way)));
  }));
  return stranded ? 'stranded' : null;
}

function place(board, squares) {
  const after = { ...board };
  for (const { cell, pipes, link } of squares) after[cell] = { pipes, link };
  return after;
}

// Tries the left half on the chosen square first, then the right half.
export function placementAt(board, code, turns, cell) {
  const first = footprint(code, turns, cell);
  const problem = findProblem(board, first);
  if (!problem) return { squares: first, problem };

  const second = footprint(code, turns, neighbor(cell, opposite((east + turns) % 4)));
  return findProblem(board, second) ? { squares: first, problem } : { squares: second, problem: null };
}

export function canPlay(board, code) {
  // A card must continue a pipe, so only squares around the open ends need checking.
  return openEnds(board).some(({ target }) =>
    [0, 1, 2, 3].some(turns => !placementAt(board, code, turns, target).problem));
}

export function status(game) {
  if (openEnds(game.board).length === 0) return 'won';
  return [...game.hand, ...game.deck].some(code => canPlay(game.board, code)) ? 'playing' : 'lost';
}

function shuffle(cards, random) {
  const deck = [...cards];
  for (let index = deck.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [deck[index], deck[other]] = [deck[other], deck[index]];
  }
  return deck;
}

// Plays a card from the hand. Returns false, changing nothing, when it does not fit.
export function play(game, handIndex, turns, cell) {
  const code = game.hand[handIndex];
  if (code === undefined) return false;
  const { squares, problem } = placementAt(game.board, code, turns, cell);
  if (problem) return false;
  game.board = place(game.board, squares);
  if (game.deck.length) game.hand[handIndex] = game.deck.shift();
  else game.hand.splice(handIndex, 1);
  return true;
}

// Sends the whole hand to the bottom of the deck and draws again.
export function swapHand(game) {
  if (game.deck.length === 0) return false;
  game.deck.push(...game.hand);
  game.hand = game.deck.splice(0, 3);
  return true;
}

// How many leaks a card that fits would add, or take away if negative.
function newLeaks(board, squares) {
  let change = 0;
  for (const { cell, pipes } of squares) {
    for (const side of pipes) {
      const next = neighbor(cell, side);
      if (board[next]) change--;
      else if (!squares.some(square => square.cell === next)) change++;
    }
  }
  return change;
}

// The move that leaves the fewest leaks, with a little chance mixed in so that retries differ.
function bestMove(game, random) {
  let best = null;
  const ends = openEnds(game.board);
  const targets = [...new Set(ends.map(end => end.target))];
  game.hand.forEach((code, index) => {
    for (let turns = 0; turns < 4; turns++) {
      for (const cell of targets) {
        const { squares, problem } = placementAt(game.board, code, turns, cell);
        if (problem) continue;
        const score = ends.length + newLeaks(game.board, squares) + random() * 1.5;
        if (!best || score < best.score) best = { score, index, turns, cell };
      }
    }
  });
  return best;
}

// Plays the deal out in the order it was shuffled, using only moves a player has.
// Returns the winning moves, or null when this attempt did not find any.
export function solve(start, random = Math.random) {
  const game = { ...start, hand: [...start.hand], deck: [...start.deck] };
  const moves = [];
  let swaps = 0;
  for (let leaks = openEnds(game.board).length; leaks; leaks = openEnds(game.board).length) {
    const best = bestMove(game, random);
    // Swap away a hand that would only make things worse, but not forever.
    const poor = !best || best.score > leaks + 1.5;
    if (poor && swaps < 3 && swapHand(game)) {
      moves.push({ swap: true });
      swaps++;
    } else if (best) {
      play(game, best.index, best.turns, best.cell);
      moves.push({ index: best.index, turns: best.turns, cell: best.cell });
      swaps = 0;
    } else {
      return null;
    }
  }
  return moves;
}

// Reshuffles until the solver proves the deal can be won.
export function deal(level = 'normal', random = Math.random) {
  const board = place({}, footprint(levels[level], 0, key(0, 0)));
  for (;;) {
    const deck = shuffle(deckCodes, random);
    const game = { level, board, hand: deck.splice(0, 3), deck };
    const solution = solve(game, random);
    if (solution) return { game, solution };
  }
}

export const createGame = (level, random) => deal(level, random).game;
