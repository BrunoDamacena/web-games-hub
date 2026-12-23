import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGame, cycle, deduce, empty, findConflicts, fire, generatePuzzle, ice, isSolved, sizes, undoMove } from '../src/games/fire-and-ice/rules.mjs';

const blank = (size, extra) => createGame({ size, givens: Array(size * size).fill(empty), links: [], ...extra });

test('generates puzzles that can be solved by deduction into a valid board', () => {
  for (const size of sizes) {
    for (let sample = 0; sample < 20; sample++) {
      const puzzle = generatePuzzle(size);
      const cells = deduce(puzzle);
      assert.equal(cells.every(Boolean), true);
      assert.equal(isSolved({ ...puzzle, cells }), true);
      assert.equal(puzzle.givens.includes(empty), true);
      assert.equal(puzzle.links.length > 0, true);
    }
  }
});

test('flags triples, excess symbols and broken connectors', () => {
  const game = blank(6, { links: [{ a: 30, b: 31, same: true }, { a: 33, b: 34, same: false }] });
  game.cells.splice(0, 3, fire, fire, fire);
  assert.deepEqual([...findConflicts(game)], [0, 1, 2]);
  game.cells.fill(empty);
  for (const index of [0, 2, 3, 5]) game.cells[index] = ice;
  assert.deepEqual([...findConflicts(game)], [0, 2, 3, 5]);
  game.cells.fill(empty);
  game.cells.splice(30, 5, fire, ice, empty, ice, ice);
  assert.deepEqual([...findConflicts(game)], [30, 31, 33, 34]);
});

test('flags repeated rows', () => {
  const cells = [fire, ice, fire, ice, fire, ice, fire, ice, ...Array(8).fill(empty)];
  assert.equal(findConflicts({ size: 4, cells, links: [] }).size, 8);
});

test('cycles open cells, keeps givens and undoes moves', () => {
  const givens = Array(16).fill(empty);
  givens[1] = ice;
  const game = blank(4, { givens });
  assert.equal(cycle(game, 1), false);
  cycle(game, 0);
  cycle(game, 0);
  assert.equal(game.cells[0], ice);
  cycle(game, 0);
  assert.equal(game.cells[0], empty);
  assert.equal(undoMove(game), true);
  assert.equal(game.cells[0], ice);
  undoMove(game);
  undoMove(game);
  assert.equal(undoMove(game), false);
  assert.deepEqual(game.cells, givens);
});
