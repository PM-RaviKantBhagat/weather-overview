import { getWeather, sendError, AppError, checkRateLimit } from '../lib/weather.js';

export default async function handler(req, res) {
  try {
    checkRateLimit(req);
    const list = String(req.query.q || '').split('|').map((s) => s.trim()).filter(Boolean);
    if (list.length < 2 || list.length > 4) throw new AppError('INVALID_QUERY', 400, 'Add 2 to 4 cities to compare.');
    // One failing city must not fail the whole request.
    const settled = await Promise.allSettled(list.map((q) => getWeather(q, req.query.lang)));
    const cities = settled.map((r, i) => {
      if (r.status === 'rejected') {
        const e = r.reason instanceof AppError ? r.reason : new AppError('INTERNAL', 500, 'Something went wrong.', true);
        return { query: list[i], error: { code: e.code, message: e.message, retryable: e.retryable } };
      }
      const { location, score, current, forecast } = r.value;
      return {
        query: list[i], location,
        summary: {
          score: score.value, band: score.band, label: score.label, temp: current.temp, feelsLike: current.feelsLike,
          aqi: current.aqi?.value ?? null, aqiLabel: current.aqi?.category ?? null, humidity: current.humidity,
          rainChance3h: current.rainChance3h, windKph: current.windKph, uv: current.uv, condition: current.condition,
          icon: current.icon, isDay: current.isDay, conditionCode: current.conditionCode, sunrise: forecast[0]?.sunrise, sunset: forecast[0]?.sunset,
        },
      };
    });
    res.setHeader('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=1200');
    res.status(200).json({ cities, meta: { updatedAt: new Date().toISOString() } });
  } catch (e) {
    sendError(res, e);
  }
}
