// Minimal WeatherAPI forecast.json shaped payload (values from the live Mumbai response on 20 Dec 2026, trimmed).
export function forecastFixture() {
  const hour = (date, h, extra = {}) => ({
    time_epoch: Date.parse(`${date}T${String(h).padStart(2, '0')}:00:00+05:30`) / 1000,
    time: `${date} ${String(h).padStart(2, '0')}:00`,
    temp_c: 25 + (h > 6 && h < 18 ? 6 : 0), feelslike_c: 25, chance_of_rain: 5, wind_kph: 9, gust_kph: 12,
    condition: { text: 'Sunny', icon: '//cdn.weatherapi.com/weather/64x64/day/113.png', code: 1000 },
    is_day: h > 6 && h < 18 ? 1 : 0, uv: 4, vis_km: 10, precip_mm: 0, ...extra,
  });
  const day = (date) => ({
    date,
    day: { maxtemp_c: 33, mintemp_c: 22, daily_chance_of_rain: 9, totalprecip_mm: 0, uv: 5, maxwind_kph: 14, avgvis_km: 10,
      condition: { text: 'Sunny', icon: '//cdn.weatherapi.com/weather/64x64/day/113.png', code: 1000 } },
    astro: { sunrise: '07:05 AM', sunset: '06:05 PM', moon_phase: 'Waxing Crescent' },
    hour: Array.from({ length: 24 }, (_, h) => hour(date, h)),
  });
  return {
    location: { name: 'Mumbai', region: 'Maharashtra', country: 'India', lat: 18.975, lon: 72.826, tz_id: 'Asia/Kolkata',
      localtime_epoch: Date.parse('2026-12-20T14:06:00+05:30') / 1000, localtime: '2026-12-20 14:06' },
    current: { last_updated: '2026-12-20 14:00', temp_c: 31.9, feelslike_c: 31.6, heatindex_c: 31.8, dewpoint_c: 14.3, is_day: 1,
      condition: { text: 'Smoky haze', icon: '//cdn.weatherapi.com/weather/64x64/day/149.png', code: 1036 },
      wind_kph: 9, gust_kph: 12.7, wind_dir: 'W', wind_degree: 269, pressure_mb: 1013, precip_mm: 0, humidity: 34, cloud: 100,
      vis_km: 8.2, uv: 4.2, air_quality: { 'us-epa-index': 4, pm2_5: 68.2, pm10: 90.1 } },
    forecast: { forecastday: ['2026-12-20', '2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26'].map(day) },
    alerts: { alert: [] },
  };
}
