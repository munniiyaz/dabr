import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkNumbers, extractNumbers, toWesternDigits } from '../src/numbers.ts';

test('D46: Arabic-Indic digits and the Arabic decimal mark are read as numbers', () => {
  assert.equal(toWesternDigits('١٢٫٥٠ ريال'), '12.50 ريال');
  assert.deepEqual(extractNumbers('الدانوب بـ ١٢٫٥٠ ريال و٢ لتر'), ['12.5', '2']);
});

test('D46: "12.50" in a reply matches 1250 halalas written as "12.50" in the facts, "180" matches "180.00"', () => {
  assert.ok(checkNumbers('**SAR 12.5** and SAR 180', ['{"total":"12.50","x":"180.00"}']).ok);
});

test('D46: a number not in the facts is caught', () => {
  const r = checkNumbers('Danube is **SAR 148**, about SAR 30 less', ['{"total":"148.00"}']);
  assert.equal(r.ok, false);
  assert.deepEqual(r.unsupported, ['30']);
});

test('D46: numbers from the user\'s own message are allowed', () => {
  assert.ok(checkNumbers('١٠ دجاجات: **SAR 210**', ['{"total":"210.00"}', 'دجاج ١٠حبات']).ok);
});
