import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const box = {};
vm.runInNewContext(readFileSync(new URL('../insights.js', import.meta.url), 'utf8'), { window: box });
const WO = box.WO;
const t = WO.translator('en');

const hour = (time, extra = {}) => ({ time, date: '2026-12-20', temp: 26, feelsLike: 26, rainChance: 0, uv: 3, aqiValue: 40, isDay: true, humidity: 50, windKph: 8, precipMm: 0, ...extra });
const day24 = (extra = () => ({})) => Array.from({ length: 24 }, (_, i) => { const h = (8 + i) % 24; return hour(String(h).padStart(2, '0') + ':00', { isDay: h >= 7 && h <= 17, ...extra(h) }); });

test('every Hindi string has an English twin and placeholders match', () => {
  for (const k of Object.keys(WO.STR.hi)) {
    assert.ok(k in WO.STR.en, `missing en.${k}`);
    const ph = (s) => (s.match(/\{\w+\}/g) || []).sort().join();
    assert.equal(ph(WO.STR.hi[k]), ph(WO.STR.en[k]), `placeholders differ in ${k}`);
  }
  assert.equal(WO.translator('hi')('today'), 'आज');
  assert.equal(WO.translator('hi')('missingKey'), 'missingKey');
});

test('tips: umbrella time, mask, nice day fallback', () => {
  const wet = { current: { aqi: { value: 170 }, feelsLike: 30 }, next24h: day24((h) => (h === 16 ? { rainChance: 70 } : {})) };
  const tw = WO.tips(wet, t, 'en').map((x) => x.text);
  assert.match(tw[0], /around 4 pm/);
  assert.match(tw[1], /mask/);
  const nice = { current: { aqi: { value: 30 }, feelsLike: 26 }, next24h: day24() };
  assert.equal(WO.tips(nice, t, 'en')[0].icon, '🌤️');
});

test('best times avoid rain and pick an allowed window', () => {
  const r = WO.bestTimes(day24((h) => (h >= 8 && h <= 10 ? { rainChance: 90, precipMm: 3 } : {})), 'laundry');
  assert.ok(r.best);
  assert.ok(+r.best.start.slice(0, 2) >= 11 && +r.best.start.slice(0, 2) <= 16);
  const allWet = WO.bestTimes(day24(() => ({ rainChance: 100, precipMm: 5 })), 'walk');
  assert.equal(allWet.best, null);
});

test('rain outlook flags IMD heavy rain and monsoon season', () => {
  const f = [0, 3, 70, 1, 0, 0, 0].map((mm, i) => ({ date: `2026-07-0${i + 1}`, totalPrecipMm: mm, rainChance: mm ? 80 : 0 }));
  const o = WO.rainOutlook(f, 'India', 6);
  assert.equal(o.heavy.level, 'heavy');
  assert.equal(o.rainyDays, 2);
  assert.equal(o.monsoon, true);
  assert.equal(WO.rainOutlook(f.map((d) => ({ ...d, totalPrecipMm: 0 })), 'India', 11).show, false);
});

test('sun position and health groups', () => {
  const s = WO.sunInfo('06:00 AM', '06:00 PM', '2026-12-20 12:00');
  assert.equal(s.frac, 0.5);
  assert.equal(s.up, true);
  assert.equal(s.until, 360);
  assert.equal(WO.sunInfo('bad', '06:00 PM', '2026-12-20 12:00'), null);
  assert.equal(WO.healthGroups(170).find((g) => g.key === 'g_asthma').status, 'h_avoid');
  assert.equal(WO.healthGroups(30).every((g) => g.status === 'h_ok'), true);
});

test('page has exactly one style block and the colour variables are inside it', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.equal(html.match(/<style>/g).length, 1);
  assert.match(html, /<style>\s*:root\{/);
});

test('every language in the menu has a complete translation file', () => {
  const files = new Set(WO.LANGS.filter((l) => l.code !== 'en' && l.code !== 'hi').map((l) => l.file || l.code));
  const ph = (s) => (s.match(/\{\w+\}/g) || []).sort().join();
  for (const f of files) {
    const d = JSON.parse(readFileSync(new URL(`../i18n/${f}.json`, import.meta.url), 'utf8'));
    for (const k of Object.keys(WO.STR.en)) {
      assert.ok(d[k], `${f}: missing ${k}`);
      assert.equal(ph(d[k]), ph(WO.STR.en[k]), `${f}: placeholders differ in ${k}`);
    }
  }
  assert.equal(WO.LANGS.length, 35);
});
