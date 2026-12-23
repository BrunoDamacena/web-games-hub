import { loadGame, saveGame } from '../../storage.mjs';
import { fixture, icon } from './art.mjs';
import { enableDrag } from './drag.mjs';
import { createDust } from './dust.mjs';
import { zones } from './room.mjs';
import {
  advance, createRoom, hint, isOrganized, place, problem, remaining, restore, scatter, wipe, zoneSeed,
} from './rules.mjs';

const elements = Object.fromEntries(
  ['progress', 'zone', 'note', 'floor', 'slots', 'dust', 'win', 'result', 'next', 'status', 'remaining',
    'remaining-label', 'hint', 'wipe', 'restart', 'compare', 'cards']
    .map(id => [id, document.getElementById(id)]),
);
const prompt = 'Toque em um item para pegá-lo, ou arraste-o.';
const machine = document.querySelector('.tidy-machine');

let room;
let zone;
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

function itemButton({ id, tilt }) {
  const item = find(id);
  const element = button('tidy-item', () => select(id));
  element.dataset.item = id;
  // Books and shirts stay upright so they can be compared.
  element.style.setProperty('--tilt', `${item.rank ? 0 : tilt}deg`);
  element.innerHTML = icon(item);
  element.append(text('span', item.name));
  // A placed item keeps its spot, so the rest of the mess does not move.
  if (Object.hasOwn(game.placed, id)) element.classList.add('placed');
  else element.setAttribute('aria-pressed', selected === id);
  return element;
}

function slotButton(slot) {
  // In the order they were put away, so the newest is last.
  const stored = Object.keys(game.placed).filter(id => game.placed[id] === slot.id).map(find);
  const element = button('tidy-slot', () => store(slot));
  element.dataset.slot = slot.id;
  element.style.setProperty('--span', slot.span);
  element.classList.toggle('marked', Boolean(slot.marked));
  element.classList.toggle('hinted', hinted === slot.id);
  element.innerHTML = fixture(slot.id);
  element.append(text('span', slot.name));
  const shelf = document.createElement('span');
  shelf.className = 'tidy-stored';
  shelf.innerHTML = stored.map(icon).join('');
  element.append(shelf);
  element.setAttribute('aria-label',
    `${slot.name}: ${stored.length ? stored.map(item => item.name).join(', ') : 'vazio'}`);
  return element;
}

// The whole room as it was found and as it is now.
function renderCompare() {
  elements.cards.replaceChildren(...zones.map((each, index) => {
    const card = document.createElement('article');
    const before = document.createElement('div');
    before.className = 'tidy-before';
    before.setAttribute('role', 'img');
    before.setAttribute('aria-label', `${each.name} antes: ${each.items.length} itens espalhados`);
    before.innerHTML = scatter(each, zoneSeed(room, index))
      .map(({ id, tilt }) => `<span style="--tilt: ${tilt * 2}deg">${icon({ id })}</span>`).join('');
    const after = document.createElement('div');
    after.className = 'tidy-after';
    after.setAttribute('role', 'img');
    after.setAttribute('aria-label', `${each.name} depois: tudo guardado`);
    const { placed } = room.zones[index];
    after.innerHTML = each.slots.map(slot => `<span style="--span: ${slot.span}">${fixture(slot.id)}<span>${
      Object.keys(placed).filter(id => placed[id] === slot.id).map(id => icon({ id })).join('')
    }</span></span>`).join('');
    card.append(text('h3', each.name), text('small', 'Antes'), text('small', 'Depois'), before, after);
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
  elements.floor.replaceChildren(...spots.map(itemButton));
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
  element.scrollIntoView({ block: 'nearest' });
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
  document.querySelector('.tidy-machine').scrollIntoView();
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
