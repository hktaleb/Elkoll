// MODEL (API layer): Open-Meteo, free, no key, CORS enabled.
// The municipality name is turned into coordinates with Open-Meteo's geocoding API.
const STOCKHOLM = { latitude: 59.33, longitude: 18.07 };

async function geocode(municipality) {
  const url =
    "https://geocoding-api.open-meteo.com/v1/search?count=1&language=sv&country_code=SE&name=" +
    encodeURIComponent(municipality);
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Geocoding answered ${response.status}`);
    const hit = (await response.json()).results?.[0];
    if (hit) return { latitude: hit.latitude, longitude: hit.longitude };
  } catch (error) {
    console.warn("Geocoding failed, using Stockholm:", error);
  }
  return STOCKHOLM;
}

export async function fetchCurrentWeather(municipality = "Stockholm") {
  const { latitude, longitude } = await geocode(municipality);
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
    "&current=temperature_2m,wind_speed_10m&timezone=Europe%2FStockholm";
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Weather API answered ${response.status}`);
  }
  const json = await response.json();
  return {
    temperature: json.current.temperature_2m,
    windSpeed: json.current.wind_speed_10m,
  };
}
