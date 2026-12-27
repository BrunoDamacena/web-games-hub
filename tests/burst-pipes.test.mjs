import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  card, createGame, deal, deckCodes, findProblem, footprint, key, levels, openEnds, play, status, swapHand,
} from '../src/games/burst-pipes/rules.mjs';

const empty = () => ({});
const at = key;
const put = (board, code, turns, cell) => {
  for (const { cell: target, pipes, link } of footprint(code, turns, cell)) board[target] = { pipes, link };
  return board;
};

test('every card has pipes and only uses its outer sides', () => {
  for (const code of [...deckCodes, ...Object.values(levels)]) {
    const [left, right] = card(code).halves;
    assert.ok(left.length + right.length > 0, code);
    assert.equal(left.includes(1), false, code);
    assert.equal(right.includes(3), false, code);
  }
});

test('turning a card moves its second square and its pipes', () => {
  const [first, second] = footprint('W/N', 1, at(2, 2));
  assert.equal(second.cell, at(3, 2));
  assert.deepEqual(first.pipes, [0]);
  assert.deepEqual(second.pipes, [1]);
  assert.deepEqual([first.link, second.link], [2, 0]);
});

test('starts with the exits of the chosen level, a full hand and the rest in the deck', () => {
  for (const [level, exits] of [['easy', 3], ['normal', 5], ['hard', 6]]) {
    const game = createGame(level);
    assert.equal(openEnds(game.board).length, exits);
    assert.equal(game.hand.length, 3);
    assert.equal(game.deck.length, deckCodes.length - 3);
    assert.equal(status(game), 'playing');
  }
});

test('a card must continue a pipe and match every neighbour', () => {
  const board = put(empty(), 'W/E', 0, at(4, 3));
  assert.equal(findProblem(board, footprint('W/E', 0, at(4, 5))), null);
  assert.equal(findProblem(board, footprint('N/N', 0, at(4, 5))), 'mismatch');
  assert.equal(findProblem(board, footprint('W/E', 0, at(4, 4))), 'occupied');
  assert.equal(findProblem(board, footprint('W/E', 0, at(1, 1))), 'detached');
});

test('the house has no walls, but no leak may face a hole no card can reach', () => {
  const far = put(empty(), 'W/E', 0, at(-50, -50));
  assert.equal(findProblem(far, footprint('W/E', 0, at(-50, -52))), null);

  const hole = empty();
  hole[at(1, 0)] = { pipes: [], link: null };
  hole[at(-1, 0)] = { pipes: [], link: null };
  hole[at(0, -1)] = { pipes: [], link: null };
  hole[at(0, 3)] = { pipes: [3], link: null };
  assert.equal(findProblem(hole, footprint('W/E', 0, at(0, 1))), 'stranded');
});

test('sealing the last leak wins', () => {
  const board = put(empty(), 'W/E', 0, at(4, 3));
  const game = { board, hand: ['W/', 'W/'], deck: [] };
  assert.equal(play(game, 0, 0, at(4, 5)), true);
  assert.equal(play(game, 0, 2, at(4, 2)), true);
  assert.equal(openEnds(game.board).length, 0);
  assert.equal(status(game), 'won');
});

test('a card that does not fit changes nothing, and running out loses', () => {
  const board = put(empty(), 'W/E', 0, at(4, 3));
  const game = { board, hand: ['W/'], deck: [] };
  assert.equal(play(game, 0, 0, at(0, 0)), false);
  assert.deepEqual(game.hand, ['W/']);
  assert.equal(play(game, 0, 0, at(4, 5)), true);
  assert.equal(status(game), 'lost');
});

test('swapping keeps every card and draws from the top', () => {
  const game = createGame();
  const all = [...game.hand, ...game.deck].sort();
  const next = game.deck.slice(0, 3);
  assert.equal(swapHand(game), true);
  assert.deepEqual(game.hand, next);
  assert.deepEqual([...game.hand, ...game.deck].sort(), all);
});

test('every new game can be won in the order its cards were shuffled', () => {
  for (const level of Object.keys(levels)) {
    for (let sample = 0; sample < 5; sample++) {
      const { game, solution } = deal(level);
      for (const move of solution) {
        assert.equal(status(game), 'playing');
        assert.equal(move.swap ? swapHand(game) : play(game, move.index, move.turns, move.cell), true);
      }
      assert.equal(status(game), 'won');
    }
  }
});
