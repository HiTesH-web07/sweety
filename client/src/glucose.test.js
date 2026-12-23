import { expect, test } from 'vitest';
import { getStatus } from './glucose.js';

test.each([
  [69, 'Low'],
  [70, 'In range'],
  [140, 'In range'],
  [141, 'Slightly elevated'],
  [180, 'Slightly elevated'],
  [181, 'High'],
])('%i mg/dl is %s', (value, label) => {
  expect(getStatus(value).label).toBe(label);
});
