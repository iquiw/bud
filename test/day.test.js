import { test } from 'node:test';
import assert from 'node:assert/strict';

import Day from '../lib/day.js';

test('toDate() returns Date instance of the day', () => {
  const day = new Day(2019, 9, 11);
  const date = day.toDate();

  assert.strictEqual(date.constructor.name, 'Date');
  assert.strictEqual(date.getFullYear(), 2019);
  assert.strictEqual(date.getMonth(), 8);
  assert.strictEqual(date.getDate(), 11);
});
