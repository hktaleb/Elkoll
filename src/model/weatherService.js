// MODEL (API layer): Open-Meteo, free, no key, CORS enabled.
// The municipality name is turned into coordinates with Open-Meteo's geocoding API.
import { fetchJson } from "./apiService.js";
const STOCKHOLM = { latitude: 59.33, longitude: 18.07 };

async function geocode(municipality) {
  const url =
    "https://geocoding-api.open-meteo.com/v1/search?count=1&language=sv&country_code=SE&name=" +
    encodeURIComponent(municipality);
  try {
    const hit = (await fetchJson(url, "Geocoding")).results?.[0];
    if (hit) return { latitude: hit.latitude, longitude: hit.longitude };
  } catch (error) {
    console.warn("Geocoding failed, using Stockholm:", error);
  }
  return STOCKHOLM;
}

// Returns the current weather, today's min/max temperature and
// wind (km/h) and cloud cover (%) for each hour of today (day 0) and tomorrow (day 1).
export async function fetchCurrentWeather(municipality = "Stockholm") {
  const { latitude, longitude } = await geocode(municipality);
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
    "&current=temperature_2m,wind_speed_10m" +
    "&hourly=wind_speed_10m,cloud_cover" +
    "&daily=temperature_2m_min,temperature_2m_max" +
    "&forecast_days=2&timezone=Europe%2FStockholm";
  const json = await fetchJson(url, "Weather API");
  return {
    temperature: json.current.temperature_2m,
    windSpeed: json.current.wind_speed_10m,
    minTemperature: json.daily.temperature_2m_min[0],
    maxTemperature: json.daily.temperature_2m_max[0],
    tomorrowMin: json.daily.temperature_2m_min[1],
    tomorrowMax: json.daily.temperature_2m_max[1],
    hourly: json.hourly.time.map((time, i) => ({
      day: i < 24 ? 0 : 1,
      hour: Number(time.slice(11, 13)),
      windSpeed: json.hourly.wind_speed_10m[i],
      cloudCover: json.hourly.cloud_cover[i],
    })),
  };
}
