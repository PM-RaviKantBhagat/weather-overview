import { searchPlaces, sendError, checkRateLimit } from '../lib/weather.js';

export default async function handler(req, res) {
  try {
    checkRateLimit(req);
    const results = await searchPlaces(req.query.q);
    res.setHeader('Cache-Control', 'public, s-maxage=86400');
    res.status(200).json({ results });
  } catch (e) {
    sendError(res, e);
  }
}
