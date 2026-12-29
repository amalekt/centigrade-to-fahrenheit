/**
 * Pure temperature conversion and formatting utilities.
 * Supports Centigrade (°C), Fahrenheit (°F), and Kelvin (K).
 */

export const ABSOLUTE_ZERO_C = -273.15;
export const ABSOLUTE_ZERO_F = -459.67;

export const BENCHMARKS = Object.freeze([
  { id: 'absolute-zero', label: 'Absolute Zero', centigrade: -273.15, note: 'Lowest theoretical temperature' },
  { id: 'crossover', label: 'Scale Crossover', centigrade: -40, note: 'Equal in °C and °F' },
  { id: 'freezing', label: 'Water Freezes', centigrade: 0, note: 'Standard atmospheric pressure' },
  { id: 'room', label: 'Room Temp', centigrade: 20, note: 'Comfortable indoor ambient' },
  { id: 'body', label: 'Human Body', centigrade: 37, note: 'Average core temperature' },
  { id: 'boiling', label: 'Water Boils', centigrade: 100, note: 'At sea level (1 atm)' },
  { id: 'baking', label: 'Moderate Oven', centigrade: 180, note: 'Common baking temperature' }
]);

/**
 * Parses a numeric input string safely.
 * Returns null if the input is empty or not a finite number.
 * @param {string|number} raw
 * @returns {number|null}
 */
export function parseTemperatureInput(raw) {
  if (typeof raw === 'number') {
    return Number.isFinite(raw) ? raw : null;
  }
  if (typeof raw !== 'string') {
    return null;
  }
  const trimmed = raw.trim();
  if (trimmed === '' || trimmed === '-' || trimmed === '+' || trimmed === '.' || trimmed === '-.') {
    return null;
  }
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

/**
 * Converts Centigrade (°C) to Fahrenheit (°F).
 * Formula: °F = (°C × 9/5) + 32
 * @param {number} centigrade
 * @returns {number}
 */
export function centigradeToFahrenheit(centigrade) {
  if (typeof centigrade !== 'number' || !Number.isFinite(centigrade)) {
    throw new TypeError('Centigrade value must be a finite number.');
  }
  return (centigrade * 9) / 5 + 32;
}

/**
 * Converts Fahrenheit (°F) to Centigrade (°C).
 * Formula: °C = (°F − 32) × 5/9
 * @param {number} fahrenheit
 * @returns {number}
 */
export function fahrenheitToCentigrade(fahrenheit) {
  if (typeof fahrenheit !== 'number' || !Number.isFinite(fahrenheit)) {
    throw new TypeError('Fahrenheit value must be a finite number.');
  }
  return ((fahrenheit - 32) * 5) / 9;
}

/**
 * Converts Centigrade (°C) to Kelvin (K).
 * Formula: K = °C + 273.15
 * @param {number} centigrade
 * @returns {number}
 */
export function centigradeToKelvin(centigrade) {
  if (typeof centigrade !== 'number' || !Number.isFinite(centigrade)) {
    throw new TypeError('Centigrade value must be a finite number.');
  }
  return centigrade + 273.15;
}

/**
 * Formats a temperature value cleanly with a given decimal precision,
 * avoiding negative zero ("-0.00").
 * @param {number} value
 * @param {number} [precision=2]
 * @returns {string}
 */
export function formatTemperature(value, precision = 2) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return '—';
  }
  const clampedPrecision = Math.max(0, Math.min(4, Math.trunc(precision)));
  const factor = 10 ** clampedPrecision;
  const rounded = Math.round((value + Number.EPSILON) * factor) / factor;
  const normalized = Object.is(rounded, -0) || rounded === 0 ? 0 : rounded;
  return normalized.toFixed(clampedPrecision);
}

/**
 * Formats an input field value without forcing trailing zeros when exact,
 * capped at the requested precision.
 * @param {number} value
 * @param {number} [precision=2]
 * @returns {string}
 */
export function formatInputNumber(value, precision = 2) {
  const fixed = formatTemperature(value, precision);
  if (fixed === '—') return '';
  if (!fixed.includes('.')) return fixed;
  return fixed.replace(/\.?0+$/, '');
}

/**
 * Returns a human-readable thermal band and visual tone for a Centigrade value.
 * @param {number} centigrade
 * @returns {{ label: string, tone: 'cryogenic'|'freezing'|'cool'|'mild'|'warm'|'hot'|'extreme', gaugePercent: number, belowAbsoluteZero: boolean }}
 */
export function describeTemperature(centigrade) {
  const belowAbsoluteZero = centigrade < ABSOLUTE_ZERO_C - 1e-9;

  // Map -50°C .. 150°C to 0% .. 100% for the primary instrument gauge
  const minGauge = -50;
  const maxGauge = 150;
  const gaugePercent = Math.max(0, Math.min(100, ((centigrade - minGauge) / (maxGauge - minGauge)) * 100));

  if (belowAbsoluteZero) {
    return { label: 'Below Absolute Zero', tone: 'cryogenic', gaugePercent: 0, belowAbsoluteZero: true };
  }
  if (centigrade < -20) {
    return { label: 'Cryogenic / Deep Freeze', tone: 'cryogenic', gaugePercent, belowAbsoluteZero: false };
  }
  if (centigrade <= 0) {
    return { label: 'Freezing', tone: 'freezing', gaugePercent, belowAbsoluteZero: false };
  }
  if (centigrade < 15) {
    return { label: 'Cool', tone: 'cool', gaugePercent, belowAbsoluteZero: false };
  }
  if (centigrade < 27) {
    return { label: 'Comfortable / Mild', tone: 'mild', gaugePercent, belowAbsoluteZero: false };
  }
  if (centigrade < 45) {
    return { label: 'Warm', tone: 'warm', gaugePercent, belowAbsoluteZero: false };
  }
  if (centigrade < 100) {
    return { label: 'Hot', tone: 'hot', gaugePercent, belowAbsoluteZero: false };
  }
  return { label: 'Boiling & Above', tone: 'extreme', gaugePercent, belowAbsoluteZero: false };
}
