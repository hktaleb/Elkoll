import { Bar, Cell, ComposedChart, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useT } from "../i18n/language.js";

const CHEAPEST_COLOR = "#2563EB";
const OVER_THRESHOLD_COLOR = "#F59E0B";
const MOST_EXPENSIVE_COLOR = "#DC2626";
const NORMAL_COLOR = "#A0B4DA";
// Dark theme (Prototyp 2.0, "Start – mörkt")
const DARK = { normal: "#3B4F78", axis: "#94A3B8", estimateFill: "#1E293B", likelyCheapFill: "#1E3A8A", labelHalo: "#111A2E" };
// Estimate (tomorrow before the real prices are published): light bars with a dashed outline
const ESTIMATE_FILL = "#EEF2F8";
const ESTIMATE_STROKE = "#94A3B8";
const LIKELY_CHEAP_FILL = "#DBEAFE";
const COMPARE_COLOR = "#7C3AED"; // the day we compare with is drawn as a purple line
const HIGH_WIND_KMH = 20; // wind values from this level are highlighted (more wind, often cheaper power)
const Y_AXIS_WIDTH = 56; // the weather rows below use the same width so they line up with the bars

const pad = (h) => String(h).padStart(2, "0");

// VIEW: the price chart card with threshold line, weather per hour and legend.
// canCompare: show the "Jämför" button (only for today).
// comparing: compareHours is drawn as a line; compareBar and compareSummary are finished parts from the presenter.
// estimate: tomorrow's prices are only an estimate (dashed bars, "Troligen billigast" window).
export default function PriceChartView({
  hours, extremes, threshold, ticks, weatherHours, day, canCompare, estimate, likelyCheap, onSelectDay, dark,
  comparing, compareHours = [], todayLabel, compareLabel, compareBar, compareSummary, onStartCompare, onStopCompare,
}) {
  const t = useT();
  // One row per hour with today's price and (when comparing) the other day's price.
  const data = hours.map((h) => ({
    ...h,
    other: compareHours.find((c) => c.hour === h.hour)?.sekPerKwh,
  }));
  const normalColor = dark ? DARK.normal : NORMAL_COLOR;
  const axisColor = dark ? DARK.axis : "#4B5563";
  const inLikelyCheap = (h) => likelyCheap && h.hour >= likelyCheap.startHour && h.hour < likelyCheap.endHour;
  const colorFor = (h) => {
    if (estimate) return inLikelyCheap(h) ? (dark ? DARK.likelyCheapFill : LIKELY_CHEAP_FILL) : dark ? DARK.estimateFill : ESTIMATE_FILL;
    if (h.hour === extremes.mostExpensive?.hour) return MOST_EXPENSIVE_COLOR;
    if (h.hour === extremes.cheapest?.hour) return CHEAPEST_COLOR;
    if (h.sekPerKwh > threshold) return OVER_THRESHOLD_COLOR;
    return normalColor;
  };
  const weatherAt = (hour) => weatherHours.find((w) => w.hour === hour);

  return (
    <div className={comparing ? "card chart-card comparing" : "card chart-card"}>
      <div className="chart-head">
        <div>
          <h2>{t("Elpris per timme (kr/kWh)")}</h2>
          <p className="muted">{t("Inklusive energiskatt och moms. Nätavgift och elbolagets påslag tillkommer.")}</p>
        </div>
        <div className="chart-controls">
          {canCompare && !comparing && (
            <button type="button" className="btn-secondary btn-compare" onClick={onStartCompare}>
              <span aria-hidden="true">⇄</span> {t("Jämför")}
            </button>
          )}
          {comparing && (
            <button type="button" className="btn-compare btn-stop-compare" onClick={onStopCompare}>
              {t("✕ Avsluta jämförelse")}
            </button>
          )}
          <div className="segmented" role="group" aria-label={t("Välj dag")}>
            <button type="button" className={day === "today" ? "active" : ""} aria-pressed={day === "today"} onClick={() => onSelectDay("today")}>
              {t("Idag")}
            </button>
            <button type="button" className={day === "tomorrow" ? "active" : ""} aria-pressed={day === "tomorrow"} onClick={() => onSelectDay("tomorrow")}>
              {t("Imorgon")}
            </button>
          </div>
        </div>
      </div>

      {comparing && compareBar}

      {/* On small screens the chart and weather rows scroll sideways together so they stay aligned */}
      <div className="chart-scroll">
        <div className="chart-area">
          <ResponsiveContainer>
            <ComposedChart data={data} margin={{ top: 8, right: 0, bottom: 0, left: 0 }} barCategoryGap="12%">
              <XAxis dataKey="hour" tickFormatter={pad} interval={3} tickLine={false} stroke={axisColor} tick={{ fontSize: 14, fill: axisColor }} />
              <YAxis width={Y_AXIS_WIDTH} ticks={ticks} domain={[0, ticks[ticks.length - 1]]} tickLine={false} stroke={axisColor} tick={{ fontSize: 14, fill: axisColor }} />
              <Tooltip
                cursor={{ fill: "rgba(37, 99, 235, 0.08)" }}
                separator=""
                formatter={(v, key) => [
                  `${estimate ? t("ca") + " " : ""}${Number(v).toFixed(2)} kr/kWh`,
                  comparing ? (key === "other" ? compareLabel : t("Idag")) : "",
                ]}
                labelFormatter={(h) => t("Kl {time}", { time: `${pad(h)}:00` })}
              />
              <Bar dataKey="sekPerKwh" isAnimationActive={false}>
                {hours.map((h) => (
                  <Cell
                    key={h.hour}
                    fill={colorFor(h)}
                    stroke={estimate ? (inLikelyCheap(h) ? CHEAPEST_COLOR : ESTIMATE_STROKE) : undefined}
                    strokeWidth={estimate ? 1.5 : 0}
                    strokeDasharray={estimate ? "4 3" : undefined}
                  />
                ))}
              </Bar>
              {comparing && (
                <Line
                  dataKey="other"
                  type="monotone"
                  stroke={COMPARE_COLOR}
                  strokeWidth={3}
                  dot={{ r: 3.5, fill: "#fff", stroke: COMPARE_COLOR, strokeWidth: 2 }}
                  isAnimationActive={false}
                  connectNulls
                />
              )}
              {/* Drawn after the bars so the line and its label stay visible on top */}
              <ReferenceLine
                y={threshold}
                stroke={OVER_THRESHOLD_COLOR}
                strokeDasharray="6 4"
                label={comparing ? undefined : { value: t("Din tröskel {value}", { value: threshold.toFixed(2) }), stroke: dark ? DARK.labelHalo : "#fff", strokeWidth: 4, paintOrder: "stroke", position: "insideBottomRight", offset: 6, fill: dark ? "#F59E0B" : "#B45309", fontSize: 12, fontWeight: 600 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {!comparing && weatherHours.length > 0 && (
          <div className="weather-rows" style={{ "--label-width": `${Y_AXIS_WIDTH}px` }}>
            <span className="weather-label">{t("Vind km/h")}</span>
            {hours.map((h) => {
              const wind = weatherAt(h.hour)?.windSpeed;
              return (
                <span key={h.hour} className={wind >= HIGH_WIND_KMH ? "windy" : ""}>
                  {wind === undefined ? "–" : Math.round(wind)}
                </span>
              );
            })}
            <span className="weather-label">{t("Moln %")}</span>
            {hours.map((h) => {
              const clouds = weatherAt(h.hour)?.cloudCover;
              return <span key={h.hour}>{clouds === undefined ? "–" : Math.round(clouds)}</span>;
            })}
          </div>
        )}
      </div>

      {/* Text legend so the chart does not rely on colour alone */}
      {comparing ? (
        <ul className="legend legend-compare">
          <li><span className="swatch" style={{ background: normalColor }} /> {todayLabel}</li>
          <li><span className="swatch-line" style={{ background: COMPARE_COLOR }} /> {compareLabel}</li>
          <li><span className="swatch" style={{ background: OVER_THRESHOLD_COLOR }} /> {t("Över din tröskel")} ({threshold.toFixed(2)})</li>
        </ul>
      ) : estimate ? (
        <ul className="legend">
          <li><span className="swatch-dashed" /> {t("Uppskattat pris")}</li>
          <li><span className="swatch-dashed cheap" /> {t("Troligen billigast")}</li>
        </ul>
      ) : (
        <ul className="legend">
          <li><span className="dot" style={{ background: CHEAPEST_COLOR }} /> {t("Billigast kl {time}", { time: `${extremes.cheapest?.hour}:00` })}</li>
          <li><span className="dot" style={{ background: OVER_THRESHOLD_COLOR }} /> {t("Över din tröskel")}</li>
          <li><span className="dot" style={{ background: MOST_EXPENSIVE_COLOR }} /> {t("Dyrast kl {time}", { time: `${extremes.mostExpensive?.hour}:00` })}</li>
        </ul>
      )}

      {comparing && compareSummary}
    </div>
  );
}
