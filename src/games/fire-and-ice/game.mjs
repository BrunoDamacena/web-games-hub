import { loadGame, saveGame } from '../../storage.mjs';
import { createTimer } from '../../timer.mjs';
import { findHint } from './hint.mjs';
import { createGame, cycle, findConflicts, fire, generatePuzzle, ice, isSolved, setCell, sizes, undoMove } from './rules.mjs';

const prompt = 'Toque em uma casa para alternar entre fogo, gelo e vazio.';
const icons = {
  [fire]: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 4 7 7 7 12.5a7 7 0 0 1-14 0C5 11 7 9 8.500 7.500c0 2 1 3 2.500 3.500C10 8 10.500 4.500 12 2Z"/></svg>',
  [ice]: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20M3.300 7l17.400 10M3.300 17 20.700 7M9 3.500l3 2.500 3-2.500M9 20.500l3-2.500 3 2.500M3 10.500l3.500-1.500L6 5.500M21 13.500 17.500 15l.500 3.500M3 13.500 6.500 15 6 18.500M21 10.500 17.500 9l.500-3.500"/></svg>',
};
const names = { [fire]: 'fogo', [ice]: 'gelo' };
const arrows = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
};
const elements = Object.fromEntries(
  ['size', 'time', 'board', 'status', 'win', 'next', 'undo', 'restart', 'new-game', 'hint']
    .map(id => [id, document.getElementById(id)]),
);
const timer = createTimer(elements.time);
// Gives the player time to tap through fire to ice before an error shows.
const errorDelay = 1000;

let puzzle;
let game;
let buttons = [];
let finished = false;
let shownConflicts = new Set();
let errorTimeout;
let hint = null;

function say(message) {
  elements.status.textContent = message;
}

// Describes the connectors around a cell for assistive technology.
function describeLinks(index) {
  return game.links.flatMap(({ a, b, same }) => {
    if (a !== index && b !== index) return [];
    const other = a === index ? b : a;
    const side = Math.abs(other - index) === 1
      ? (other > index ? 'à direita' : 'à esquerda')
      : (other > index ? 'abaixo' : 'acima');
    return [`, ${same ? 'igual à' : 'diferente da'} casa ${side}`];
  }).join('');
}

// Errors that are gone disappear at once; new ones wait until the player pauses.
function scheduleErrors(changed) {
  clearTimeout(errorTimeout);
  const conflicts = findConflicts(game);
  shownConflicts = new Set([...shownConflicts].filter(index => index !== changed && conflicts.has(index)));
  if (conflicts.size) {
    errorTimeout = setTimeout(() => {
      shownConflicts = conflicts;
      render();
      say('Alguma regra foi quebrada nas casas destacadas.');
    }, errorDelay);
  }
}

function save() {
  const { cells, history } = game;
  saveGame('fire-and-ice', { puzzle, cells, history, elapsed: timer.elapsed() });
}

function resume() {
  const saved = loadGame('fire-and-ice');
  const size = saved?.puzzle?.size;
  if (!sizes.includes(size) || saved.puzzle.givens?.length !== size * size || !Array.isArray(saved.puzzle.links) ||
      saved.cells?.length !== size * size || !Array.isArray(saved.history)) return false;
  elements.size.value = size;
  puzzle = saved.puzzle;
  buildBoard();
  start();
  game.cells = saved.cells;
  game.history = saved.history;
  finished = isSolved(game);
  shownConflicts = findConflicts(game);
  timer.reset(saved.elapsed);
  if (!finished && saved.elapsed) timer.start();
  render();
  if (finished) say(`Você equilibrou fogo e gelo em ${elements.time.textContent}.`);
  else if (shownConflicts.size) say('Alguma regra foi quebrada nas casas destacadas.');
  return true;
}

function render() {
  const { size, cells, givens, history } = game;
  elements.undo.disabled = finished || history.length === 0;
  elements.restart.disabled = finished;
  elements.hint.disabled = finished;
  elements.win.hidden = !finished;
  elements.board.inert = finished;

  buttons.forEach((button, index) => {
    const symbol = cells[index];
    if (button.dataset.symbol !== String(symbol)) {
      button.dataset.symbol = symbol;
      button.innerHTML = icons[symbol] ?? '';
    }
    button.classList.toggle('conflict', shownConflicts.has(index));
    button.classList.toggle('hinted', hint?.index === index);
    button.classList.toggle('hint-area', Boolean(hint?.area.includes(index)));
    button.setAttribute('aria-label', `Linha ${Math.floor(index / size) + 1}, coluna ${index % size + 1}, ` +
      `${names[symbol] ?? 'vazia'}${givens[index] ? ', fixa' : ''}${describeLinks(index)}` +
      `${shownConflicts.has(index) ? ', em conflito' : ''}`);
  });
  save();
}

function choose(index) {
  if (finished) return;
  if (!cycle(game, index)) {
    say('Essa casa é fixa.');
    return;
  }
  // Filling the hinted square starts over with a fresh hint.
  if (hint?.index === index) hint = null;
  update(index);
}

// The first press points at a square and the second one fills it.
function giveHint() {
  if (finished) return;
  if (!hint) {
    hint = findHint(game);
    if (!hint) return;
    render();
    say(`${hint.look} Toque em Dica outra vez para preenchê-la.`);
    return;
  }
  const { index, value, because } = hint;
  hint = null;
  setCell(game, index, value);
  update(index, because);
}

// Called after a square changes.
function update(index, message = prompt) {
  timer.start();
  scheduleErrors(index);
  if (isSolved(game)) {
    finished = true;
    timer.stop();
    render();
    say(`Você equilibrou fogo e gelo em ${elements.time.textContent}.`);
    elements.next.focus();
    return;
  }
  render();
  say(message);
}

function focusCell(index) {
  for (const [other, button] of buttons.entries()) button.tabIndex = other === index ? 0 : -1;
  buttons[index].focus({ preventScroll: true });
}

function buildBoard() {
  const { size, givens, links } = puzzle;
  buttons = givens.map((given, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'element-cell';
    button.classList.toggle('given', Boolean(given));
    if (given) button.setAttribute('aria-disabled', 'true');
    button.tabIndex = index === 0 ? 0 : -1;
    button.dataset.index = index;
    button.addEventListener('click', () => {
      focusCell(index);
      choose(index);
    });
    return button;
  });
  const badges = links.map(({ a, b, same }) => {
    const badge = document.createElement('span');
    badge.className = 'element-link';
    badge.setAttribute('aria-hidden', 'true');
    badge.textContent = same ? '=' : '×';
    const beside = b - a === 1;
    badge.style.left = `${(a % size + (beside ? 1 : 0.5)) * 100 / size}%`;
    badge.style.top = `${(Math.floor(a / size) + (beside ? 0.5 : 1)) * 100 / size}%`;
    return badge;
  });
  elements.board.style.setProperty('--size', size);
  elements.board.replaceChildren(...buttons, ...badges);
}

function start() {
  game = createGame(puzzle);
  finished = false;
  clearTimeout(errorTimeout);
  shownConflicts = new Set();
  hint = null;
  timer.reset();
  render();
  say(prompt);
}

function newPuzzle() {
  puzzle = generatePuzzle(Number(elements.size.value));
  buildBoard();
  start();
}

elements.board.addEventListener('keydown', event => {
  if (!Object.hasOwn(arrows, event.key) || event.altKey || event.ctrlKey || event.metaKey) return;
  event.preventDefault();
  const { size } = game;
  const index = Number(event.target.dataset.index);
  const [rowStep, columnStep] = arrows[event.key];
  const row = Math.floor(index / size) + rowStep;
  const column = index % size + columnStep;
  if (row >= 0 && row < size && column >= 0 && column < size) focusCell(row * size + column);
});
elements.undo.addEventListener('click', () => {
  if (finished || !undoMove(game)) return;
  hint = null;
  scheduleErrors();
  render();
  say('Jogada desfeita.');
});
elements.hint.addEventListener('click', giveHint);
elements.restart.addEventListener('click', () => {
  if (!finished) start();
});
elements['new-game'].addEventListener('click', newPuzzle);
elements.size.addEventListener('change', newPuzzle);
elements.next.addEventListener('click', () => {
  newPuzzle();
  buttons[0].focus();
});

for (const size of sizes) {
  elements.size.add(new Option(`${size}×${size}`, size, size === 6, size === 6));
}
window.addEventListener('pagehide', save);
if (!resume()) newPuzzle();
