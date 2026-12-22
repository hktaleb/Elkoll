import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { loadYesterdayPrices } from "../model/pricesModel.js";
import { clearLogError, logRun } from "../model/runsModel.js";
import { cheapestAndWorstStart, runCost } from "../model/priceLogicModel.js";
import LogRunDialogView from "../views/LogRunDialogView.jsx";
import { useT } from "../i18n/language.js";

const pad = (n) => String(n).padStart(2, "0");
const clock = (min) => `${pad(Math.floor(min / 60) % 24)}:${pad(min % 60)}`; // 1080 -> "18:00"
const kr = (n) => `${n.toFixed(2)} kr`;
const num = (n) => String(Number(n.toFixed(1)));
const durationText = (min) => `${Math.floor(min / 60)} h ${min % 60} min`;

// Every half hour of the day as a start time.
const START_OPTIONS = Array.from({ length: 48 }, (_, i) => ({ value: i * 30, label: clock(i * 30) }));

// "0 h 47 min", "47 min", "1 h", "1,5" (hours) -> minutes, or null if it cannot be read.
function parseDuration(text) {
  const t = text.trim().toLowerCase().replace(",", ".");
  const h = t.match(/(\d+(?:\.\d+)?)\s*(h|tim)/);
  const m = t.match(/(\d+)\s*m/);
  let minutes = null;
  if (h || m) minutes = (h ? Number(h[1]) * 60 : 0) + (m ? Number(m[1]) : 0);
  else if (/^\d+(\.\d+)?$/.test(t)) minutes = Number(t) * 60;
  return minutes && minutes > 0 ? Math.round(minutes) : null;
}

// PRESENTER: the "Logga körning" dialog for one appliance.
export default function LogRunPresenter({ appliance, onClose }) {
  const dispatch = useDispatch();
  const t = useT();
  const prices = useSelector((state) => state.prices);
  const zone = useSelector((state) => state.location.zone);
  const threshold = useSelector((state) => state.settings.threshold);
  const { logging, logError } = useSelector((state) => state.runs);

  const [day, setDay] = useState("today");
  const [option, setOption] = useState("best");
  const [start, setStart] = useState(Math.min(new Date().getHours(), 23) * 60);
  const [duration, setDuration] = useState(durationText(Math.round(appliance.hours * 60)));

  useEffect(() => {
    dispatch(clearLogError());
  }, [dispatch]);
  useEffect(() => {
    if (day === "yesterday" && prices.yesterdayHours.length === 0) dispatch(loadYesterdayPrices(zone));
  }, [dispatch, day, zone, prices.yesterdayHours.length]);

  const dayHours = day === "today" ? prices.hours : prices.yesterdayHours;
  const haveprices = dayHours.length > 0;

  // Best option: the cheapest start for the appliance's normal run time.
  const normalMin = Math.round(appliance.hours * 60);
  const normal = haveprices ? cheapestAndWorstStart(dayHours, appliance.kw, normalMin) : null;
  const bestStart = normal?.best.startHour * 60;
  const best = normal && {
    range: `${clock(bestStart)}–${clock(bestStart + normalMin)}`,
    info: t("Kostar {cost} · sparar {saving}", { cost: kr(normal.best.cost), saving: kr(normal.worst.cost - normal.best.cost) }),
  };

  // Own start and length.
  const parsed = parseDuration(duration);
  const customMin = parsed ? Math.min(parsed, 24 * 60 - start) : null; // a run ends at midnight at the latest
  const custom =
    option === "custom" && customMin && haveprices
      ? (() => {
          const cost = runCost(dayHours, appliance.kw, start, customMin);
          const range = cheapestAndWorstStart(dayHours, appliance.kw, customMin);
          const avg = cost / (appliance.kw * (customMin / 60));
          return { cost, cheapest: range.best, worst: range.worst, overThreshold: avg > threshold };
        })()
      : null;
  const warning = custom?.overThreshold
    ? {
        title: t("{range} ligger över din tröskel ({threshold} kr/kWh)", { range: `${clock(start)}–${clock(start + customMin)}`, threshold: threshold.toFixed(2) }),
        text: t("Körningen kostar {cost} – {extra} mer än om den startat kl {time}.", { cost: kr(custom.cost), extra: kr(custom.cost - custom.cheapest.cost), time: `${pad(custom.cheapest.startHour)}:00` }),
      }
    : null;

  function submit() {
    if (!haveprices) return;
    const date = new Date();
    if (day === "yesterday") date.setDate(date.getDate() - 1);
    const runStart = option === "best" ? bestStart : start;
    const runMin = option === "best" ? normalMin : customMin;
    if (!runMin) return;
    const paid = option === "best" ? normal.best.cost : custom.cost;
    const worst = option === "best" ? normal.worst.cost : custom.worst.cost;
    const cheapest = option === "best" ? normal.best.cost : custom.cheapest.cost;
    date.setHours(Math.floor(runStart / 60), runStart % 60, 0, 0);
    const range = `${clock(runStart)}–${clock(runStart + runMin)}`;
    dispatch(
      logRun({
        name: appliance.name,
        applianceId: appliance.id,
        date: date.getTime(),
        startHour: runStart / 60,
        endHour: (runStart + runMin) / 60,
        kwh: appliance.kw * (runMin / 60),
        paid,
        saved: Math.max(0, worst - paid),
        inCheapest: paid <= cheapest + 0.005,
        toast:
          option === "best"
            ? { text: "✓ Körning loggad: {name} {range} · du sparade {amount}", params: { name: appliance.name, range, amount: kr(worst - paid) } }
            : { text: "✓ Körning loggad: {name} {range} · kostade {amount}", params: { name: appliance.name, range, amount: kr(paid) } },
      })
    ).then((result) => {
      if (logRun.fulfilled.match(result)) onClose();
    });
  }

  return (
    <LogRunDialogView
      applianceLabel={`${appliance.name} · ${num(appliance.kw)} kW`}
      day={day}
      option={option}
      best={best}
      startOptions={START_OPTIONS}
      start={start}
      duration={duration}
      durationError={option === "custom" && !parsed ? "Skriv t.ex. 0 h 47 min" : null}
      warning={warning}
      busy={logging}
      error={logError ?? (day === "yesterday" && !haveprices ? t("Hämtar gårdagens priser …") : null)}
      submitLabel={warning ? t("Logga ändå") : t("Logga körning")}
      onDay={setDay}
      onOption={setOption}
      onStart={setStart}
      onDuration={setDuration}
      onSubmit={submit}
      onClose={onClose}
    />
  );
}
