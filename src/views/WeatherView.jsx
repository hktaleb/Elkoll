import { useT } from "../i18n/language.js";
// Swedish style numbers: −1.4 with a real minus sign.
const num = (value, decimals = 1) => {
  const text = Math.abs(value).toFixed(decimals);
  return value < 0 && Number(text) !== 0 ? `−${text}` : text;
};

// VIEW: weather for the chosen municipality, now (today) or for tomorrow.
// comparing: the wind and cloud rows under the chart are hidden, so the text does not point to them.
export default function WeatherView({ municipality, status, weather, tomorrow, comparing }) {
  const t = useT();
  return (
    <div className="card weather-card">
      <p className="eyebrow">{t("VÄDER (Open-Meteo)")}</p>
      {(status === "loading" || status === "idle") && (
        <>
          <p className="weather-now muted">{t("Hämtar väder från Open-Meteo …")}</p>
          <p className="muted small">{t("Mycket vind ger ofta lägre elpriser, eftersom vindkraften då producerar mer.")}</p>
        </>
      )}
      {status === "failed" && <p className="error">{t("Kunde inte hämta väder.")}</p>}
      {status === "succeeded" && !tomorrow && comparing && (
        <>
          <p className="weather-now">
            {t("{place}: {temp} °C, vind {wind} km/h", { place: municipality, temp: num(weather.temperature), wind: Math.round(weather.windSpeed) })}
          </p>
          <p className="muted small">{t("Mycket vind ger ofta lägre elpriser, eftersom vindkraften då producerar mer.")}</p>
        </>
      )}
      {status === "succeeded" && !tomorrow && !comparing && (
        <>
          <p className="weather-now">
            {t("{place} just nu: {temp} °C, vind {wind} km/h", { place: municipality, temp: num(weather.temperature), wind: Math.round(weather.windSpeed) })}
          </p>
          <p className="muted small">
            {t("Idag {min} till {max} °C. Vind och moln per timme visas under diagrammet – mycket vind ger ofta lägre elpris.", { min: num(weather.minTemperature, 0), max: num(weather.maxTemperature, 0) })}
          </p>
        </>
      )}
      {status === "succeeded" && tomorrow && (
        <>
          <p className="weather-now">
            {t("{place} imorgon: {min} till {max} °C, vind {windMin}–{windMax} km/h", { place: municipality, min: num(tomorrow.min, 0), max: num(tomorrow.max, 0), windMin: tomorrow.windMin, windMax: tomorrow.windMax })}
          </p>
          <p className="muted small">{tomorrow.note}</p>
        </>
      )}
    </div>
  );
}
