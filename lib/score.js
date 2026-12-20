// Sky Credit Score v1.0 — see PRD "Sky Credit Score". Pure functions, no I/O.
export const FORMULA_VERSION = '1.0';

const THUNDER_CODES = new Set([1087, 1273, 1276, 1279, 1282]);
const AQI_SUB = { 1: 100, 2: 80, 3: 55, 4: 30, 5: 10, 6: 0 };

const lerp = (x, x0, x1, y0, y1) => y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);

export function thermal(feelsC) {
  const dist = feelsC < 20 ? 20 - feelsC : feelsC > 27 ? feelsC - 27 : 0;
  return Math.max(0, 100 - 8 * dist);
}

export function rain(maxChance3h, precipMm) {
  const r = 100 - maxChance3h;
  return precipMm > 0.5 ? Math.min(r, 30) : r;
}

// Missing AQI is treated as neutral (70), per PRD risk table.
export const air = (epaIndex) => AQI_SUB[epaIndex] ?? 70;

export function uv(index, isDay) {
  if (!isDay) return 100;
  if (index < 3) return 100;
  if (index < 6) return 80;
  if (index < 8) return 55;
  if (index < 11) return 25;
  return 0;
}

export function wind(windKph, gustKph) {
  const w = Math.max(windKph, gustKph || 0);
  if (w <= 15) return 100;
  if (w <= 30) return lerp(w, 15, 30, 100, 60);
  if (w <= 50) return lerp(w, 30, 50, 60, 20);
  return 0;
}

export function visibility(km) {
  if (km >= 10) return 100;
  if (km >= 5) return lerp(km, 5, 10, 60, 100);
  if (km >= 2) return lerp(km, 2, 5, 20, 60);
  if (km >= 1) return lerp(km, 1, 2, 0, 20);
  return 0;
}

export const BANDS = [
  { min: 750, band: 'excellent', label: 'Excellent', verdict: 'Step out, the sky is on your side' },
  { min: 650, band: 'good', label: 'Good', verdict: 'Good to go, minor trade-offs' },
  { min: 550, band: 'fair', label: 'Fair', verdict: 'Go prepared' },
  { min: 450, band: 'poor', label: 'Poor', verdict: 'Only if you need to' },
  { min: 300, band: 'very_poor', label: 'Very poor', verdict: 'Stay in if you can' },
];

export const bandFor = (value) => BANDS.find((b) => value >= b.min);

/**
 * input: { feelsC, rainChance3h, rainChance6h, precipMm, epaIndex, uv, isDay,
 *          windKph, gustKph, visKm, conditionCode, alerts: [{severity}] }
 */
export function computeScore(input) {
  const f = {
    thermal: thermal(input.feelsC),
    rain: rain(input.rainChance3h, input.precipMm),
    air: air(input.epaIndex),
    uv: uv(input.uv, input.isDay),
    wind: wind(input.windKph, input.gustKph),
    visibility: visibility(input.visKm),
  };
  const w = 0.3 * f.thermal + 0.25 * f.rain + 0.2 * f.air + 0.1 * f.uv + 0.1 * f.wind + 0.05 * f.visibility;
  let value = Math.round(300 + 6 * w);

  // Caps apply last; the strictest one wins.
  let cap = null;
  const severe = (input.alerts || []).some((a) => /severe|extreme/i.test(a.severity || ''));
  const caps = [
    [input.rainChance3h >= 60, 599, 'rain60'],
    [input.rainChance3h >= 85 || input.precipMm > 2, 499, 'rain85'],
    [THUNDER_CODES.has(input.conditionCode), 449, 'thunder'],
    [severe, 399, 'alert'],
  ];
  for (const [hit, max, name] of caps) {
    if (hit && value > max) { value = max; cap = name; }
  }

  const b = bandFor(value);
  for (const k in f) f[k] = Math.round(f[k]);
  return { value, band: b.band, label: b.label, verdict: b.verdict, factors: f, capApplied: cap, tips: tipsFor(input), formulaVersion: FORMULA_VERSION };
}

export function tipsFor(input) {
  const tips = [];
  if ((input.rainChance6h ?? input.rainChance3h) >= 40) tips.push('umbrella');
  if (input.epaIndex >= 4) tips.push('mask');
  if (input.feelsC >= 35) tips.push('water');
  if (input.uv >= 6 && input.isDay) tips.push('sunscreen');
  if (input.feelsC <= 15) tips.push('jacket');
  return tips.slice(0, 2);
}
