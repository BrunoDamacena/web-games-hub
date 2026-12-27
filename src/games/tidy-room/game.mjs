import { loadGame, saveGame } from '../../storage.mjs';
import { formOf, icon, span } from './art.mjs';
import { createDust } from './dust.mjs';
import { types, zones } from './room.mjs';
import {
  advance, backpackSize, basketFor, basketSize, createDeal, createGame, hint, isFree, isLost, isOrganized, itemAt,
  blockers, remaining, replay, restore, snapshot, start, take, wipe, zoneSeed,
} from './rules.mjs';
import { height, scenes, width } from './scene.mjs';

const elements = Object.fromEntries(
  ['progress', 'zone', 'floor', 'slots', 'dust', 'duster', 'win', 'result', 'next', 'retry', 'status', 'remaining',
    'remaining-label', 'hint', 'restart', 'compare', 'cards', 'backdrop', 'baskets', 'queue', 'backpack']
    .map(id => [id, document.getElementById(id)]),
);
const machine = document.querySelector('.tidy-machine');
const prompt = 'Toque em um item sem nada por cima.';
const cleanPrompt = 'Tudo guardado! Agora passe o espanador na poeira.';
// A clean bed is a made one.
const made = { sheet: true, duvet: true, throw: true };

let game;
let zone;
let scene;
let deal;
let state;
let hinted = null;

const dust = createDust(elements.dust, elements.duster, finishWipe);
const progress = () => game.zones[game.current];
const isLast = () => game.current === zones.length - 1;
const typeOf = id => types.find(type => type.id === id);
const itemButtonAt = index => elements.floor.querySelector(`[data-index="${index}"]`);

function say(message) {
  elements.status.textContent = message;
}

function make(tag, className, content) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (content !== undefined) element.textContent = content;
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

// A loose thing on the pile.
function thing(tag, { art, x, y, tilt }) {
  const element = make(tag, 'tidy-item');
  element.innerHTML = icon(art, tilt);
  const box = formOf(art).size * span / 24;
  put(element, [x, y], [box, box]);
  return element;
}

// Buttons are drawn once for each deal and then only restyled: there are a lot of them.
const buttons = new Map();

function createButton(index) {
  const item = deal.items[index];
  const element = thing('button', item);
  element.type = 'button';
  element.dataset.index = index;
  element.title = `${item.name} (${typeOf(item.type).name})`;
  element.setAttribute('aria-label', element.title);
  // Pointers are handled by the pile, which knows the outlines; this is for the keyboard.
  element.addEventListener('click', () => pickUp(index, true));
  return element;
}

function itemButton(index) {
  if (!buttons.has(index)) buttons.set(index, createButton(index));
  const element = buttons.get(index);
  const free = isFree(deal, state, index);
  element.classList.remove('invalid');
  element.classList.toggle('buried', !free);
  element.classList.toggle('hinted', hinted === index);
  // Only what can be picked up is reachable from the keyboard.
  element.setAttribute('aria-disabled', !free);
  element.tabIndex = free ? 0 : -1;
  return element;
}

// Fills a piece of furniture: what is behind, what has been put away and what is in front.
function furnish(element, spot, arts) {
  element.innerHTML = spot.back ?? '';
  arts.slice(0, spot.stored.length).forEach((art, index) => {
    const [x, y, size] = spot.stored[index];
    const stored = make('span', 'tidy-stored');
    stored.innerHTML = icon(art);
    put(stored, [x, y], [size, size], spot.size);
    element.append(stored);
  });
  element.insertAdjacentHTML('beforeend', spot.front ?? '');
}

const furniture = (drawing, tidy) => Object.values(drawing.slots).map(spot => {
  const element = make('div', 'tidy-slot');
  furnish(element, spot, tidy ? spot.kept : []);
  put(element, spot.at, spot.size);
  return element;
});

// A small still picture of a zone, either as it was found or as it was left.
function picture(each, mess, label) {
  const drawing = scenes[each.id];
  const element = make('div', 'tidy-picture');
  element.setAttribute('role', 'img');
  element.setAttribute('aria-label', label);
  element.innerHTML = drawing.background(mess ? {} : made);
  element.append(...furniture(drawing, !mess), ...(mess ?? []).map(item => thing('span', item)));
  return element;
}

// The whole room as it was found and as it is now.
function renderCompare() {
  elements.cards.replaceChildren(...zones.map((each, index) => {
    const card = document.createElement('article');
    const { items } = createDeal(each, zoneSeed(game, index));
    card.append(
      make('h3', '', each.name), make('small', '', 'Antes'), make('small', '', 'Depois'),
      picture(each, items, `${each.name} antes: ${items.length} itens empilhados`),
      picture(each, null, `${each.name} depois: tudo guardado`),
    );
    return card;
  }));
}

function renderTray() {
  elements.baskets.replaceChildren(...state.baskets.map((basket, slot) => {
    const element = make('li', 'tidy-basket');
    element.dataset.slot = slot;
    if (!basket) {
      element.classList.add('empty');
      element.textContent = '—';
      return element;
    }
    const { name, items } = typeOf(basket.type);
    element.innerHTML = icon(items[0].art);
    const label = make('span', '', name);
    label.append(make('b', '', '●'.repeat(basket.count) + '○'.repeat(basketSize - basket.count)));
    element.append(label);
    element.setAttribute('aria-label', `Cesto de ${name}: ${basket.count} de ${basketSize}`);
    return element;
  }));
  elements.queue.textContent = state.queue.length ? `+${state.queue.length} na fila` : '';
  elements.backpack.replaceChildren(...Array.from({ length: backpackSize }, (_, place) => {
    const element = make('li');
    const item = deal.items[state.backpack[place]];
    if (item) {
      element.innerHTML = icon(item.art);
      element.title = item.name;
      element.setAttribute('aria-label', `${item.name}, na mochila`);
    } else element.setAttribute('aria-label', 'Espaço livre');
    return element;
  }));
}

function render() {
  const organized = isOrganized(deal, state);
  const lost = isLost(deal, state);
  const { wiped } = progress();
  const left = remaining(deal, state) + state.backpack.length;
  elements.progress.replaceChildren(...zones.map((each, index) => {
    const step = make('li', '', each.name);
    if (game.zones[index].wiped) {
      step.className = 'done';
      step.setAttribute('aria-label', `${each.name}, pronto`);
    }
    if (index === game.current) step.setAttribute('aria-current', 'step');
    return step;
  }));
  elements.zone.textContent = zone.name;
  elements.remaining.textContent = left;
  elements['remaining-label'].textContent = left === 1 ? 'ITEM' : 'ITENS';
  elements.backdrop.innerHTML = scene.background(organized ? made : {});
  elements.slots.replaceChildren(...furniture(scene, organized));
  elements.floor.replaceChildren(...deal.items.map((_, index) => index).filter(index => !state.gone.has(index)).map(itemButton));
  elements.floor.inert = lost;
  renderTray();
  // Nothing left to sort, so the baskets and the backpack step aside.
  machine.classList.toggle('organized', organized);
  elements.dust.toggleAttribute('hidden', !organized || wiped);
  elements.duster.hidden = elements.dust.hasAttribute('hidden');
  const complete = isLast() && wiped;
  elements.compare.hidden = !complete;
  if (complete) renderCompare();
  elements.hint.hidden = organized || lost;
  elements.win.hidden = !wiped && !lost;
  elements.result.textContent = lost ? 'A mochila encheu!' : zone.done;
  elements.retry.hidden = !lost;
  elements.next.hidden = lost;
  elements.next.textContent = isLast() ? 'Nova partida' : `Ir para: ${zones[game.current + 1]?.name}`;
  saveGame('tidy-room', snapshot(game));
}

// Shows the current zone, carrying on from the picks already made in it.
function enter() {
  zone = zones[game.current];
  scene = scenes[zone.id];
  deal = createDeal(zone, zoneSeed(game));
  state = replay(deal, progress().taken);
  buttons.clear();
  hinted = null;
  dust.load(scene.dust);
  render();
  if (progress().wiped) say(zone.done);
  else if (isOrganized(deal, state)) say(cleanPrompt);
  else if (isLost(deal, state)) say('Nada ao alcance cabe nos cestos.');
  else say(prompt);
}

// Flies a copy of an item from one place to another, so automatic moves are seen.
function fly(art, from, to, delay = 0) {
  if (!from || !to || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ghost = make('div', 'tidy-ghost');
  ghost.innerHTML = icon(art);
  document.body.append(ghost);
  const at = box => `translate(${box.x + box.width / 2}px, ${box.y + box.height / 2}px)`;
  ghost.animate([{ transform: at(from) }, { transform: at(to) }], { duration: 320, delay, easing: 'ease-in-out', fill: 'both' })
    .finished.then(() => ghost.remove());
}

const boxOf = selector => document.querySelector(selector)?.getBoundingClientRect();
const basketBox = slot => boxOf(`.tidy-basket[data-slot="${slot}"]`);
const placeBox = place => boxOf(`.tidy-backpack li:nth-child(${place + 1})`);

function wobble(index) {
  const element = itemButtonAt(index);
  element.classList.remove('invalid');
  void element.offsetWidth;
  element.classList.add('invalid');
}

function pickUp(index, fromKeyboard) {
  const item = deal.items[index];
  const from = itemButtonAt(index).getBoundingClientRect();
  const { refused, events } = take(deal, state, index);
  if (refused) {
    // Show what is in the way.
    if (refused === 'blocked') blockers(deal, state, index).forEach(wobble);
    else wobble(index);
    say(refused === 'blocked' ? `${item.name} está embaixo de outra coisa.` : 'A mochila está cheia: pegue algo que caiba nos cestos.');
    return;
  }
  progress().taken.push(index);
  hinted = null;
  render();
  const [first, ...rest] = events;
  fly(item.art, from, first.kind === 'drop' ? basketBox(first.slot) : placeBox(state.backpack.indexOf(index)));
  const moved = rest.filter(event => event.kind === 'move');
  moved.forEach((event, order) => fly(deal.items[event.item].art, placeBox(event.from), basketBox(event.slot), 250 + order * 120));
  if (fromKeyboard) elements.floor.querySelector('.tidy-item:not(.buried)')?.focus({ preventScroll: true });
  if (isOrganized(deal, state)) {
    say(cleanPrompt);
    elements.duster.focus({ preventScroll: true });
    document.querySelector('.tidy-field').scrollIntoView({ block: 'nearest' });
  } else if (isLost(deal, state)) {
    say('Nada ao alcance cabe nos cestos.');
    elements.retry.focus({ preventScroll: true });
  } else if (rest.some(event => event.kind === 'full')) {
    say(moved.length ? `Cesto cheio! ${moved.length} ${moved.length === 1 ? 'item saiu' : 'itens saíram'} da mochila.` : 'Cesto cheio!');
  } else say(first.kind === 'drop' ? `${item.name} no cesto.` : `${item.name} na mochila.`);
}

// The picture is the biggest thing on screen, so short screens start there.
function showZone() {
  (innerHeight < 700 ? document.querySelector('.tidy-field') : machine).scrollIntoView();
}

// The thing under the pointer, going by outlines rather than boxes.
function under(event) {
  const box = elements.floor.getBoundingClientRect();
  return itemAt(deal, state, (event.clientX - box.left) / box.width * width, (event.clientY - box.top) / box.height * height);
}

elements.floor.addEventListener('click', event => {
  // Keyboard clicks come from the buttons themselves and carry no pointer.
  if (!event.detail) return;
  const index = under(event);
  if (index !== null) pickUp(index, false);
});
elements.floor.addEventListener('pointermove', event => {
  elements.floor.style.cursor = under(event) === null ? '' : 'pointer';
});

function newGame() {
  game = createGame(zones, Math.floor(Math.random() * 2 ** 32));
  enter();
}

elements.hint.addEventListener('click', () => {
  const index = hint(deal, state);
  if (index === null) return;
  hinted = index;
  render();
  itemButtonAt(index).focus({ preventScroll: true });
  const { name, type } = deal.items[index];
  say(basketFor(state, type) >= 0 ? `Dica: ${name} cabe no cesto.` : `Dica: guarde ${name} na mochila.`);
});

function finishWipe() {
  if (!wipe(deal, state, progress())) return;
  render();
  say(isLast() ? 'O quarto inteiro está arrumado. Ficou ótimo!' : `${zone.done} Ficou ótimo!`);
  elements.next.focus({ preventScroll: true });
}

elements.retry.addEventListener('click', () => {
  progress().taken = [];
  state = start(deal);
  hinted = null;
  render();
  say(prompt);
});
elements.next.addEventListener('click', () => {
  if (advance(game)) enter();
  else newGame();
  showZone();
  elements.floor.querySelector('.tidy-item:not(.buried)').focus({ preventScroll: true });
});
elements.restart.addEventListener('click', () => {
  const started = game.current > 0 || progress().taken.length > 0;
  const finished = isLast() && progress().wiped;
  if (!started || finished || confirm('Recomeçar o quarto inteiro? Todo o progresso será perdido.')) newGame();
});

game = restore(zones, loadGame('tidy-room'));
if (game) enter();
else newGame();
