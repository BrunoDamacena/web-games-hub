import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findHint as elementHint } from '../src/games/fire-and-ice/hint.mjs';
import * as elements from '../src/games/fire-and-ice/rules.mjs';
import { findHint as gardenHint } from '../src/games/royal-gardens/hint.mjs';
import * as gardens from '../src/games/royal-gardens/rules.mjs';

test('fire and ice hints alone solve every size', () => {
  for (const size of elements.sizes) {
    for (let sample = 0; sample < 10; sample++) {
      const game = elements.createGame(elements.generatePuzzle(size));
      for (let step = 0; !elements.isSolved(game); step++) {
        assert.ok(step < size * size);
        const { index, value } = elementHint(game);
        assert.equal(elements.setCell(game, index, value), true);
      }
    }
  }
});

test('fire and ice hints point at a mistake first', () => {
  const game = elements.createGame(elements.generatePuzzle(6));
  const { index, value } = elementHint(game);
  elements.setCell(game, index, 3 - value);
  assert.deepEqual([elementHint(game).index, elementHint(game).value], [index, value]);
});

test('garden hints alone solve every size', () => {
  for (const size of gardens.sizes) {
    for (let sample = 0; sample < 10; sample++) {
      const game = gardens.createGame(gardens.generatePuzzle(size));
      for (let step = 0; !gardens.isSolved(game); step++) {
        assert.ok(step < size * size);
        const { index, value } = gardenHint(game);
        assert.equal(gardens.setMark(game, index, value), true);
        assert.equal(gardens.findConflicts(game).size, 0);
      }
    }
  }
});

test('garden hints undo wrong marks before anything else', () => {
  const game = gardens.createGame(gardens.generatePuzzle(6));
  const [solution] = gardens.solve(game.regions, 6);
  gardens.setMark(game, solution[0], gardens.cross);
  assert.equal(gardenHint(game).index, solution[0]);
  assert.equal(gardenHint(game).value, gardens.empty);
  gardens.setMark(game, solution[0], gardens.empty);
  const wrong = (solution[0] + 1) % 6;
  gardens.setMark(game, wrong, gardens.queen);
  assert.equal(gardenHint(game).index, wrong);
  assert.equal(gardenHint(game).value, gardens.empty);
});
