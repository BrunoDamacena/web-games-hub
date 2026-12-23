import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGame, cross, empty, findConflicts, generatePuzzle, isConnected, isSolved, queen, setMark, sizes, solve, tap, undoMove } from '../src/games/royal-gardens/rules.mjs';

test('generates connected regions with exactly one solution', () => {
  for (const size of sizes) {
    for (let sample = 0; sample < 25; sample++) {
      const { regions } = generatePuzzle(size);
      assert.equal(regions.length, size * size);
      assert.equal(new Set(regions).size, size);
      for (let region = 0; region < size; region++) assert.equal(isConnected(regions, size, region), true);
      assert.equal(solve(regions, size).length, 1);
    }
  }
});

test('placing the solution wins', () => {
  const game = createGame(generatePuzzle(6));
  const [solution] = solve(game.regions, game.size);
  solution.forEach((column, row) => {
    assert.equal(isSolved(game), false);
    setMark(game, row * game.size + column, queen);
  });
  assert.equal(findConflicts(game).size, 0);
  assert.equal(isSolved(game), true);
});

test('finds queens sharing a row, column, region or corner', () => {
  const regions = Array.from({ length: 36 }, (_, index) => Math.floor(index / 6));
  regions[20] = 0;
  const conflicts = (...indexes) => {
    const game = createGame({ size: 6, regions });
    for (const index of indexes) setMark(game, index, queen);
    return findConflicts(game).size;
  };
  assert.equal(conflicts(0, 5), 2);
  assert.equal(conflicts(0, 30), 2);
  assert.equal(conflicts(0, 20), 2);
  assert.equal(conflicts(7, 14), 2);
  assert.equal(conflicts(0, 14), 0);
});

test('one tap toggles a cross and only a double tap crowns a queen', () => {
  const game = createGame(generatePuzzle(6));
  tap(game, 0);
  assert.equal(game.marks[0], cross);
  tap(game, 0);
  assert.equal(game.marks[0], empty);
  tap(game, 0);
  tap(game, 0, true);
  assert.equal(game.marks[0], queen);
  undoMove(game);
  assert.equal(game.marks[0], empty);
  tap(game, 0);
  tap(game, 0, true);
  tap(game, 0);
  assert.equal(game.marks[0], empty);
});

test('undo reverses a whole stroke at once', () => {
  const game = createGame(generatePuzzle(6));
  setMark(game, 0, cross);
  setMark(game, 1, cross);
  setMark(game, 2, cross, true);
  assert.equal(undoMove(game), true);
  assert.deepEqual(game.marks.slice(0, 3), [cross, empty, empty]);
  assert.equal(undoMove(game), true);
  assert.equal(undoMove(game), false);
});
