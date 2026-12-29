import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ABSOLUTE_ZERO_C,
  ABSOLUTE_ZERO_F,
  centigradeToFahrenheit,
  fahrenheitToCentigrade,
  centigradeToKelvin,
  formatTemperature,
  formatInputNumber,
  parseTemperatureInput,
  describeTemperature
} from '../converter.js';

test('centigradeToFahrenheit converts standard reference points accurately', () => {
  assert.equal(centigradeToFahrenheit(0), 32);
  assert.equal(centigradeToFahrenheit(100), 212);
  assert.equal(centigradeToFahrenheit(-40), -40);
  assert.equal(centigradeToFahrenheit(20), 68);
  assert.ok(Math.abs(centigradeToFahrenheit(37) - 98.6) < 1e-10);
  assert.ok(Math.abs(centigradeToFahrenheit(ABSOLUTE_ZERO_C) - ABSOLUTE_ZERO_F) < 1e-10);
});

test('fahrenheitToCentigrade is the inverse of centigradeToFahrenheit', () => {
  const samples = [-273.15, -40, 0, 12.5, 20, 37, 100, 250];
  for (const c of samples) {
    const f = centigradeToFahrenheit(c);
    const back = fahrenheitToCentigrade(f);
    assert.ok(Math.abs(back - c) < 1e-10, `Expected ${back} to equal ${c}`);
  }
});

test('centigradeToKelvin converts accurately', () => {
  assert.equal(centigradeToKelvin(0), 273.15);
  assert.ok(Math.abs(centigradeToKelvin(ABSOLUTE_ZERO_C)) < 1e-10);
  assert.ok(Math.abs(centigradeToKelvin(100) - 373.15) < 1e-10);
});

test('conversion functions reject invalid non-finite inputs', () => {
  assert.throws(() => centigradeToFahrenheit(Number.NaN), TypeError);
  assert.throws(() => centigradeToFahrenheit(Number.POSITIVE_INFINITY), TypeError);
  assert.throws(() => fahrenheitToCentigrade('32'), TypeError);
  assert.throws(() => centigradeToKelvin(null), TypeError);
});

test('parseTemperatureInput handles numbers, strings, and incomplete signs', () => {
  assert.equal(parseTemperatureInput('25.5'), 25.5);
  assert.equal(parseTemperatureInput(' -40 '), -40);
  assert.equal(parseTemperatureInput(0), 0);
  assert.equal(parseTemperatureInput(''), null);
  assert.equal(parseTemperatureInput('-'), null);
  assert.equal(parseTemperatureInput('.'), null);
  assert.equal(parseTemperatureInput('abc'), null);
});

test('formatTemperature and formatInputNumber handle precision and avoid -0', () => {
  assert.equal(formatTemperature(-0.0001, 2), '0.00');
  assert.equal(formatTemperature(98.6, 2), '98.60');
  assert.equal(formatTemperature(98.6, 0), '99');
  assert.equal(formatInputNumber(68.0, 2), '68');
  assert.equal(formatInputNumber(98.6, 2), '98.6');
});

test('describeTemperature flags values below absolute zero and classifies bands', () => {
  assert.equal(describeTemperature(-300).belowAbsoluteZero, true);
  assert.equal(describeTemperature(0).tone, 'freezing');
  assert.equal(describeTemperature(21).tone, 'mild');
  assert.equal(describeTemperature(37).tone, 'warm');
  assert.equal(describeTemperature(100).tone, 'extreme');
});
