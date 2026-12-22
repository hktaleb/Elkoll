import { useDispatch, useSelector } from "react-redux";
import { monthKey, selectMonth } from "../model/runsModel.js";
import SavingsView from "../views/SavingsView.jsx";
import { useT } from "../i18n/language.js";
import PageHeaderView from "../views/PageHeaderView.jsx";
import MonthPickerView from "../views/MonthPickerView.jsx";
import KpiCardView from "../views/KpiCardView.jsx";
import MonthlySavingsView from "../views/MonthlySavingsView.jsx";
import ComparisonView from "../views/ComparisonView.jsx";
import RecentRunsView from "../views/RecentRunsView.jsx";

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
// Swedish definite form for an appliance name, as in the prototype ("Elbil" -> "Elbilen",
// "Torktumlare" -> "Torktumlaren"). Most appliance words are en-words; a few common ett-words get -et.
const ETT_WORDS = /(skåp|element|aggregat|system|bad|kök)$/i;
function definite(name) {
  if (/\s/.test(name.trim())) return name; // several words ("Bosch 500"): keep as typed
  if (/(en|et)$/i.test(name) && !ETT_WORDS.test(name)) return name; // already definite ("Elbilen")
  if (ETT_WORDS.test(name)) return name + "et";
  return /e$/i.test(name) ? name + "n" : name + "en";
}
// 3 -> "03", 23.5 -> "23:30" (a run logged with its own start can begin on the half hour).
const pad = (h) => {
  const hour = String(Math.floor(h) % 24).padStart(2, "0");
  const min = Math.round((h % 1) * 60);
  return min ? `${hour}:${String(min).padStart(2, "0")}` : hour;
};
const kr = (n) => `${Math.round(n)} kr`;
const num = (n) => String(Number(n.toFixed(1)));

// The month `back` months before the month key "yyyy-mm".
function shiftMonth(key, back) {
  const [y, m] = key.split("-").map(Number);
  return monthKey(new Date(y, m - 1 - back, 1));
}
const monthIndex = (key) => Number(key.split("-")[1]) - 1;
const sum = (runs, field) => runs.reduce((s, r) => s + r[field], 0);

// PRESENTER: the savings page for a logged-in user, computed from the logged runs.
export default function SavingsPresenter() {
  const dispatch = useDispatch();
  const t = useT();
  const runs = useSelector((state) => state.runs);
  const zone = useSelector((state) => state.location.zone);
  const household = useSelector((state) => state.household);
  const myUid = useSelector((state) => state.auth.user?.uid);

  const thisMonth = monthKey(new Date());
  const month = runs.month;
  const inMonth = (key) => runs.items.filter((r) => monthKey(new Date(r.date)) === key);
  const current = inMonth(month);
  const previous = inMonth(shiftMonth(month, 1));
  const saved = sum(current, "saved");
  const kwh = sum(current, "kwh");
  const myPrice = kwh > 0 ? sum(current, "paid") / kwh : null;
  const stats = runs.zoneStats;
  const othersPrice = stats && stats.kwh > 0 ? stats.paid / stats.kwh : null;
  const monthName = t.month(monthIndex(month));
  const pastMonth = month !== thisMonth; // an earlier month is chosen in the month picker

  // The household: what each member saved this month ("Du 121 · Saga 52 · Omar 30 kr").
  const monthSavings = household.savings[month] ?? {};
  const shares = household.members.map((m) => ({
    name: m.uid === myUid ? t("Du") : m.name.split(" ")[0],
    value: Math.max(0, m.uid === myUid ? saved : monthSavings[m.uid] ?? 0),
    color: m.color,
  }));
  const householdTotal = shares.reduce((s, m) => s + m.value, 0);
  const householdKpi =
    household.members.length > 1 ? (
      <KpiCardView
        label={t("Hushållet har sparat")}
        value={kr(householdTotal)}
        note={shares.map((m, i) => `${m.name} ${Math.round(m.value)}${i === shares.length - 1 ? " kr" : ""}`).join(" · ")}
        split={householdTotal > 0 ? shares : null}
      />
    ) : (
      <KpiCardView label={t("Hushållet har sparat")} value={kr(saved)} note={t("Bjud in hushållet under Inställningar.")} />
    );

  // Key figures
  const diff = saved - sum(previous, "saved");
  const kpis = (
    <>
      <KpiCardView
        label={t("Du har sparat i {month}", { month: monthName })}
        value={kr(saved)}
        note={
          current.length === 0
            ? t("Logga körningar för att se din besparing")
            : t("{amount} jämfört med {month}", { amount: `${diff >= 0 ? "+" : "−"}${kr(Math.abs(diff))}`, month: t.month(monthIndex(shiftMonth(month, 1))) })
        }
        noteTone={current.length > 0 && diff >= 0 ? "good" : null}
      />
      {householdKpi}
      <KpiCardView
        label={t("Loggade körningar")}
        value={String(current.length)}
        note={t("varav {count} i billigaste fönstret", { count: current.filter((r) => r.inCheapest).length })}
      />
      <KpiCardView
        label={t("Ditt snittpris")}
        value={myPrice === null ? "–" : `${myPrice.toFixed(2)} kr/kWh`}
        note={t("Snitt i {zone}: {price}", { zone, price: othersPrice === null ? "–" : `${othersPrice.toFixed(2)} kr/kWh` })}
      />
    </>
  );

  // Saved per month: the last five months; the chosen month is highlighted
  const months = [4, 3, 2, 1, 0].map((back) => {
    const key = shiftMonth(thisMonth, back);
    const label = cap(t.shortMonth(monthIndex(key))) + (key === thisMonth ? ` (${t("hittills")})` : "");
    return { key, label, value: sum(inMonth(key), "saved"), current: key === month };
  });

  // Comparison with others in the same price area
  let headline = t("Inte tillräckligt med data än");
  if (myPrice !== null && othersPrice !== null) {
    const pct = Math.round(((othersPrice - myPrice) / othersPrice) * 100);
    headline = t(pct >= 0 ? "Du betalar {percent} % mindre per kWh" : "Du betalar {percent} % mer per kWh", { percent: Math.abs(pct) });
  } else if (myPrice === null) {
    headline = t("Logga körningar för att jämföra dig med andra");
  }
  const byAppliance = {};
  current.forEach((r) => (byAppliance[r.name] = (byAppliance[r.name] ?? 0) + r.saved));
  const top = Object.entries(byAppliance).sort((a, b) => b[1] - a[1])[0];
  const tip =
    top && saved > 0
      ? t(pastMonth ? "{name} stod för {percent} % av din besparing i {month}." : "{name} står för {percent} % av din besparing i {month}.", { name: t.lang === "sv" ? cap(definite(top[0])) : cap(top[0]), percent: Math.round((top[1] / saved) * 100), month: monthName })
      : null;

  // Latest runs (this month), or all runs of an earlier month that was chosen
  const rows = (pastMonth ? current : runs.items).map((r) => {
    const d = new Date(r.date);
    return {
      id: r.id,
      date: t.dayMonth(d),
      name: r.name,
      time: `${pad(r.startHour)}–${pad(r.endHour)}`,
      kwh: `${num(r.kwh)} kWh`,
      paid: `${r.paid.toFixed(2)} kr`,
      saved: `${r.saved.toFixed(2)} kr`,
    };
  });

  const pickerMonths = [2, 1, 0].map((back) => {
    const key = shiftMonth(thisMonth, back);
    return { key, label: cap(t.month(monthIndex(key))) };
  });

  return (
    <SavingsView
      header={<PageHeaderView crumb={t("ELKOLL / BESPARING")} title={t("Din besparing")} />}
      monthPicker={<MonthPickerView months={pickerMonths} selected={month} onSelect={(key) => dispatch(selectMonth(key))} />}
      kpis={kpis}
      chart={<MonthlySavingsView months={months} empty={runs.items.length === 0} />}
      comparison={
        <ComparisonView
          zone={zone}
          headline={headline}
          you={myPrice}
          others={othersPrice}
          maxPrice={Math.max(myPrice ?? 0, othersPrice ?? 0) * 1.4}
          liveText={stats ? t("Live · baserat på {count} användare i {zone}", { count: stats.users, zone }) : null}
          tip={tip}
        />
      }
      recent={
        <RecentRunsView
          title={pastMonth ? t("Körningar i {month}", { month: monthName }) : t("Senaste körningar")}
          rows={rows}
          failed={runs.status === "failed"}
          emptyText={pastMonth ? t("Du loggade inga körningar i {month}.", { month: monthName }) : null}
        />
      }
    />
  );
}
