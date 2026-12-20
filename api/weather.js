import { getWeather, summaryOf, sendError, checkRateLimit } from '../lib/weather.js';

export default async function handler(req, res) {
  try {
    checkRateLimit(req);
    const data = await getWeather(req.query.q, req.query.lang);
    res.setHeader('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=1200');
    res.status(200).json(req.query.view === 'summary' ? summaryOf(data) : data);
  } catch (e) {
    sendError(res, e);
  }
}
