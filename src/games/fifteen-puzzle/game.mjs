import { loadGame, saveGame } from '../../storage.mjs';
import { createGame, generatePuzzle, isSolved, size, slide, undoMove } from './rules.mjs';

const prompt = 'Toque em uma peça na mesma linha ou coluna do espaço vazio.';
// Each arrow points where the tile travels, so its source is on the opposite side of the gap.
const arrows = {
  ArrowUp: [1, 0],
  ArrowDown: [-1, 0],
  ArrowLeft: [0, 1],
  ArrowRight: [0, -1],
};
const elements = Object.fromEntries(
  ['moves', 'move-label', 'board', 'status', 'win', 'result', 'next', 'undo', 'restart', 'new-game']
    .map(id => [id, document.getElementById(id)]),
);

let layout;
let game;
let finished = false;

// Tile buttons stay in the DOM so that moves animate and keyboard focus is kept.
const buttons = Array.from({ length: size * size - 1 }, (_, index) => {
  const button = document.createElement('button');
  button.className = 'slide-tile';
  button.type = 'button';
  button.textContent = index + 1;
  button.addEventListener('click', () => choose(index + 1, button));
  return button;
});
elements.board.append(...buttons);

function say(message) {
  elements.status.textContent = message;
}

function resume() {
  const saved = loadGame('fifteen-puzzle');
  const valid = tiles => Array.isArray(tiles) && tiles.length === size * size &&
    [...tiles].sort((a, b) => a - b).every((tile, index) => tile === index);
  if (!valid(saved?.layout) || !valid(saved.tiles) || !Array.isArray(saved.history)) return false;
  layout = saved.layout;
  game = { tiles: saved.tiles, history: saved.history };
  finished = isSolved(game);
  render();
  if (finished) {
    elements.result.textContent = 'Parabéns!';
    const moves = game.history.length;
    say(`Você ordenou as peças em ${moves} ${moves === 1 ? 'jogada' : 'jogadas'}.`);
  } else {
    say(prompt);
  }
  return true;
}

function render() {
  const { tiles, history } = game;
  elements.moves.textContent = history.length;
  elements['move-label'].textContent = history.length === 1 ? 'JOGADA' : 'JOGADAS';
  elements.undo.disabled = finished || history.length === 0;
  elements.restart.disabled = finished;
  elements.win.hidden = !finished;
  elements.board.inert = finished;

  tiles.forEach((tile, index) => {
    if (!tile) return;
    const row = Math.floor(index / size);
    const column = index % size;
    const button = buttons[tile - 1];
    button.style.setProperty('--row', row);
    button.style.setProperty('--column', column);
    button.classList.toggle('placed', tile === index + 1);
    button.setAttribute('aria-label', `Peça ${tile}, linha ${row + 1}, coluna ${column + 1}`);
  });
  saveGame('fifteen-puzzle', { layout, tiles, history });
}

function start() {
  game = createGame(layout);
  finished = false;
  render();
  say(prompt);
}

function move(index) {
  if (!slide(game, index)) return false;
  if (isSolved(game)) {
    finished = true;
    const moves = game.history.length;
    elements.result.textContent = 'Parabéns!';
    render();
    say(`Você ordenou as peças em ${moves} ${moves === 1 ? 'jogada' : 'jogadas'}.`);
    elements.next.focus();
    return true;
  }
  render();
  say(prompt);
  return true;
}

function choose(tile, button) {
  if (finished || move(game.tiles.indexOf(tile))) return;
  button.classList.remove('invalid');
  void button.offsetWidth;
  button.classList.add('invalid');
  say('Essa peça não pode se mover. ' + prompt);
}

function newPuzzle() {
  layout = generatePuzzle();
  start();
}

document.addEventListener('keydown', event => {
  if (finished || !Object.hasOwn(arrows, event.key) || event.altKey || event.ctrlKey || event.metaKey) return;
  event.preventDefault();
  const gap = game.tiles.indexOf(0);
  const [rowStep, columnStep] = arrows[event.key];
  const row = Math.floor(gap / size) + rowStep;
  const column = gap % size + columnStep;
  if (row >= 0 && row < size && column >= 0 && column < size) move(row * size + column);
});
elements.undo.addEventListener('click', () => {
  if (finished || !undoMove(game)) return;
  render();
  say('Jogada desfeita. ' + prompt);
});
elements.restart.addEventListener('click', () => {
  if (!finished) start();
});
elements['new-game'].addEventListener('click', newPuzzle);
elements.next.addEventListener('click', () => {
  newPuzzle();
  buttons[0].focus();
});
if (!resume()) newPuzzle();
