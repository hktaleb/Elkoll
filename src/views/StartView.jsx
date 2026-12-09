import PriceChartView from "./PriceChartView.jsx";
import LocationView from "./LocationView.jsx";
import StatusView from "./StatusView.jsx";
import { formatHour, formatHourRange } from "../model/priceUtils.js";

const kr = (value) => (value === null || value === undefined ? "–" : `${value.toFixed(2)} kr/kWh`);

function HourRanking({ title, hours }) {
  return (
    <div className="card">
      <p className="eyebrow">{title}</p>
      <ol className="rank">
        {hours.map((h) => (
          <li key={h.hour}>
            <span>{formatHour(h.hour)}</span>
            <span>{kr(h.sekPerKwh)}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

// VIEW: pure rendering from props.
export default function StartView({
  status, error, isSample, hours, cheapestWindow, extremes, average, current,
  topCheapest, topExpensive, saving, weather, location,
  onSelectMunicipality, onSelectZone, onRetry,
}) {
  const ready = status === "succeeded";

  return (
    <section className="start-page">
      <header className="page-header">
        <p className="eyebrow">ELKOLL / START</p>
        <h1>
          Dagens elpriser
          {isSample && (
            <span className="badge" title="Exempelpriser visas eftersom prisdata inte kunde hämtas.">
              Demodata
            </span>
          )}
        </h1>
      </header>

      <LocationView
        location={location}
        onSelectMunicipality={onSelectMunicipality}
        onSelectZone={onSelectZone}
      />

      <StatusView status={status} error={error} onRetry={onRetry} />

      <div className="col">
        {ready && (
          <>
            <div className="card">
              <h2>Elpris per timme (kr/kWh)</h2>
              <p className="muted small">Inklusive energiskatt och moms. Nätavgift och elbolagets påslag tillkommer.</p>
              <PriceChartView hours={hours} extremes={extremes} />
            </div>

            <div className="card">
              <p className="eyebrow">NYCKELTAL</p>
              <dl className="stats">
                <div>
                  <dt>Just nu</dt>
                  <dd>{kr(current?.sekPerKwh)}</dd>
                </div>
                <div>
                  <dt>Dagens snitt</dt>
                  <dd>{kr(average)}</dd>
                </div>
                <div>
                  <dt>Dyrast ({formatHour(extremes.mostExpensive.hour)})</dt>
                  <dd>{kr(extremes.mostExpensive.sekPerKwh)}</dd>
                </div>
              </dl>
            </div>

            {cheapestWindow && (
              <div className="card suggestion">
                <p className="eyebrow">PRISFÖRSLAG</p>
                <p className="big">
                  Kör tvättmaskinen {formatHourRange(cheapestWindow.startHour, cheapestWindow.endHour)}
                </p>
                <p>
                  Du sparar ungefär {saving === null ? "–" : saving.toFixed(2)} kr per körning
                  jämfört med dagens snittpris.
                </p>
                <p className="muted small">Beräknat på 1 kWh per körning.</p>
              </div>
            )}
          </>
        )}
      </div>

      <div className="col">
        {ready && cheapestWindow && (
          <div className="card">
            <p className="eyebrow">BILLIGASTE FÖNSTRET</p>
            <p className="big">{formatHourRange(cheapestWindow.startHour, cheapestWindow.endHour)}</p>
            <p className="muted">Snitt {cheapestWindow.avg.toFixed(2)} kr/kWh</p>
          </div>
        )}

        {ready && <HourRanking title="DE 5 BILLIGASTE TIMMARNA" hours={topCheapest} />}
        {ready && <HourRanking title="UNDVIK DE 5 DYRASTE TIMMARNA" hours={topExpensive} />}

        <div className="card">
          <p className="eyebrow">VÄDER (Open-Meteo)</p>
          {weather.status === "loading" && <p className="muted">Hämtar väder…</p>}
          {weather.status === "failed" && <p className="error">Kunde inte hämta väder.</p>}
          {weather.status === "succeeded" && (
            <>
              <p>
                {location.municipality}: {weather.current.temperature} °C, vind {weather.current.windSpeed} km/h
              </p>
              <p className="muted small">
                Mycket vind ger ofta lägre elpriser, eftersom vindkraften då producerar mer.
              </p>
            </>
          )}
        </div>
      </div>
      {ready && !isSample && (
        <p className="muted small credit">
          Prisdata: <a href="https://www.elprisetjustnu.se" target="_blank" rel="noreferrer">Elpriset just nu.se</a> (Nord Pool). Energiskatt 36 öre/kWh (Skatteverket) och 25 % moms är tillagda.
        </p>
      )}
    </section>
  );
}
