import test from 'node:test';
import assert from 'node:assert/strict';
import { computeScore, bandFor } from '../lib/score.js';

test('PRD worked example: Mumbai 2 pm scores 720 (Good)', () => {
  const s = computeScore({ feelsC: 31.6, rainChance3h: 9, rainChance6h: 9, precipMm: 0, epaIndex: 4, uv: 4.2, isDay: true,
    windKph: 9, gustKph: 12.7, visKm: 8.2, conditionCode: 1036, alerts: [] });
  assert.equal(s.value, 720);
  assert.equal(s.band, 'good');
  assert.equal(s.capApplied, null);
  assert.deepEqual(s.tips, ['mask']);
});

test('PRD worked example: Bengaluru 7 pm is capped at 599 by 80% rain', () => {
  const s = computeScore({ feelsC: 24, rainChance3h: 80, rainChance6h: 80, precipMm: 0, epaIndex: 1, uv: 0, isDay: false,
    windKph: 22, gustKph: 0, visKm: 4, conditionCode: 1063, alerts: [] });
  assert.equal(s.value, 599);
  assert.equal(s.capApplied, 'rain60');
  assert.equal(s.band, 'fair');
  assert.deepEqual(s.tips, ['umbrella']);
});

test('strictest cap wins: severe alert beats thunder', () => {
  const s = computeScore({ feelsC: 24, rainChance3h: 0, precipMm: 0, epaIndex: 1, uv: 1, isDay: true, windKph: 5, visKm: 10,
    conditionCode: 1087, alerts: [{ severity: 'Extreme' }] });
  assert.equal(s.value, 399);
  assert.equal(s.capApplied, 'alert');
});

test('score stays inside 300-900 and bands cover the range', () => {
  const best = computeScore({ feelsC: 24, rainChance3h: 0, precipMm: 0, epaIndex: 1, uv: 0, isDay: true, windKph: 0, visKm: 20, alerts: [] });
  const worst = computeScore({ feelsC: 50, rainChance3h: 100, precipMm: 3, epaIndex: 6, uv: 12, isDay: true, windKph: 80, visKm: 0, alerts: [] });
  assert.equal(best.value, 900);
  assert.equal(worst.value, 300);
  assert.equal(bandFor(300).band, 'very_poor');
  assert.equal(bandFor(750).band, 'excellent');
});

test('missing AQI is neutral (70), not zero', () => {
  const s = computeScore({ feelsC: 24, rainChance3h: 0, precipMm: 0, uv: 0, isDay: true, windKph: 0, visKm: 10, alerts: [] });
  assert.equal(s.factors.air, 70);
});
