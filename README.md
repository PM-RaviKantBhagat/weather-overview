# Weather Overview

Know the weather before you step out. Free for everyone.

- **Live sky background** that follows local time (morning, afternoon, evening, night) and the weather (sunny, cloudy, foggy, rain, thunderstorm, snow)
- **Air Quality Index** (US AQI 0–500 from PM2.5 and PM10) with a colour scale, health advice and PM2.5, PM10, O₃, NO₂, SO₂, CO levels
- **Weather details**: humidity, dew point, feels like, wind, UV, rain, cloud, visibility, pressure, sunrise/sunset, alerts
- **Next 24 hours** and a **7-day forecast**, hour by hour
- **Compare up to 4 cities** side by side (e.g. Durgapur, Bhopal, Udupi)
- Search with suggestions, "My location", °C/°F, shareable links, auto-refresh every hour

Data from [WeatherAPI.com](https://www.weatherapi.com/). The API key stays on the server; the browser never sees it.

## Project layout

```
index.html        the whole front end (HTML, CSS, JS)
api/weather.js    GET /api/weather?q=Pune          current + AQI + 7-day hourly
api/search.js     GET /api/search?q=Udu            autocomplete (3+ characters)
api/compare.js    GET /api/compare?q=Durgapur, West Bengal|Bhopal|Udupi   2–4 cities
api/health.js     GET /api/health                  checks the key is set
lib/weather.js    WeatherAPI calls, cache, error mapping, normalising
lib/score.js      comfort score helper (computed server-side, not shown in the UI)
test/             node --test suite (no network needed)
```

## Deploy on Vercel

1. Get a new key at <https://www.weatherapi.com/my/> (the old key is public in the prototype, so regenerate it).
2. Put this folder in a GitHub repo, then import it at <https://vercel.com/new>.
3. Before you click Deploy, add an environment variable: name `WEATHERAPI_KEY`, value = your key.
4. Click Deploy. Open `/api/health` on your site: it should say `"keyConfigured": true`.

## Run locally

```
npm test                 # runs the score, adapter and compare tests
npx vercel dev           # serves the site and /api on http://localhost:3000 (needs WEATHERAPI_KEY in .env)
```

## Notes

- Cache: 10 minutes per city (CDN + in-memory), stale copy served up to 6 h if WeatherAPI is down.
- AQI can be missing for some smaller cities; the app shows "Not available".
- If the WeatherAPI plan doesn't allow 7 days, the app falls back to a 3-day forecast automatically.

## Features (v2, Dec 2026)
- English and Hindi (toggle in the header; weather text comes from WeatherAPI in Hindi too)
- Saved cities (on the device), weather alerts banner with what-to-do details
- Today's tips: umbrella timing, mask on bad air, sunscreen, heat and cold
- Best time planner: walk, commute, dry laundry, outdoor play
- AQI health advice per group and the cleanest-air hour
- Rain outlook / monsoon watch with IMD heavy-rain levels
- Sun arc and moon phase
- Share as an image card
- Rain and AQI alerts: web via the service worker, Android via an hourly background check
- Android app (`android/`): WebView shell, home-screen widget, notifications, native share. Build with `android/build.sh`; the signing key is never committed.
