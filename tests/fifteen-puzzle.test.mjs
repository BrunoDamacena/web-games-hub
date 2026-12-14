import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGame, generatePuzzle, isSolvable, isSolved, slide, undoMove } from '../src/games/fifteen-puzzle/rules.mjs';

const solved = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0];

test('slides a single tile or a whole line toward the empty space', () => {
  const game = createGame(solved);
  assert.equal(slide(game, 12), true);
  assert.deepEqual(game.tiles.slice(12), [0, 13, 14, 15]);
  assert.equal(slide(game, 0), true);
  assert.deepEqual([0, 4, 8, 12].map(index => game.tiles[index]), [0, 1, 5, 9]);
  assert.equal(game.history.length, 2);
});

test('rejects the empty space and tiles outside its row and column', () => {
  const game = createGame(solved);
  assert.equal(slide(game, 15), false);
  assert.equal(slide(game, 10), false);
  assert.deepEqual(game, createGame(solved));
});

test('undo reverses moves in order', () => {
  const game = createGame(solved);
  assert.equal(undoMove(game), false);
  slide(game, 3);
  slide(game, 0);
  assert.equal(isSolved(game), false);
  assert.equal(undoMove(game), true);
  assert.equal(undoMove(game), true);
  assert.deepEqual(game, createGame(solved));
  assert.equal(isSolved(game), true);
});

test('recognizes impossible arrangements', () => {
  assert.equal(isSolvable(solved), true);
  assert.equal(isSolvable([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 14, 0]), false);
});

test('generates solvable, unsolved boards with every tile', () => {
  for (let sample = 0; sample < 200; sample++) {
    const tiles = generatePuzzle();
    assert.deepEqual([...tiles].sort((a, b) => a - b), [0, ...solved.slice(0, -1)]);
    assert.equal(isSolvable(tiles), true);
    assert.equal(isSolved({ tiles }), false);
  }
});
