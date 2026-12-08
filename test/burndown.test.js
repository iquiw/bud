import { test } from 'node:test';
import assert from 'node:assert/strict';

import Day from '../lib/day.js';
import { Burndown, Issue } from '../lib/burndown.js';

function day(y, m, d) {
  return new Day(y, m, d);
}

/*
 *       10月 2017
 * 日 月 火 水 木 金 土
 * 29 30 31
 *       11月 2017
 *           1  2  3  4
 *  5  6  7  8  9 10 11
 */
test('Burndown', () => {
  let issues = [
    Issue.closed(day(2017, 10, 29), day(2017, 10, 31)),
    Issue.closed(day(2017, 10, 30), day(2017, 11, 6)),
    Issue.closed(day(2017, 10, 30), day(2017, 11, 3)),
    Issue.opened(day(2017, 11,  1)),
    Issue.opened(day(2017, 11,  2)),
  ];
  let burndown = new Burndown(issues, { skipHoliday: false });
  let { downs, ups, velocityTotal, velocityClose }
      = burndown.burndown(day(2017, 10, 30), day(2017, 11, 10));

  assert.deepStrictEqual(downs, [3, 2, 3, 4, 3, 2, 2, 2, 2, 2]);
  assert.deepStrictEqual(ups, [0, 1, 1, 1, 2, 3, 3, 3, 3, 3]);
  assert.strictEqual(velocityTotal, - 1 / 9);
  assert.strictEqual(velocityClose, - 3 / 9);
});

test('All open', () => {
  let issues = [
    Issue.opened(day(2017, 10, 29)),
    Issue.opened(day(2017, 10, 30)),
    Issue.opened(day(2017, 11,  1)),
    Issue.opened(day(2017, 11,  2)),
  ];
  let burndown = new Burndown(issues, { skipHoliday: false });
  let { downs, ups, velocityTotal, velocityClose }
      = burndown.burndown(day(2017, 10, 30), day(2017, 11, 2));

  assert.deepStrictEqual(downs, [2, 2, 3, 4]);
  assert.deepStrictEqual(ups, [0, 0, 0, 0]);
  assert.strictEqual(velocityTotal, 2 / 3);
  assert.strictEqual(velocityClose, 0);
});

test('All closed', () => {
  let issues = [
    Issue.closed(day(2017, 10, 29), day(2017, 10, 31)),
    Issue.closed(day(2017, 10, 30), day(2017, 11, 2)),
    Issue.closed(day(2017, 11,  1), day(2017, 11, 6)),
    Issue.closed(day(2017, 11,  2), day(2017, 11, 3)),
  ];
  let burndown = new Burndown(issues, { skipHoliday: false });
  let { downs, ups, velocityTotal, velocityClose }
      = burndown.burndown(day(2017, 10, 30), day(2017, 11, 6));

  assert.deepStrictEqual(downs, [2, 1, 2, 2, 1, 0]);
  assert.deepStrictEqual(ups, [0, 1, 1, 2, 3, 4]);
  assert.strictEqual(velocityTotal, - 2 / 5);
  assert.strictEqual(velocityClose, - 4 / 5);
});

test('All closed before end date', () => {
  let issues = [
    Issue.closed(day(2017, 10, 29), day(2017, 10, 31)),
    Issue.closed(day(2017, 10, 30), day(2017, 11, 6)),
    Issue.closed(day(2017, 10, 30), day(2017, 11, 3)),
    Issue.closed(day(2017, 11,  1), day(2017, 11, 3)),
    Issue.closed(day(2017, 11,  2), day(2017, 11, 3)),
  ];
  let burndown = new Burndown(issues, { skipHoliday: false });
  let { downs, ups, velocityTotal, velocityClose }
      = burndown.burndown(day(2017, 10, 30), day(2017, 11, 10));

  assert.deepStrictEqual(downs, [3, 2, 3, 4, 1, 0, 0, 0, 0, 0]);
  assert.deepStrictEqual(ups,   [0, 1, 1, 1, 4, 5, 5, 5, 5, 5]);
  assert.strictEqual(velocityTotal, - 3 / 5);
  assert.strictEqual(velocityClose, - 5 / 5);
});

test('Disable skipWeekend option', () => {
  let issues = [
    Issue.closed(day(2017, 10, 29), day(2017, 10, 31)),
    Issue.closed(day(2017, 10, 30), day(2017, 11, 6)),
    Issue.opened(day(2017, 11,  1)),
    Issue.opened(day(2017, 11,  2)),
  ];
  let burndown = new Burndown(issues, { skipWeekend: false, skipHoliday: false });
  let { downs, ups, velocityTotal, velocityClose }
      = burndown.burndown(day(2017, 10, 30), day(2017, 11, 10));

  assert.deepStrictEqual(downs, [2, 1, 2, 3, 3, 3, 3, 2, 2, 2, 2, 2]);
  assert.deepStrictEqual(ups, [0, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2]);
  assert.strictEqual(velocityTotal, 0);
  assert.strictEqual(velocityClose, - 2 / 11);
});

test('Specify skippedDays option', () => {
  let issues = [
    Issue.closed(day(2017, 10, 29), day(2017, 10, 31)),
    Issue.closed(day(2017, 10, 30), day(2017, 11, 6)),
    Issue.opened(day(2017, 11,  1)),
    Issue.opened(day(2017, 11,  2)),
  ];
  let burndown = new Burndown(issues, {
    skipHoliday: false,
    skippedDays: [day(2017, 10, 31), day(2017, 11, 6)]
  });
  let { downs, ups, velocityTotal, velocityClose }
      = burndown.burndown(day(2017, 10, 30), day(2017, 11, 10));

  assert.deepStrictEqual(downs, [2, 2, 3, 3, 2, 2, 2, 2]);
  assert.deepStrictEqual(ups, [0, 1, 1, 1, 2, 2, 2, 2]);
  assert.strictEqual(velocityTotal, 0);
  assert.strictEqual(velocityClose, - 2 / 7);
});

test('Specify skippedDays option with skipWeekend disabled', () => {
  let issues = [
    Issue.closed(day(2017, 10, 29), day(2017, 10, 31)),
    Issue.closed(day(2017, 10, 30), day(2017, 11, 6)),
    Issue.opened(day(2017, 11,  1)),
    Issue.opened(day(2017, 11,  2)),
  ];
  let burndown = new Burndown(issues, {
    skipWeekend: false,
    skipHoliday: false,
    skippedDays: [day(2017, 10, 31), day(2017, 11, 3), day(2017, 11, 6)]
  });
  let { downs, ups, velocityTotal, velocityClose }
      = burndown.burndown(day(2017, 10, 30), day(2017, 11, 10));

  assert.deepStrictEqual(downs, [2, 2, 3, 3, 3, 2, 2, 2, 2]);
  assert.deepStrictEqual(ups, [0, 1, 1, 1, 1, 2, 2, 2, 2]);
  assert.strictEqual(velocityTotal, 0);
  assert.strictEqual(velocityClose, - 2 / 8);
});

/*
 *        9月 2019
 * 15 16 17 18 19 20 21
 *    ^
 * 22 23 24 25 26 27 28
 *    ^
 */
test('Holidays skipped by skipHoliday', () => {
  let issues = [
    Issue.closed(day(2019, 9, 15), day(2019, 9, 15)),
    Issue.closed(day(2019, 9, 15), day(2019, 9, 18)),
    Issue.opened(day(2019, 9, 16)),
    Issue.opened(day(2019, 9, 17)),
  ];
  let burndown = new Burndown(issues, {
    skipWeekend: false
  });
  let { downs, ups, velocityTotal, velocityClose }
      = burndown.burndown(day(2019, 9, 15), day(2019, 9, 18));

  assert.deepStrictEqual(downs, [1, 3, 2]);
  assert.deepStrictEqual(ups, [1, 1, 2]);
  assert.strictEqual(velocityTotal, 1 / 2);
  assert.strictEqual(velocityClose, - 1 / 2);
});
