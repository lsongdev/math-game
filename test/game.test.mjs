import test from 'node:test';
import assert from 'node:assert/strict';
import { generate, points, nextRound } from '../game.mjs';
test('question generation keeps signed arithmetic and exact division', () => {
  const fixture = (...values) => () => values.shift();
  assert.deepEqual(generate(1, fixture(.3, 0, .9)), {text:'1 − 10', answer:-9});
  assert.deepEqual(generate(10, fixture(.9, .999, .999)), {text:'1000000 ÷ 1000', answer:1000});
});
test('reward follows elapsed second bands and the strict unlock threshold', () => {
  assert.deepEqual([0,1000,1001,2001,3001,4001,5001].map(ms => points(true, ms)), [5,5,4,3,2,1,0]);
  assert.equal(points(false,0),0);
  assert.deepEqual([nextRound(4,60), nextRound(4,61), nextRound(10,99)], [1,5,10]);
});
