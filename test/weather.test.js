import test from 'node:test';
import assert from 'node:assert/strict';
import { normalise, mapUpstreamError, validateQuery, getWeather, usAqi, aqiCategory, summaryOf } from '../lib/weather.js';
import compare from '../api/compare.js';
import { forecastFixture } from './fixture.js';

const mockRes = () => {
  const r = { headers: {}, code: 0, body: null };
  r.setHeader = (k, v) => { r.headers[k] = v; };
  r.status = (c) => { r.code = c; return r; };
  r.json = (b) => { r.body = b; return r; };
  return r;
};

test('normalise maps WeatherAPI fields to the PRD schema', () => {
  const out = normalise(forecastFixture());
  assert.equal(out.location.name, 'Mumbai');
  assert.equal(out.current.aqi.label, 'Unhealthy');
  assert.equal(out.current.aqi.value, 160); // PM2.5 68.2 -> 160 (worse than PM10 90.1 -> 68)
  assert.equal(out.current.icon.startsWith('https://'), true);
  assert.equal(out.forecast.length, 7);
  assert.equal(out.forecast[0].hours.length, 24);
  assert.equal(out.next24h.length, 24);
  assert.equal(out.next24h[0].time, '14:00');
  assert.equal(out.next24h.at(-1).date, '2026-12-21'); // crosses midnight
  assert.equal(out.score.value >= 300 && out.score.value <= 900, true);
});

test('upstream error codes map to app errors', () => {
  assert.equal(mapUpstreamError(400, 1006).code, 'LOCATION_NOT_FOUND');
  assert.equal(mapUpstreamError(403, 2007).code, 'UPSTREAM_UNAVAILABLE');
  assert.equal(mapUpstreamError(429, 2012).code, 'RATE_LIMITED');
  assert.equal(mapUpstreamError(401, 2006).code, 'INTERNAL');
});

test('query validation rejects empty, long and control-char input', () => {
  assert.throws(() => validateQuery(''), { code: 'INVALID_QUERY' });
  assert.throws(() => validateQuery('x'.repeat(101)), { code: 'INVALID_QUERY' });
  assert.throws(() => validateQuery('Pune\n'.padEnd(6, '\u0001')), { code: 'INVALID_QUERY' });
  assert.equal(validateQuery('  Udupi '), 'Udupi');
});

test('getWeather caches, never sends the key to the client, and maps not-found', async () => {
  process.env.WEATHERAPI_KEY = 'test-key';
  let calls = 0;
  global.fetch = async (url) => {
    calls++;
    assert.match(String(url), /days=7/);
    if (String(url).includes('q=Nowhere')) return { ok: false, status: 400, json: async () => ({ error: { code: 1006, message: 'No matching location found.' } }) };
    return { ok: true, status: 200, json: async () => forecastFixture() };
  };
  const a = await getWeather('Mumbai');
  const b = await getWeather('mumbai');
  assert.equal(calls, 1);
  assert.equal(b.meta.cached, true);
  assert.equal(JSON.stringify(a).includes('test-key'), false);
  await assert.rejects(getWeather('Nowhere'), { code: 'LOCATION_NOT_FOUND' });
});

test('compare returns per-city errors without failing the request', async () => {
  process.env.WEATHERAPI_KEY = 'test-key';
  global.fetch = async (url) => String(url).includes('q=Xyzabc')
    ? { ok: false, status: 400, json: async () => ({ error: { code: 1006 } }) }
    : { ok: true, status: 200, json: async () => forecastFixture() };
  const res = mockRes();
  await compare({ query: { q: 'Durgapur, West Bengal|Bhopal|Xyzabc' } }, res);
  assert.equal(res.code, 200);
  assert.equal(res.body.cities.length, 3);
  assert.equal(typeof res.body.cities[0].summary.score, 'number');
  assert.equal(res.body.cities[2].error.code, 'LOCATION_NOT_FOUND');

  const bad = mockRes();
  await compare({ query: { q: 'Bhopal' } }, bad);
  assert.equal(bad.code, 400);
});

test('plan without 7-day access falls back to 3 days', async () => {
  process.env.WEATHERAPI_KEY = 'test-key';
  const seen = [];
  global.fetch = async (url) => {
    seen.push(new URL(url).searchParams.get('days'));
    if (seen.length === 1) return { ok: false, status: 403, json: async () => ({ error: { code: 2009, message: 'plan' } }) };
    return { ok: true, status: 200, json: async () => forecastFixture() };
  };
  const out = await getWeather('Fallbackville');
  assert.deepEqual(seen, ['7', '3']);
  assert.equal(out.location.name, 'Mumbai');
});

test('key with spaces or quotes is cleaned before use', async () => {
  process.env.WEATHERAPI_KEY = '  "abc123"\n';
  let sent;
  global.fetch = async (url) => { sent = new URL(url).searchParams.get('key'); return { ok: true, status: 200, json: async () => forecastFixture() }; };
  await getWeather('Keytown');
  assert.equal(sent, 'abc123');
});

test('US AQI matches EPA breakpoints', () => {
  assert.equal(usAqi(9.0, null), 50);
  assert.equal(usAqi(35.4, null), 100);
  assert.equal(usAqi(12.0, null), 56);
  assert.equal(usAqi(null, 155), 101);
  assert.equal(usAqi(5, 300), 173); // PM10 dominates
  assert.equal(usAqi(900, null), 500); // capped
  assert.equal(usAqi(null, null), null);
  assert.equal(aqiCategory(157), 'Unhealthy');
  assert.equal(aqiCategory(0), 'Good');
});

test('summary view is compact and flags rain soon', async () => {
  const raw = forecastFixture();
  raw.forecast.forecastday[0].hour[15].chance_of_rain = 80; // 15:00, within 3 h of 14:06
  const s = summaryOf(normalise(raw));
  assert.equal(s.name, 'Mumbai');
  assert.equal(s.aqi, 160);
  assert.deepEqual(s.rainSoon, { time: '15:00', date: '2026-12-20', chance: 80 });
  assert.equal(JSON.stringify(s).length < 600, true);
  const dry = summaryOf(normalise(forecastFixture()));
  assert.equal(dry.rainSoon, null);
});

test('hours carry AQI value, UV and rain amount; Hindi is passed through and cached apart', async () => {
  const out = normalise(forecastFixture());
  assert.equal(typeof out.next24h[0].uv, 'number');
  assert.equal('aqiValue' in out.next24h[0], true);
  process.env.WEATHERAPI_KEY = 'test-key';
  const langs = [];
  global.fetch = async (url) => { langs.push(new URL(url).searchParams.get('lang')); return { ok: true, status: 200, json: async () => forecastFixture() }; };
  await getWeather('Langtown', 'hi');
  await getWeather('Langtown', 'en');
  await getWeather('Langtown', 'fr'); // unknown -> English, served from the English cache
  assert.deepEqual(langs, ['hi', null]);
});
