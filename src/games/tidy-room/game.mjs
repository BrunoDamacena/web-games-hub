import { loadGame, saveGame } from '../../storage.mjs';
import { icon } from './art.mjs';
import { enableDrag } from './drag.mjs';
import { createDust } from './dust.mjs';
import { zones } from './room.mjs';
import { height, scenes, width } from './scene.mjs';
import {
  advance, createRoom, hint, isOrganized, place, problem, remaining, restore, scatter, wipe, zoneSeed,
} from './rules.mjs';

const elements = Object.fromEntries(
  ['progress', 'zone', 'note', 'floor', 'slots', 'dust', 'win', 'result', 'next', 'status', 'remaining',
    'remaining-label', 'hint', 'wipe', 'restart', 'compare', 'cards', 'backdrop']
    .map(id => [id, document.getElementById(id)]),
);
const prompt = 'Toque ou arraste um item.';
const machine = document.querySelector('.tidy-machine');

let room;
let zone;
let scene;
let game;
let spots;
let selected = null;
let hinted = null;

const cleanPrompt = 'Tudo guardado! Passe o dedo na poeira ou toque em Limpar.';
const find = id => zone.items.find(item => item.id === id);
const itemElement = id => elements.floor.querySelector(`[data-item="${id}"]`);
const isLast = () => room.current === zones.length - 1;

function say(message) {
  elements.status.textContent = message;
}

function button(className, onClick) {
  const element = document.createElement('button');
  element.type = 'button';
  element.className = className;
  element.addEventListener('click', onClick);
  return element;
}

function text(tag, content) {
  const element = document.createElement(tag);
  element.textContent = content;
  return element;
}

// Positions an element as a box centred on [x, y] inside a parent measuring `of`.
function put(element, [x, y], [w, h], of = [width, height]) {
  Object.assign(element.style, {
    left: `${(x - w / 2) / of[0] * 100}%`,
    top: `${(y - h / 2) / of[1] * 100}%`,
    width: `${w / of[0] * 100}%`,
    height: `${h / of[1] * 100}%`,
  });
}

function itemButton({ id, tilt }, index) {
  const item = find(id);
  const element = button('tidy-item', () => select(id));
  element.dataset.item = id;
  // Books and shirts stay upright so they can be compared.
  element.style.setProperty('--tilt', `${item.rank ? 0 : tilt}deg`);
  element.innerHTML = icon(item);
  // The room speaks for itself; the name shows in the status line.
  element.setAttribute('aria-label', item.name);
  element.title = item.name;
  put(element, scene.items[index], [scene.itemSize, scene.itemSize]);
  // A placed item keeps its spot, so the rest of the mess does not move.
  if (Object.hasOwn(game.placed, id)) element.classList.add('placed');
  else element.setAttribute('aria-pressed', selected === id);
  return element;
}

// Fills a slot's picture: what is behind, what has been put away and what is in front.
function furnish(element, spot, ids) {
  element.innerHTML = spot.back ?? '';
  ids.slice(0, spot.stored.length).forEach((id, index) => {
    const [x, y, size] = spot.stored[index];
    const thing = document.createElement('span');
    thing.className = 'tidy-stored';
    thing.innerHTML = icon({ id });
    put(thing, [x, y], [size, size], spot.size);
    element.append(thing);
  });
  element.insertAdjacentHTML('beforeend', spot.front ?? '');
}

// In the order they were put away, so the newest is last.
const storedIn = (placed, slotId) => Object.keys(placed).filter(id => placed[id] === slotId);

function slotButton(slot) {
  const spot = scene.slots[slot.id];
  const stored = storedIn(game.placed, slot.id);
  const element = button('tidy-slot', () => store(slot));
  element.dataset.slot = slot.id;
  element.classList.toggle('hinted', hinted === slot.id);
  furnish(element, spot, stored);
  const name = text('span', slot.name);
  name.className = spot.label === 'top' ? 'tidy-name top' : 'tidy-name';
  element.append(name);
  element.setAttribute('aria-label',
    `${slot.name}: ${stored.length ? stored.map(id => find(id).name).join(', ') : 'vazio'}`);
  put(element, spot.at, spot.size);
  return element;
}

// A small still picture of a zone, either as it was found or as it was left.
function picture(each, placed, mess, label) {
  const drawing = scenes[each.id];
  const element = document.createElement('div');
  element.className = 'tidy-picture';
  element.setAttribute('role', 'img');
  element.setAttribute('aria-label', label);
  element.innerHTML = drawing.background(placed);
  for (const slot of each.slots) {
    const holder = document.createElement('span');
    furnish(holder, drawing.slots[slot.id], storedIn(placed, slot.id));
    put(holder, drawing.slots[slot.id].at, drawing.slots[slot.id].size);
    element.append(holder);
  }
  mess.forEach(({ id, tilt }, index) => {
    const thing = document.createElement('span');
    thing.innerHTML = icon({ id });
    thing.style.rotate = `${tilt}deg`;
    put(thing, drawing.items[index], [drawing.itemSize, drawing.itemSize]);
    element.append(thing);
  });
  return element;
}

// Starts at the zone's heading, then makes sure a short screen still shows the whole picture.
function showZone() {
  machine.scrollIntoView();
  document.querySelector('.tidy-field').scrollIntoView({ block: 'nearest' });
}

// The whole room as it was found and as it is now.
function renderCompare() {
  elements.cards.replaceChildren(...zones.map((each, index) => {
    const card = document.createElement('article');
    card.append(
      text('h3', each.name), text('small', 'Antes'), text('small', 'Depois'),
      picture(each, {}, scatter(each, zoneSeed(room, index)), `${each.name} antes: ${each.items.length} itens espalhados`),
      picture(each, room.zones[index].placed, [], `${each.name} depois: tudo guardado`),
    );
    return card;
  }));
}

function render() {
  const left = remaining(zone, game);
  const organized = isOrganized(zone, game);
  elements.progress.replaceChildren(...zones.map((each, index) => {
    const step = text('li', each.name);
    if (room.zones[index].wiped) {
      step.className = 'done';
      step.setAttribute('aria-label', `${each.name}, pronto`);
    }
    if (index === room.current) step.setAttribute('aria-current', 'step');
    return step;
  }));
  elements.zone.textContent = zone.name;
  elements.note.hidden = !zone.note;
  elements.note.textContent = zone.note ? `Bilhete: ${zone.note}` : '';
  elements.remaining.textContent = left;
  elements['remaining-label'].textContent = left === 1 ? 'ITEM' : 'ITENS';
  // The bed changes as layers go on.
  elements.backdrop.innerHTML = scene.background(game.placed);
  elements.floor.replaceChildren(...spots.map(itemButton));
  machine.classList.toggle('holding', Boolean(selected));
  elements.slots.replaceChildren(...zone.slots.map(slotButton));
  elements.floor.inert = elements.slots.inert = organized;
  elements.dust.toggleAttribute('hidden', !organized || game.wiped);
  machine.classList.toggle('organized', organized);
  const complete = isLast() && game.wiped;
  elements.compare.hidden = !complete;
  if (complete) renderCompare();
  elements.hint.hidden = organized;
  elements.wipe.hidden = !organized || game.wiped;
  elements.win.hidden = !game.wiped;
  elements.result.textContent = zone.done;
  elements.next.textContent = isLast() ? 'Nova partida' : `Ir para: ${zones[room.current + 1]?.name}`;
  saveGame('tidy-room', room);
}

// Shows the current zone of the current room.
function enter() {
  zone = zones[room.current];
  game = room.zones[room.current];
  scene = scenes[zone.id];
  elements.win.style.top = scene.banner ? `${scene.banner / height * 100}%` : '';
  elements.win.style.bottom = scene.banner ? 'auto' : '';
  spots = scatter(zone, zoneSeed(room));
  selected = hinted = null;
  render();
  if (game.wiped) say(zone.done);
  else if (isOrganized(zone, game)) say(cleanPrompt);
  else say(prompt);
}

function select(id) {
  selected = selected === id ? null : id;
  hinted = null;
  render();
  itemElement(id).focus({ preventScroll: true });
  say(selected ? `${find(id).name}: onde guardar?` : prompt);
}

function explain(reason, item, slot) {
  return {
    rank: zone.rankMessage,
    layer: 'Falta colocar algo por baixo antes.',
    pair: 'Essas meias não combinam.',
    split: 'O par dessa meia já está em outra gaveta.',
    full: 'Essa gaveta já tem um par.',
  }[reason] ?? `${item.name} não vai aqui: ${slot.name}. Tente outro lugar.`;
}

function store(slot) {
  if (!selected) say('Escolha um item primeiro.');
  else attempt(selected, slot);
}

// Tapping and dragging both end here.
function attempt(itemId, slot) {
  const item = find(itemId);
  const reason = problem(zone, game, item.id, slot.id);
  if (reason) {
    const element = itemElement(item.id);
    element.classList.remove('invalid');
    void element.offsetWidth;
    element.classList.add('invalid');
    say(explain(reason, item, slot));
    return;
  }
  place(zone, game, item.id, slot.id);
  selected = hinted = null;
  render();
  elements.slots.querySelector(`[data-slot="${slot.id}"]`).classList.add('just-placed');
  if (isOrganized(zone, game)) {
    say(cleanPrompt);
    elements.wipe.focus({ preventScroll: true });
    // The page just shrank, so bring the dust back into view.
    document.querySelector('.tidy-field').scrollIntoView({ block: 'nearest' });
    return;
  }
  say(`Boa! ${item.name} no lugar.`);
  elements.floor.querySelector('.tidy-item:not(.placed)').focus({ preventScroll: true });
}

function newRoom() {
  room = createRoom(zones, Math.floor(Math.random() * 2 ** 32));
  enter();
}

elements.hint.addEventListener('click', () => {
  // Keep the item in hand if it can be placed now.
  const order = [selected, ...spots.map(spot => spot.id)].filter(Boolean);
  const move = hint(zone, game, order);
  if (!move) return;
  selected = move.itemId;
  hinted = move.slotId;
  render();
  const element = itemElement(selected);
  element.focus({ preventScroll: true });
  // Show the whole picture, so both the item and its place are in view.
  document.querySelector('.tidy-field').scrollIntoView({ block: 'nearest' });
  say(`Dica: ${find(selected).name} vai em ${zone.slots.find(slot => slot.id === hinted).name}.`);
});
// Swiping and the Limpar button both end here.
function finishWipe() {
  if (!wipe(zone, game)) return;
  render();
  say(isLast() ? 'O quarto inteiro está arrumado. Ficou ótimo!' : `${zone.done} Ficou ótimo!`);
  elements.next.focus({ preventScroll: true });
}

elements.wipe.addEventListener('click', finishWipe);
createDust(elements.dust, finishWipe);
enableDrag(elements.floor, (itemId, slotId) => attempt(itemId, zone.slots.find(slot => slot.id === slotId)));
elements.next.addEventListener('click', () => {
  if (advance(room)) enter();
  else newRoom();
  // Start the new zone from the top, so its note is in view.
  showZone();
  elements.floor.querySelector('.tidy-item:not(.placed)').focus({ preventScroll: true });
});
elements.restart.addEventListener('click', () => {
  const started = room.current > 0 || remaining(zone, game) < zone.items.length;
  const finished = isLast() && game.wiped;
  if (!started || finished || confirm('Recomeçar o quarto inteiro? Todo o progresso será perdido.')) newRoom();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && selected) select(selected);
});

room = restore(zones, loadGame('tidy-room'));
if (room) enter();
else newRoom();
// A note pushes the picture down, so resume with the zone at the top.
if (zone.note) showZone();
