// WeatherAPI.com adapter: fetch, cache, map errors, normalise. Used by every /api route.
import { computeScore } from './score.js';

const BASE = 'https://api.weatherapi.com/v1/';
const FRESH_MS = 10 * 60 * 1000;
const STALE_MS = 6 * 60 * 60 * 1000;
const TIMEOUT_MS = 4000;

export class AppError extends Error {
  constructor(code, status, message, retryable = false) {
    super(message);
    Object.assign(this, { code, status, retryable });
  }
}

const MESSAGES = {
  INVALID_QUERY: 'Please enter a city, pin code or lat,lon.',
  LOCATION_NOT_FOUND: "We couldn't find that place. Try a nearby city.",
  RATE_LIMITED: 'Too many requests. Try again in a few seconds.',
  UPSTREAM_UNAVAILABLE: 'The weather service is busy. Please try again.',
  INTERNAL: 'Something went wrong on our side. Please try again.',
};
const err = (code, status, retryable) => new AppError(code, status, MESSAGES[code], retryable);

// WeatherAPI error code -> SkyCred error (PRD "Upstream error mapping").
export function mapUpstreamError(httpStatus, code) {
  if (code === 1006) return err('LOCATION_NOT_FOUND', 404, false);
  if (code === 1003) return err('INVALID_QUERY', 400, false);
  if (code === 2012 || httpStatus === 429) return err('RATE_LIMITED', 429, true);
  if ([2007, 2010, 2011].includes(code)) return err('UPSTREAM_UNAVAILABLE', 503, true);
  if ([1002, 1005, 2006, 2008, 2009].includes(code)) return err('INTERNAL', 500, true);
  return err('UPSTREAM_UNAVAILABLE', 503, true);
}

export function validateQuery(q, minLen = 1) {
  const s = typeof q === 'string' ? q.trim() : '';
  // eslint-disable-next-line no-control-regex
  if (s.length < minLen || s.length > 100 || /[\u0000-\u001f]/.test(s)) throw err('INVALID_QUERY', 400, false);
  return s;
}

async function callOnce(method, params) {
  // Pasted keys often carry spaces, line breaks or quotes; strip them.
  const key = (process.env.WEATHERAPI_KEY || '').trim().replace(/^["']+|["']+$/g, '');
  if (!key) throw err('INTERNAL', 500, false);
  const url = `${BASE}${method}?${new URLSearchParams({ key, ...params })}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  const body = await res.json().catch(() => null);
  if (!res.ok || body?.error) {
    // Log the vendor's code and message (never the key) so failures are diagnosable in Vercel logs.
    console.warn(`weatherapi ${method} failed: http ${res.status} code ${body?.error?.code} ${body?.error?.message || ''}`);
    const e = mapUpstreamError(res.status, body?.error?.code);
    e.upstreamCode = body?.error?.code;
    e.retryOnce = res.status >= 500;
    throw e;
  }
  return body;
}

// 1 retry with jitter on network errors and 5xx; never on 4xx.
export async function upstream(method, params) {
  try {
    return await callOnce(method, params);
  } catch (e) {
    const network = !(e instanceof AppError);
    if (!network && !e.retryOnce) throw e;
    await new Promise((r) => setTimeout(r, 200 + Math.random() * 200));
    try {
      return await callOnce(method, params);
    } catch (e2) {
      throw e2 instanceof AppError ? e2 : err('UPSTREAM_UNAVAILABLE', 503, true);
    }
  }
}

// shortcut: per-instance in-memory cache + CDN headers; move to Upstash Redis when traffic needs a shared cache.
const cache = new Map();
const inflight = new Map();

export async function cached(key, freshMs, load) {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < freshMs) return { data: hit.data, cached: true, stale: false };
  if (inflight.has(key)) return inflight.get(key);
  const p = (async () => {
    try {
      const data = await load();
      cache.set(key, { at: Date.now(), data });
      return { data, cached: false, stale: false };
    } catch (e) {
      // Stale-on-error: serve the last copy up to 6 h old, but never mask "not found".
      if (hit && Date.now() - hit.at < STALE_MS && e.code !== 'LOCATION_NOT_FOUND') return { data: hit.data, cached: true, stale: true };
      throw e;
    } finally {
      inflight.delete(key);
    }
  })();
  inflight.set(key, p);
  return p;
}

const AQI_LABELS = ['', 'Good', 'Moderate', 'Unhealthy for sensitive groups', 'Unhealthy', 'Very unhealthy', 'Hazardous'];
const icon = (i) => (i?.startsWith('//') ? `https:${i}` : i);

// US EPA AQI (0-500) from PM2.5 and PM10, using the 2024 EPA breakpoints. AQI = the worse of the two.
const PM25_BP = [[0, 9.0, 0, 50], [9.1, 35.4, 51, 100], [35.5, 55.4, 101, 150], [55.5, 125.4, 151, 200], [125.5, 225.4, 201, 300], [225.5, 325.4, 301, 500]];
const PM10_BP = [[0, 54, 0, 50], [55, 154, 51, 100], [155, 254, 101, 150], [255, 354, 151, 200], [355, 424, 201, 300], [425, 604, 301, 500]];
function subIndex(c, bps) {
  if (c == null || Number.isNaN(c) || c < 0) return null;
  const row = bps.find(([lo, hi]) => c <= hi) || bps.at(-1);
  const [cLo, cHi, iLo, iHi] = row;
  return Math.min(500, Math.round(((iHi - iLo) / (cHi - cLo)) * (Math.min(c, cHi) - cLo) + iLo));
}
export function usAqi(pm25, pm10) {
  const a = subIndex(pm25 == null ? null : Math.floor(pm25 * 10) / 10, PM25_BP);
  const b = subIndex(pm10 == null ? null : Math.floor(pm10), PM10_BP);
  if (a == null && b == null) return null;
  return Math.max(a ?? 0, b ?? 0);
}
export const aqiCategory = (v) => v == null ? null : v <= 50 ? 'Good' : v <= 100 ? 'Moderate' : v <= 150 ? 'Unhealthy for sensitive groups' : v <= 200 ? 'Unhealthy' : v <= 300 ? 'Very unhealthy' : 'Hazardous';

const round1 = (x) => (x == null ? null : Math.round(x * 10) / 10);
const aqiOf = (aq) => {
  const idx = aq?.['us-epa-index'];
  const value = usAqi(aq?.pm2_5, aq?.pm10);
  if (!idx && value == null) return null;
  return {
    value, category: aqiCategory(value), usEpaIndex: idx ?? null, label: idx ? AQI_LABELS[idx] : aqiCategory(value),
    pm25: round1(aq.pm2_5), pm10: round1(aq.pm10), o3: round1(aq.o3), no2: round1(aq.no2), so2: round1(aq.so2), co: round1(aq.co),
  };
};
const maxOf = (arr, f) => Math.max(0, ...arr.map(f));

export function normalise(raw) {
  const { location: L, current: C, forecast, alerts } = raw;
  const days = forecast?.forecastday || [];
  const cut = (t, n) => (t ? String(t).trim().slice(0, n) : null);
  const alertList = (alerts?.alert || []).map((a) => ({
    headline: a.headline || a.event, event: a.event || null, severity: a.severity, effective: a.effective, expires: a.expires,
    areas: cut(a.areas, 200), desc: cut(a.desc, 600), instruction: cut(a.instruction, 400),
  }));

  // Next 24 hours from now, crossing midnight.
  const allHours = days.flatMap((d) => d.hour || []);
  const next = allHours.filter((h) => h.time_epoch > L.localtime_epoch - 3600).slice(0, 24);
  const aqi = aqiOf(C.air_quality);

  const score = computeScore({
    feelsC: C.feelslike_c,
    rainChance3h: maxOf(next.slice(0, 3), (h) => h.chance_of_rain),
    rainChance6h: maxOf(next.slice(0, 6), (h) => h.chance_of_rain),
    precipMm: C.precip_mm,
    epaIndex: aqi?.usEpaIndex,
    uv: C.uv,
    isDay: !!C.is_day,
    windKph: C.wind_kph,
    gustKph: C.gust_kph,
    visKm: C.vis_km,
    conditionCode: C.condition?.code,
    alerts: alertList,
  });

  const hourOut = (h) => ({
    time: h.time.slice(11, 16), date: h.time.slice(0, 10), temp: h.temp_c, feelsLike: h.feelslike_c,
    rainChance: h.chance_of_rain, windKph: h.wind_kph, condition: h.condition?.text, icon: icon(h.condition?.icon),
    aqi: aqiOf(h.air_quality)?.usEpaIndex ?? null, aqiValue: usAqi(h.air_quality?.pm2_5, h.air_quality?.pm10),
    uv: h.uv, precipMm: h.precip_mm, humidity: h.humidity, isDay: !!h.is_day, code: h.condition?.code,
  });

  const forecastOut = days.map((d, i) => {
    // Daily score uses the midday hour (open question in PRD: midday vs worst window).
    const noon = d.hour?.find((h) => h.time.endsWith('12:00')) || d.hour?.[0] || {};
    const midday = (d.hour || []).filter((h) => { const hr = +h.time.slice(11, 13); return hr >= 12 && hr <= 14; });
    const daily = computeScore({
      feelsC: noon.feelslike_c ?? d.day.maxtemp_c,
      rainChance3h: maxOf(midday, (h) => h.chance_of_rain),
      rainChance6h: d.day.daily_chance_of_rain,
      precipMm: noon.precip_mm ?? 0,
      epaIndex: aqiOf(d.day.air_quality)?.usEpaIndex ?? (i === 0 ? aqi?.usEpaIndex : undefined),
      uv: noon.uv ?? d.day.uv,
      isDay: true,
      windKph: noon.wind_kph ?? d.day.maxwind_kph,
      gustKph: noon.gust_kph,
      visKm: noon.vis_km ?? d.day.avgvis_km,
      conditionCode: d.day.condition?.code,
      alerts: [],
    });
    return {
      date: d.date, min: d.day.mintemp_c, max: d.day.maxtemp_c, rainChance: d.day.daily_chance_of_rain,
      totalPrecipMm: d.day.totalprecip_mm, condition: d.day.condition?.text, icon: icon(d.day.condition?.icon),
      score: daily.value, band: daily.band,
      sunrise: d.astro?.sunrise, sunset: d.astro?.sunset, moonPhase: d.astro?.moon_phase,
      moonIllumination: d.astro?.moon_illumination != null ? Number(d.astro.moon_illumination) : null,
      moonrise: d.astro?.moonrise, moonset: d.astro?.moonset, uvMax: d.day.uv,
      hours: (d.hour || []).map(hourOut),
    };
  });

  return {
    location: {
      key: `${L.lat.toFixed(2)},${L.lon.toFixed(2)}`, name: L.name, region: L.region, country: L.country,
      lat: L.lat, lon: L.lon, tz: L.tz_id, localTime: L.localtime,
    },
    score,
    current: {
      temp: C.temp_c, feelsLike: C.feelslike_c, heatIndex: C.heatindex_c, dewPoint: C.dewpoint_c,
      condition: C.condition?.text, conditionCode: C.condition?.code, icon: icon(C.condition?.icon), isDay: !!C.is_day,
      humidity: C.humidity, windKph: C.wind_kph, gustKph: C.gust_kph, windDir: C.wind_dir, windDegree: C.wind_degree,
      uv: C.uv, visKm: C.vis_km, precipMm: C.precip_mm, cloud: C.cloud, pressureMb: C.pressure_mb,
      rainChance3h: maxOf(next.slice(0, 3), (h) => h.chance_of_rain),
      aqi,
    },
    next24h: next.map(hourOut),
    forecast: forecastOut,
    alerts: alertList,
    meta: { updatedAt: C.last_updated, source: 'weatherapi.com', formulaVersion: score.formulaVersion },
  };
}

const API_LANGS = new Set(['hi', 'bn', 'mr', 'ta', 'te', 'bg', 'zh_tw', 'zh_yue', 'zh_cmn', 'zh_wuu', 'zh_hsn', 'cs', 'da', 'nl', 'fi', 'el', 'hu', 'it', 'jv', 'ko', 'pl', 'ro', 'sr', 'si', 'sk', 'sv', 'tr', 'uk', 'vi', 'zu']);

export async function getWeather(q, lang) {
  const query = validateQuery(q);
  // Languages WeatherAPI translates condition text into (and the app offers); anything else stays English.
  const extra = API_LANGS.has(lang) ? { lang } : {};
  const r = await cached(`wx:v1:${extra.lang || 'en'}:${query.toLowerCase()}`, FRESH_MS, async () => {
    try {
      return await upstream('forecast.json', { q: query, days: '7', aqi: 'yes', alerts: 'yes', ...extra });
    } catch (e) {
      // 2009 = plan lacks this resource: fall back to what every plan has (3 days, no alerts).
      if (e.upstreamCode !== 2009) throw e;
      return upstream('forecast.json', { q: query, days: '3', aqi: 'yes', alerts: 'no', ...extra });
    }
  });
  const out = normalise(r.data);
  out.meta.cached = r.cached;
  out.meta.stale = r.stale;
  return out;
}

// Compact view for the Android widget and background alerts: small enough to poll hourly.
export function summaryOf(d) {
  const c = d.current, today = d.forecast[0] || {};
  const soon = d.next24h.slice(0, 3).find((h) => h.rainChance >= 60) || null;
  return {
    name: d.location.name, region: d.location.region, localTime: d.location.localTime,
    temp: c.temp, feelsLike: c.feelsLike, condition: c.condition, isDay: c.isDay,
    high: today.max ?? null, low: today.min ?? null,
    aqi: c.aqi?.value ?? null, aqiLabel: c.aqi?.category ?? null,
    rainSoon: soon ? { time: soon.time, date: soon.date, chance: soon.rainChance } : null,
    alerts: d.alerts.map((a) => a.headline).slice(0, 2),
  };
}

export async function searchPlaces(q) {
  const query = validateQuery(q, 3);
  const r = await cached(`search:v1:${query.toLowerCase()}`, 24 * 60 * 60 * 1000, () => upstream('search.json', { q: query }));
  return r.data.slice(0, 5).map((p) => ({ key: `id:${p.id}`, name: p.name, region: p.region, country: p.country }));
}

// shortcut: per-instance limiter (60 requests/min per IP); move to Upstash Redis for a limit shared across instances.
const RATE_LIMIT = 60, RATE_WINDOW_MS = 60 * 1000;
const hits = new Map();
export function checkRateLimit(req, now = Date.now()) {
  const fwd = req.headers?.['x-forwarded-for'];
  const ip = (Array.isArray(fwd) ? fwd[0] : String(fwd || '')).split(',')[0].trim() || req.headers?.['x-real-ip'] || 'unknown';
  const entry = hits.get(ip);
  if (!entry || now - entry.start >= RATE_WINDOW_MS) { hits.set(ip, { start: now, count: 1 }); return; }
  entry.count += 1;
  if (entry.count > RATE_LIMIT) {
    const e = err('RATE_LIMITED', 429, true);
    e.retryAfter = Math.ceil((entry.start + RATE_WINDOW_MS - now) / 1000);
    throw e;
  }
  if (hits.size > 10000) hits.clear(); // keep memory bounded
}

export function sendError(res, e) {
  const appErr = e instanceof AppError ? e : err('INTERNAL', 500, true);
  if (!(e instanceof AppError)) console.error(e);
  res.setHeader('Cache-Control', 'no-store');
  if (appErr.retryAfter) res.setHeader('Retry-After', String(appErr.retryAfter));
  res.status(appErr.status).json({ error: { code: appErr.code, message: appErr.message, retryable: appErr.retryable } });
}
