import { loadGame, saveGame } from '../../storage.mjs';
import { createTimer } from '../../timer.mjs';
import { findHint } from './hint.mjs';
import { createGame, cross, empty, findConflicts, generatePuzzle, isSolved, queen, setMark, sizes, tap, undoMove } from './rules.mjs';

const prompt = 'Toque em uma casa para marcar ou apagar ✕. Toque duas vezes para coroar uma rainha.';
const doubleTapTime = 400;
const crown = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7l4.5 4L12 4l4.5 7L21 7l-2 11H5Z"/><path d="M5 21h14"/></svg>';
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

let puzzle;
let game;
let cells = [];
let stroke;
let dragEnded = false;
let finished = false;
let hint = null;
let lastTap = null;

function say(message) {
  elements.status.textContent = message;
}

function save() {
  const { marks, history } = game;
  saveGame('royal-gardens', { puzzle, marks, history, elapsed: timer.elapsed() });
}

function resume() {
  const saved = loadGame('royal-gardens');
  const size = saved?.puzzle?.size;
  if (!sizes.includes(size) || saved.puzzle.regions?.length !== size * size ||
      saved.marks?.length !== size * size || !Array.isArray(saved.history)) return false;
  elements.size.value = size;
  puzzle = saved.puzzle;
  buildBoard();
  start();
  game.marks = saved.marks;
  game.history = saved.history;
  finished = isSolved(game);
  timer.reset(saved.elapsed);
  if (!finished && saved.elapsed) timer.start();
  render();
  if (finished) say(`Você coroou todas as rainhas em ${elements.time.textContent}.`);
  return true;
}

function render() {
  const conflicts = findConflicts(game);
  const { size, regions, marks, history } = game;
  elements.undo.disabled = finished || history.length === 0;
  elements.restart.disabled = finished;
  elements.hint.disabled = finished;
  elements.win.hidden = !finished;
  elements.board.inert = finished;

  cells.forEach((cell, index) => {
    const mark = marks[index];
    if (cell.dataset.mark !== String(mark)) {
      cell.dataset.mark = mark;
      cell.innerHTML = mark === queen ? crown : mark === cross ? '✕' : '';
    }
    cell.classList.toggle('conflict', conflicts.has(index));
    cell.classList.toggle('hinted', hint?.index === index);
    cell.classList.toggle('hint-area', Boolean(hint?.area.includes(index)));
    const content = mark === queen ? 'rainha' : mark === cross ? 'marcada com ✕' : 'vazia';
    cell.setAttribute('aria-label', `Linha ${Math.floor(index / size) + 1}, coluna ${index % size + 1}, ` +
      `canteiro ${regions[index] + 1}, ${content}${conflicts.has(index) ? ', em conflito' : ''}`);
  });
  save();
}

// Called after every change the player makes to the board.
function update() {
  hint = null;
  timer.start();
  if (isSolved(game)) {
    finished = true;
    stroke = undefined;
    timer.stop();
    render();
    say(`Você coroou todas as rainhas em ${elements.time.textContent}.`);
    elements.next.focus();
    return;
  }
  render();
  say(findConflicts(game).size
    ? 'Há rainhas em conflito: mesma linha, coluna ou canteiro, ou encostadas.'
    : prompt);
}

function press(index, time) {
  if (finished) return;
  const double = lastTap?.index === index && time - lastTap.time < doubleTapTime;
  lastTap = double ? null : { index, time };
  tap(game, index, double);
  update();
}

// The first press shows the next move and why; the second one makes it.
function giveHint() {
  if (finished) return;
  lastTap = null;
  stroke = undefined;
  if (!hint) {
    hint = findHint(game);
    if (!hint) return;
    render();
    say(`${hint.message} Toque em Dica outra vez para aplicar.`);
    return;
  }
  const { index, value, message } = hint;
  setMark(game, index, value);
  update();
  if (!finished) say(message);
}

function paint(index) {
  lastTap = null;
  if (game.marks[index] !== empty) return;
  setMark(game, index, cross, stroke.painted);
  stroke.painted = true;
  update();
}

function focusCell(index) {
  for (const [other, cell] of cells.entries()) cell.tabIndex = other === index ? 0 : -1;
  cells[index].focus({ preventScroll: true });
}

function buildBoard() {
  const { size, regions } = puzzle;
  cells = regions.map((region, index) => {
    const cell = document.createElement('button');
    cell.type = 'button';
    cell.className = 'garden-cell';
    cell.tabIndex = index === 0 ? 0 : -1;
    cell.dataset.index = index;
    cell.dataset.region = region;
    cell.classList.toggle('edge-top', index >= size && regions[index - size] !== region);
    cell.classList.toggle('edge-left', index % size > 0 && regions[index - 1] !== region);
    // Taps act on click so that a winning tap cannot also press the button that appears under it.
    cell.addEventListener('click', event => {
      if (event.detail === 0 || !dragEnded) press(index, event.timeStamp);
    });
    return cell;
  });
  elements.board.style.setProperty('--size', size);
  elements.board.replaceChildren(...cells);
}

function start() {
  game = createGame(puzzle);
  finished = false;
  hint = null;
  lastTap = null;
  stroke = undefined;
  timer.reset();
  render();
  say(prompt);
}

function newPuzzle() {
  puzzle = generatePuzzle(Number(elements.size.value));
  buildBoard();
  start();
}

function cellAt(x, y) {
  const cell = document.elementFromPoint(x, y)?.closest('.garden-cell');
  return cell ? Number(cell.dataset.index) : null;
}

elements.board.addEventListener('pointerdown', event => {
  const index = cellAt(event.clientX, event.clientY);
  if (finished || stroke || index === null || event.button !== 0) return;
  event.preventDefault();
  focusCell(index);
  dragEnded = false;
  stroke = { pointer: event.pointerId, first: index, x: event.clientX, y: event.clientY, dragged: false, painted: false };
});
document.addEventListener('pointermove', event => {
  if (stroke?.pointer !== event.pointerId) return;
  const { x, y } = stroke;
  const { clientX, clientY } = event;
  stroke.x = clientX;
  stroke.y = clientY;
  // A fast drag reports points far apart, so fill in the cells between them.
  const steps = Math.max(1, Math.ceil(Math.hypot(clientX - x, clientY - y) / 8));
  for (let step = 1; step <= steps && stroke; step++) {
    const index = cellAt(x + (clientX - x) * step / steps, y + (clientY - y) * step / steps);
    if (index === null || (!stroke.dragged && index === stroke.first)) continue;
    if (!stroke.dragged) {
      stroke.dragged = true;
      paint(stroke.first);
    }
    if (stroke) paint(index);
  }
});
document.addEventListener('pointerup', event => {
  if (stroke?.pointer !== event.pointerId) return;
  dragEnded = stroke.dragged;
  stroke = undefined;
});
document.addEventListener('pointercancel', event => {
  if (stroke?.pointer === event.pointerId) stroke = undefined;
});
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
  stroke = undefined;
  hint = null;
  lastTap = null;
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
  cells[0].focus();
});

for (const size of sizes) {
  elements.size.add(new Option(`${size}×${size}`, size, size === 7, size === 7));
}
window.addEventListener('pagehide', save);
if (!resume()) newPuzzle();
