import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { loadPrices, loadTomorrowPrices } from "../model/pricesModel.js";
import { loadWeather } from "../model/weatherModel.js";
import { addAppliance, selectAppliance } from "../model/appliancesModel.js";
import { planForAppliance as planFor } from "../model/priceLogicModel.js";
import { showToast } from "../model/authModel.js";
import AppliancesView from "../views/AppliancesView.jsx";
import PageHeaderView from "../views/PageHeaderView.jsx";
import ApplianceListView from "../views/ApplianceListView.jsx";
import BestTimeView from "../views/BestTimeView.jsx";
import AddApplianceView from "../views/AddApplianceView.jsx";
import LogRunPresenter from "./LogRunPresenter.jsx";
import EditAppliancePresenter from "./EditAppliancePresenter.jsx";
import { useT } from "../i18n/language.js";

const pad = (h) => String(h % 24).padStart(2, "0");
const range = (w) => `${pad(w.startHour)}–${pad(w.endHour)}`;
const num = (n) => String(Number(n.toFixed(1)));
const kr = (n) => `${n.toFixed(2)} kr`;
const hoursText = (h, t) => `${num(h)} ${h === 1 ? t("timme") : t("timmar")}`;

// "i natt" / "i morgon" / "i kväll" for a window in the list where tomorrow's hours are 24-47.
function whenText(window, t) {
  if (window.startHour >= 24) return window.startHour < 30 ? t("i natt") : t("i morgon");
  if (window.startHour < 6) return t("i natt");
  return window.startHour >= 18 ? t("i kväll") : "";
}

// PRESENTER: the appliances page for a logged-in user.
export default function AppliancesPresenter() {
  const dispatch = useDispatch();
  const t = useT();
  const appliances = useSelector((state) => state.appliances);
  const prices = useSelector((state) => state.prices);
  const weather = useSelector((state) => state.weather);
  const location = useSelector((state) => state.location);
  const runs = useSelector((state) => state.runs);
  const [loggingId, setLoggingId] = useState(null); // appliance whose "Logga körning" dialog is open
  const [editingId, setEditingId] = useState(null); // appliance whose "Ändra apparat" dialog is open

  useEffect(() => {
    if (prices.status === "idle") {
      dispatch(loadPrices(location.zone));
      dispatch(loadTomorrowPrices(location.zone));
    }
    if (weather.status === "idle") dispatch(loadWeather(location.municipality));
  }, [dispatch, prices.status, weather.status, location.zone, location.municipality]);

  const nowHour = new Date().getHours();
  // The rest of today plus tomorrow (if published); tomorrow's hours are numbered 24-47.
  const upcoming = useMemo(
    () => [
      ...prices.hours.filter((h) => h.hour >= nowHour),
      ...prices.tomorrowHours.map((h) => ({ ...h, hour: h.hour + 24 })),
    ],
    [prices.hours, prices.tomorrowHours, nowHour]
  );

  const rows = appliances.items.map((a) => {
    const plan = planFor(a, upcoming);
    return {
      id: a.id,
      name: a.name,
      power: `${num(a.kw)} kW`,
      runTime: `${num(a.hours)} h`,
      window: plan ? range(plan.best) : null,
      saving: plan ? kr(plan.saving) : null,
      isNew: a.id === appliances.justAddedId,
    };
  });

  // "✓ Loggad" once the appliance has a run logged today.
  const today = new Date().toDateString();
  const loggedToday = (id) =>
    runs.items.some((r) => r.applianceId === id && new Date(r.date).toDateString() === today) ||
    (runs.lastLogged?.applianceId === id && new Date(runs.lastLogged.date).toDateString() === today);
  const loggingAppliance = appliances.items.find((a) => a.id === loggingId);
  const editingAppliance = appliances.items.find((a) => a.id === editingId);

  const selected = appliances.items.find((a) => a.id === appliances.selectedId);
  let detail = null;
  if (selected) {
    const plan = planFor(selected, upcoming);
    if (plan) {
      const tomorrow = plan.best.startHour >= 24;
      const dayHours = tomorrow ? prices.tomorrowHours : prices.hours;
      const max = Math.max(...dayHours.map((h) => h.sekPerKwh));
      const offset = tomorrow ? 24 : 0;
      const windHours = (weather.current?.hourly ?? []).filter(
        (w) => w.day * 24 + w.hour >= plan.best.startHour && w.day * 24 + w.hour < plan.best.endHour
      );
      const wind = windHours.length ? Math.round(windHours.reduce((s, w) => s + w.windSpeed, 0) / windHours.length) : null;
      const when = whenText(plan.best, t);
      detail = {
        name: selected.name,
        window: range(plan.best),
        when,
        info: t("Snitt {price} kr/kWh · {kw} kW i {time}", { price: plan.best.avg.toFixed(2), kw: num(selected.kw), time: hoursText(selected.hours, t) }),
        bars: dayHours.map((h) => ({
          hour: h.hour,
          percent: Math.max(8, (h.sekPerKwh / max) * 100),
          inWindow: h.hour + offset >= plan.best.startHour && h.hour + offset < plan.best.endHour,
        })),
        saving: kr(plan.saving),
        loggedToday: loggedToday(selected.id),
        worstWindow: range(plan.worst),
        windNote:
          wind !== null && wind >= 10
            ? t("Blåsigt {when} ({wind} km/h) – vindkraften håller priset nere.", { when: when || t("under den tiden"), wind })
            : null,
      };
    }
  }

  return (
    <>
    {loggingAppliance && <LogRunPresenter appliance={loggingAppliance} onClose={() => setLoggingId(null)} />}
    {editingAppliance && (
      <EditAppliancePresenter appliance={editingAppliance} upcoming={upcoming} onClose={() => setEditingId(null)} />
    )}
    <AppliancesView
      header={<PageHeaderView crumb={t("ELKOLL / APPARATER")} title={t("Mina apparater")} />}
      list={
        <ApplianceListView
          rows={rows}
          zone={location.zone}
          selectedId={appliances.selectedId}
          status={appliances.status}
          error={appliances.error}
          onSelect={(id) => dispatch(selectAppliance(id))}
          onLogRun={setLoggingId}
        />
      }
      side={
        <>
          {detail && <BestTimeView detail={detail} onLogRun={() => setLoggingId(selected.id)} onEdit={() => setEditingId(selected.id)} />}
          <AddApplianceView
            saving={appliances.saving}
            error={appliances.saveError}
            onSave={async (appliance) => {
              const result = await dispatch(addAppliance(appliance));
              if (!addAppliance.fulfilled.match(result)) return false;
              const plan = planFor(appliance, upcoming);
              dispatch(
                showToast({
                  text: plan ? "✓ {name} tillagd · bästa tid idag {range}" : "✓ {name} tillagd",
                  params: { name: appliance.name, range: plan && range(plan.best) },
                  action: "Ångra",
                  undo: { type: "addedAppliance", id: result.payload },
                })
              );
              return true;
            }}
          />
        </>
      }
    />
    </>
  );
}
