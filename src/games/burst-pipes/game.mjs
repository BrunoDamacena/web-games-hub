import { loadGame, saveGame } from '../../storage.mjs';
import { tileArt } from './art.mjs';
import {
  createGame, footprint, key, levels, neighbor, openEnds, placementAt, play, position, status, swapHand,
} from './rules.mjs';

const elements = Object.fromEntries(
  ['level', 'leaks', 'deck', 'board', 'end', 'end-title', 'end-text', 'next', 'status', 'hand', 'turn', 'swap', 'new-game']
    .map(id => [id, document.getElementById(id)]),
);
const problems = {
  occupied: 'Já existe cano ali.',
  mismatch: 'Os canos não combinam com a vizinha.',
  detached: 'A peça precisa continuar um cano.',
  stranded: 'Isso criaria um vazamento impossível de alcançar.',
};
const arrows = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 };
// Empty squares kept around the pipes, so there is always room to scroll and build.
const margin = 8;
const view = elements.board.parentElement;

let game;
let selected = 0;
let turns = 0;
// The square being previewed, and whether it was chosen by a tap, which the next tap confirms.
let aim = null;
let tapped = false;

const cells = new Map();
let bounds;
let cursor = key(0, 0);

const say = message => { elements.status.textContent = message; };
const save = () => saveGame('burst-pipes', game);

function fits(cell) {
  const code = game.hand[selected];
  return code !== undefined && !placementAt(game.board, code, turns, cell).problem;
}

// Grows the grid to cover the pipes, keeping what is on screen where it was.
function fitBoard() {
  const placed = Object.keys(game.board).map(position);
  const rowList = placed.map(([row]) => row);
  const columnList = placed.map(([, column]) => column);
  const next = {
    top: Math.min(...rowList) - margin,
    bottom: Math.max(...rowList) + margin,
    left: Math.min(...columnList) - margin,
    right: Math.max(...columnList) + margin,
  };
  if (bounds && Object.keys(next).every(side => next[side] === bounds[side])) return;
  const previous = bounds;
  bounds = next;

  const wanted = [];
  for (let row = next.top; row <= next.bottom; row++) {
    for (let column = next.left; column <= next.right; column++) {
      const id = key(row, column);
      if (!cells.has(id)) {
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'pipe-cell';
        cell.dataset.cell = id;
        cell.tabIndex = -1;
        cells.set(id, cell);
      }
      wanted.push(cells.get(id));
    }
  }
  for (const [id, cell] of cells) if (!wanted.includes(cell)) cells.delete(id);
  const { scrollLeft, scrollTop } = view;
  elements.board.style.setProperty('--columns', next.right - next.left + 1);
  elements.board.replaceChildren(...wanted);
  if (!cells.has(cursor)) cursor = key(0, 0);
  cells.get(cursor).tabIndex = 0;

  if (previous) {
    const size = cells.get(cursor).offsetWidth;
    view.scrollLeft = scrollLeft + (previous.left - next.left) * size;
    view.scrollTop = scrollTop + (previous.top - next.top) * size;
  }
}

function centre() {
  const placed = [...cells.values()].filter(cell => game.board[cell.dataset.cell]);
  const middle = side => (Math.min(...placed.map(cell => cell[side])) + Math.max(...placed.map(cell => cell[side]))) / 2;
  const size = placed[0].offsetWidth;
  view.scrollLeft = middle('offsetLeft') + size / 2 - view.clientWidth / 2;
  view.scrollTop = middle('offsetTop') + size / 2 - view.clientHeight / 2;
}

function renderBoard() {
  const code = game.hand[selected];
  const state = status(game);
  const ends = openEnds(game.board);
  const preview = state === 'playing' && aim !== null && code !== undefined
    ? placementAt(game.board, code, turns, aim) : null;

  fitBoard();
  cells.forEach((cell, index) => {
    const tile = game.board[index];
    const ghost = preview?.squares.find(square => square.cell === index);
    const leaks = ends.filter(end => end.cell === index).map(end => end.side);
    cell.innerHTML = tile ? tileArt(tile, leaks) : ghost ? tileArt(ghost) : '';
    cell.classList.toggle('laid', Boolean(tile));
    cell.classList.toggle('ghost', Boolean(ghost) && !tile);
    cell.classList.toggle('bad', Boolean(ghost && preview.problem));
    const open = state === 'playing' && !tile && fits(index);
    cell.classList.toggle('open', open);
    const [row, column] = position(index);
    cell.setAttribute('aria-label', `Linha ${row - bounds.top + 1}, coluna ${column - bounds.left + 1}, ` +
      (tile ? leaks.length ? 'cano vazando' : 'cano' : open ? 'a peça cabe aqui' : 'vazia'));
  });
}

function renderHand() {
  const playing = status(game) === 'playing';
  elements.hand.replaceChildren(...game.hand.map((code, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'pipe-card';
    button.disabled = !playing;
    button.setAttribute('aria-pressed', String(index === selected));
    button.setAttribute('aria-label', `Peça ${index + 1}`);
    const [first, second] = footprint(code, index === selected ? turns : 0, key(0, 0));
    const card = document.createElement('span');
    card.className = 'pipe-card-squares';
    // Lay the two squares out the way the turned card will land on the board.
    const [row, column] = position(second.cell);
    const vertical = row !== 0;
    card.classList.toggle('vertical', vertical);
    for (const square of row + column < 0 ? [second, first] : [first, second]) {
      const box = document.createElement('span');
      box.innerHTML = tileArt(square);
      card.append(box);
    }
    button.append(card);
    button.addEventListener('click', () => choose(index));
    return button;
  }));
}

function render() {
  const state = status(game);
  const leaks = openEnds(game.board).length;
  elements.leaks.textContent = leaks;
  elements.deck.textContent = game.deck.length;
  elements.turn.disabled = state !== 'playing';
  elements.swap.disabled = state !== 'playing' || game.deck.length === 0;
  elements.board.inert = state !== 'playing';
  elements.end.hidden = state === 'playing';
  if (state === 'won') {
    elements['end-title'].textContent = 'Casa seca!';
    elements['end-text'].textContent = `Sobraram ${game.deck.length + game.hand.length} peças.`;
  } else if (state === 'lost') {
    elements['end-title'].textContent = 'Alagou tudo!';
    elements['end-text'].textContent = `Nenhuma peça cabe mais. ${leaks === 1 ? 'Faltou 1 vazamento' : `Faltaram ${leaks} vazamentos`}.`;
  }
  renderBoard();
  renderHand();
  save();
}

function prompt() {
  const playable = [...cells.keys()].some(index => !game.board[index] && fits(index));
  say(playable ? 'Toque em uma casa marcada para encaixar a peça.'
    : 'Essa peça não cabe assim. Gire, escolha outra ou troque as peças.');
}

function choose(index) {
  if (index >= game.hand.length) return;
  if (index === selected) {
    rotate();
  } else {
    selected = index;
    turns = 0;
    render();
    prompt();
  }
  elements.hand.children[selected]?.focus({ preventScroll: true });
}

function rotate() {
  if (status(game) !== 'playing') return;
  turns = (turns + 1) % 4;
  render();
  prompt();
}

function place(index) {
  const previous = game.hand[selected];
  if (!play(game, selected, turns, index)) {
    aim = index;
    renderBoard();
    if (previous !== undefined) say(problems[placementAt(game.board, previous, turns, index).problem]);
    return;
  }
  aim = null;
  tapped = false;
  turns = 0;
  selected = Math.min(selected, game.hand.length - 1);
  render();
  const state = status(game);
  if (state === 'playing') prompt();
  else {
    say(state === 'won' ? 'Todos os vazamentos foram fechados.' : 'A água venceu desta vez.');
    elements.next.focus();
  }
}

function newGame() {
  game = createGame(elements.level.value);
  selected = 0;
  turns = 0;
  aim = null;
  tapped = false;
  render();
  centre();
  prompt();
}

function resume() {
  const saved = loadGame('burst-pipes');
  if (!Object.hasOwn(levels, saved?.level) || !saved.board || typeof saved.board !== 'object' || Array.isArray(saved.board) ||
      !Array.isArray(saved.hand) || !Array.isArray(saved.deck)) return false;
  game = saved;
  elements.level.value = saved.level;
  render();
  centre();
  if (status(game) === 'playing') prompt();
  return true;
}

let pointer = 'mouse';
// A finger scrolls the view by itself; a mouse drags it.
let drag = null;
elements.board.addEventListener('pointerdown', event => {
  pointer = event.pointerType;
  drag = pointer === 'mouse' && event.button === 0
    ? { x: event.clientX, y: event.clientY, left: view.scrollLeft, top: view.scrollTop, moved: false, down: true } : null;
});
document.addEventListener('pointermove', event => {
  if (!drag?.down) return;
  const x = event.clientX - drag.x;
  const y = event.clientY - drag.y;
  drag.moved ||= Math.hypot(x, y) > 6;
  if (!drag.moved) return;
  view.scrollLeft = drag.left - x;
  view.scrollTop = drag.top - y;
});
for (const type of ['pointerup', 'pointercancel']) {
  document.addEventListener(type, () => { if (drag) drag.down = false; });
}
elements.board.addEventListener('pointerover', event => {
  const cell = event.target.closest('.pipe-cell');
  // Redrawing replaces the drawing under the mouse, which reports it as entering the same square again.
  if (!cell || (drag?.down && drag.moved) || event.pointerType !== 'mouse' || cell.dataset.cell === aim) return;
  aim = cell.dataset.cell;
  renderBoard();
});
elements.board.addEventListener('pointerleave', event => {
  if (event.pointerType !== 'mouse') return;
  aim = null;
  renderBoard();
});
elements.board.addEventListener('click', event => {
  const cell = event.target.closest('.pipe-cell');
  // The click that ends a mouse drag only moved the view.
  if (!cell || (drag?.moved && event.detail > 0)) return;
  const index = cell.dataset.cell;
  moveCursor(index);
  // A finger cannot hover, so the first tap previews and the second one places.
  const preview = event.detail > 0 && pointer === 'touch' && !(tapped && aim === index);
  if (preview) {
    aim = index;
    tapped = true;
    renderBoard();
    const code = game.hand[selected];
    const problem = code === undefined ? null : placementAt(game.board, code, turns, index).problem;
    say(problem ? problems[problem] : 'Toque de novo para encaixar.');
    return;
  }
  place(index);
});

function moveCursor(index) {
  cells.get(cursor).tabIndex = -1;
  cursor = index;
  cells.get(cursor).tabIndex = 0;
}

elements.board.addEventListener('keydown', event => {
  if (!Object.hasOwn(arrows, event.key) || event.altKey || event.ctrlKey || event.metaKey) return;
  event.preventDefault();
  const next = neighbor(cursor, arrows[event.key]);
  if (!cells.has(next)) return;
  moveCursor(next);
  aim = next;
  renderBoard();
  cells.get(next).focus();
});
document.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest('select')) return;
  if (event.key.toLowerCase() === 'r') rotate();
  else if (['1', '2', '3'].includes(event.key) && status(game) === 'playing' && Number(event.key) - 1 !== selected) {
    choose(Number(event.key) - 1);
  }
});

elements.turn.addEventListener('click', rotate);
elements.swap.addEventListener('click', () => {
  if (!swapHand(game)) return;
  selected = 0;
  turns = 0;
  aim = null;
  render();
  prompt();
});
elements['new-game'].addEventListener('click', newGame);
elements.level.addEventListener('change', newGame);
elements.next.addEventListener('click', newGame);

if (!resume()) newGame();
