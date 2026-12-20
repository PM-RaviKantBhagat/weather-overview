import { getWeather, sendError, checkRateLimit } from '../lib/weather.js';

export default async function handler(req, res) {
  try {
    checkRateLimit(req);
    const data = await getWeather(req.query.q);
    res.setHeader('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=1200');
    res.status(200).json(data);
  } catch (e) {
    sendError(res, e);
  }
}
