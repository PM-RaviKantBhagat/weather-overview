import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { checkRateLimit } from '../lib/weather.js';

// Patterns are built from pieces so this file does not match itself.
const PATTERNS = [
  new RegExp('github' + '_pat_[A-Za-z0-9_]{20,}'),
  new RegExp('gh' + '[pousr]_[A-Za-z0-9]{30,}'),
  new RegExp('[?&]key=[A-Za-z0-9]{16,}'),
  new RegExp('WEATHERAPI_KEY\\s*=\\s*(?!your_key_here)[A-Za-z0-9]{16,}'),
  /\b[0-9a-f]{30,}\b/,
];

function files(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    if (['.git', 'node_modules', '.vercel', 'icons'].includes(d.name) || d.name.startsWith('.env') && d.name !== '.env.example') return [];
    const p = path.join(dir, d.name);
    return d.isDirectory() ? files(p) : [p];
  });
}

test('no API keys or tokens are committed in any project file', () => {
  const root = path.resolve(import.meta.dirname, '..');
  const leaks = [];
  for (const f of files(root)) {
    const text = fs.readFileSync(f, 'utf8');
    for (const re of PATTERNS) if (re.test(text)) leaks.push(`${path.relative(root, f)} matches ${re}`);
  }
  assert.deepEqual(leaks, []);
});

test('the browser page never calls WeatherAPI or holds a key', () => {
  const html = fs.readFileSync(path.resolve(import.meta.dirname, '..', 'index.html'), 'utf8');
  assert.equal(html.includes('api.weatherapi.com'), false);
  assert.equal(/WEATHERAPI_KEY|API_KEY/.test(html), false);
});

test('rate limit allows 60 requests a minute per visitor, then returns 429', () => {
  const req = { headers: { 'x-forwarded-for': '203.0.113.9, 10.0.0.1' } };
  const t0 = 1_000_000;
  for (let i = 0; i < 60; i++) checkRateLimit(req, t0);
  assert.throws(() => checkRateLimit(req, t0 + 1000), (e) => e.code === 'RATE_LIMITED' && e.status === 429 && e.retryAfter === 59);
  assert.doesNotThrow(() => checkRateLimit({ headers: { 'x-forwarded-for': '198.51.100.4' } }, t0 + 1000)); // other visitors unaffected
  assert.doesNotThrow(() => checkRateLimit(req, t0 + 61_000)); // window resets
});
