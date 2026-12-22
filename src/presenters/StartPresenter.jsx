import { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  chooseCompare,
  loadComparePrices,
  loadLastYearTomorrow,
  loadPrices,
  loadTomorrowPrices,
  selectDay,
  setNotifyWhenPublished,
  startCompare,
  stopCompare,
} from "../model/pricesModel.js";
import {
  FIRST_PRICE_DATE,
  capitalize,
  compareDate,
  fromIsoDate,
  monthGrid,
} from "../model/dateModel.js";
import { loadWeather } from "../model/weatherModel.js";
import { showToast } from "../model/authModel.js";
import { resolveTheme } from "../model/themeModel.js";
import {
  averagePrice,
  chartTicks,
  estimateTomorrow,
  findCheapestWindow,
  findExtremes,
  formatHourRange,
  nextCheapestWindow,
  nextPriceChange,
  percentFromAverage,
  priceAtHour,
} from "../model/priceLogicModel.js";
import { saveLocation, selectMunicipality, selectZone } from "../model/locationModel.js";
import { MUNICIPALITY_NAMES, ZONE_LABELS, findMunicipality } from "../model/municipalitiesModel.js";
import { useT } from "../i18n/language.js";
import StartView from "../views/StartView.jsx";
import PageHeaderView from "../views/PageHeaderView.jsx";
import LocationView from "../views/LocationView.jsx";
import StatusView from "../views/StatusView.jsx";
import PriceChartView from "../views/PriceChartView.jsx";
import CheapestWindowView from "../views/CheapestWindowView.jsx";
import WeatherView from "../views/WeatherView.jsx";
import CurrentPriceView from "../views/CurrentPriceView.jsx";
import PriceChartLoadingView from "../views/PriceChartLoadingView.jsx";
import LoadingStatusView from "../views/LoadingStatusView.jsx";
import EstimateNoticeView from "../views/EstimateNoticeView.jsx";
import CompareChipsView from "../views/CompareChipsView.jsx";
import CompareSummaryView from "../views/CompareSummaryView.jsx";
import DatePickerView from "../views/DatePickerView.jsx";

const pad = (h) => String(h % 24).padStart(2, "0");
const dashRange = (start, end) => `${pad(start)}–${pad(end)}`;
const PUBLISH_CHECK_MS = 5 * 60 * 1000; // look for tomorrow's prices every 5 minutes when asked to

// "i natt" / "i morgon" / "i kväll" for a window from nextCheapestWindow (tomorrow = hour 24+).
function whenText(window, t) {
  const range = dashRange(window.startHour, window.endHour);
  if (window.startHour >= 24) return `${range} ${window.startHour < 30 ? t("i natt") : t("i morgon")}`;
  return window.startHour >= 18 ? `${range} ${t("i kväll")}` : range;
}

// The quick choices in "Jämför med:" (the date picker comes later).
const COMPARE_CHOICES = [
  { id: "yesterday", text: "Igår" },
  { id: "week", text: "Förra veckan" },
  { id: "month", text: "En månad sedan" },
];

const avgWind = (hours) => (hours.length ? hours.reduce((s, w) => s + w.windSpeed, 0) / hours.length : 0);

// Weather text for tomorrow (temperature, wind range and what the wind means for the price).
function tomorrowWeather(weather, t) {
  const today = weather.hourly.filter((w) => w.day === 0);
  const tomorrow = weather.hourly.filter((w) => w.day === 1);
  if (tomorrow.length === 0) return null;
  const winds = tomorrow.map((w) => Math.round(w.windSpeed));
  const windMin = Math.min(...winds);
  const more = avgWind(tomorrow) > avgWind(today);
  let note = more
    ? t("Mer vind imorgon än idag – det brukar ge lägre elpris. Se vind per timme under diagrammet.")
    : t("Mindre vind imorgon än idag – det brukar ge högre elpris. Se vind per timme under diagrammet.");
  if (windMin >= 15) note = t("Blåsigt hela dygnet imorgon – därför ligger priset lägre än idag. Se vind per timme under diagrammet.");
  return { min: weather.tomorrowMin, max: weather.tomorrowMax, windMin, windMax: Math.max(...winds), note };
}

// PRESENTER: reads state, triggers loading, derives view data and places the views.
export default function StartPresenter() {
  const dispatch = useDispatch();
  const t = useT();
  const prices = useSelector((state) => state.prices);
  const weather = useSelector((state) => state.weather);
  const location = useSelector((state) => state.location);
  const threshold = useSelector((state) => state.settings.threshold);
  const dark = useSelector((state) => resolveTheme(state.settings.theme) === "dark");

  // Reload prices when the zone changes, and weather when the municipality changes.
  useEffect(() => {
    dispatch(loadPrices(location.zone));
    dispatch(loadTomorrowPrices(location.zone));
  }, [dispatch, location.zone]);
  useEffect(() => {
    dispatch(loadWeather(location.municipality));
  }, [dispatch, location.municipality]);

  const tomorrowPublished = prices.tomorrowHours.length > 0;
  const showTomorrow = prices.day === "tomorrow";
  const estimating = showTomorrow && prices.tomorrowChecked && !tomorrowPublished;

  // Base for the estimate: the same date last year (only fetched when needed).
  useEffect(() => {
    if (estimating) dispatch(loadLastYearTomorrow(location.zone));
  }, [dispatch, estimating, location.zone]);

  // "Säg till när priserna släpps": check now and then, and tell the user when they are out.
  useEffect(() => {
    if (!prices.notifyWhenPublished) return undefined;
    if (tomorrowPublished) {
      dispatch(setNotifyWhenPublished(false));
      dispatch(showToast("Morgondagens elpriser är här."));
      return undefined;
    }
    const timer = setInterval(() => dispatch(loadTomorrowPrices(location.zone)), PUBLISH_CHECK_MS);
    return () => clearInterval(timer);
  }, [dispatch, prices.notifyWhenPublished, tomorrowPublished, location.zone]);

  // Comparing: load the other day's prices when the choice or the zone changes.
  const compare = prices.compare;
  // The calendar is only UI state, so it lives in the presenter: open or not, and which month it shows.
  const [pickerMonth, setPickerMonth] = useState(null); // { year, month } while open, else null
  const closePicker = useCallback(() => setPickerMonth(null), []);
  const compareIso = compare.date ?? compareDate(compare.choice);
  useEffect(() => {
    if (compare.active) dispatch(loadComparePrices({ zone: location.zone, date: compareIso }));
  }, [dispatch, compare.active, compareIso, location.zone]);

  const nowHour = new Date().getHours();
  const average = useMemo(() => averagePrice(prices.hours), [prices.hours]);
  const todayWeather = weather.current?.hourly.filter((w) => w.day === 0) ?? [];
  const tomorrowWeatherHours = weather.current?.hourly.filter((w) => w.day === 1) ?? [];

  const estimate = useMemo(
    () => (estimating ? estimateTomorrow(prices.lastYearHours, average, avgWind(todayWeather), avgWind(tomorrowWeatherHours)) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [estimating, prices.lastYearHours, average, weather.current]
  );

  // The hours shown in the chart: today, tomorrow's real prices, or tomorrow's estimate.
  const shownHours = !showTomorrow ? prices.hours : tomorrowPublished ? prices.tomorrowHours : estimate;
  const cheapestWindow = useMemo(() => findCheapestWindow(shownHours, 2), [shownHours]);
  const extremes = useMemo(() => findExtremes(shownHours), [shownHours]);
  const comparing = compare.active && !showTomorrow;
  const ticks = useMemo(
    () => chartTicks(comparing ? shownHours.concat(compare.hours) : shownHours),
    [comparing, shownHours, compare.hours]
  );
  const current = useMemo(() => priceAtHour(prices.hours, nowHour), [prices.hours, nowHour]);
  const change = useMemo(() => nextPriceChange(prices.hours, nowHour, average), [prices.hours, nowHour, average]);
  const upcomingWindow = useMemo(
    () => nextCheapestWindow(prices.hours, prices.tomorrowHours, nowHour, 2),
    [prices.hours, prices.tomorrowHours, nowHour]
  );

  const ready = prices.status === "succeeded";
  const pricesLoading = prices.status === "loading" || prices.status === "idle";
  const weatherLoading = weather.status === "loading" || weather.status === "idle";
  const estimateLoading = estimating && estimate.length === 0;

  function chooseMunicipality(name) {
    const m = findMunicipality(name);
    if (!m) return false;
    dispatch(selectMunicipality(m.name));
    dispatch(saveLocation());
    return true;
  }

  // Texts for the compare mode ("Idag, sön 13 dec", "Sön 6 dec", "−20 % billigare idag" …).
  const otherDate = fromIsoDate(compareIso);
  const compareChips = COMPARE_CHOICES.map((c) => ({
    id: c.id,
    label: `${t(c.text)} (${t.dayMonth(fromIsoDate(compareDate(c.id)))})`,
  }));
  const today = new Date();
  const firstPrice = fromIsoDate(FIRST_PRICE_DATE);
  function openPicker() {
    if (pickerMonth) return closePicker();
    const start = compare.choice === "date" ? otherDate : today;
    setPickerMonth({ year: start.getFullYear(), month: start.getMonth() });
  }
  function shiftPickerMonth(step) {
    const d = new Date(pickerMonth.year, pickerMonth.month + step, 1);
    setPickerMonth({ year: d.getFullYear(), month: d.getMonth() });
  }
  function pickDate(iso) {
    closePicker();
    if (iso === compareDate("today")) {
      dispatch(stopCompare()); // comparing today with itself makes no sense, so go back to the normal chart
      return;
    }
    dispatch(chooseCompare({ choice: "date", date: iso }));
  }
  const monthIndex = (y, m) => y * 12 + m;
  const picker = pickerMonth && (
    <DatePickerView
      title={`${capitalize(t.month(pickerMonth.month))} ${pickerMonth.year}`}
      weeks={monthGrid(pickerMonth.year, pickerMonth.month, today)}
      selected={compare.choice === "date" ? compareIso : null}
      canPrev={monthIndex(pickerMonth.year, pickerMonth.month) > monthIndex(firstPrice.getFullYear(), firstPrice.getMonth())}
      canNext={monthIndex(pickerMonth.year, pickerMonth.month) < monthIndex(today.getFullYear(), today.getMonth())}
      onPrev={() => shiftPickerMonth(-1)}
      onNext={() => shiftPickerMonth(1)}
      onPick={pickDate}
      onClose={closePicker}
    />
  );

  const otherAverage = averagePrice(compare.hours);
  const otherWindow = findCheapestWindow(compare.hours, 2);
  const diffPercent = otherAverage ? Math.round(((average - otherAverage) / otherAverage) * 100) : 0;
  const diffText =
    diffPercent < 0
      ? t("−{percent} % billigare idag", { percent: Math.abs(diffPercent) })
      : diffPercent > 0
        ? t("+{percent} % dyrare idag", { percent: diffPercent })
        : t("Samma pris som idag");

  let headerStatus = null;
  if (pricesLoading || weatherLoading) {
    headerStatus = <LoadingStatusView text={pricesLoading ? t("Hämtar priser och väder …") : t("Hämtar väder …")} />;
  } else if (estimating) {
    headerStatus = <LoadingStatusView text={t("Uppskattning · riktiga priser släpps ca kl 13")} />;
  }

  return (
    <StartView
      header={
        <PageHeaderView
          crumb={t("ELKOLL / START")}
          title={showTomorrow ? t("Morgondagens elpriser") : t("Dagens elpriser")}
          isSample={prices.isSample && !showTomorrow}
          onRetry={() => dispatch(loadPrices(location.zone))}
        />
      }
      headerStatus={headerStatus}
      location={
        <LocationView
          location={location}
          municipalityNames={MUNICIPALITY_NAMES}
          zoneLabels={ZONE_LABELS}
          onSelectMunicipality={chooseMunicipality}
          onSelectZone={(zone) => {
            dispatch(selectZone(zone));
            dispatch(saveLocation());
          }}
        />
      }
      status={<StatusView status={prices.status} error={prices.error} onRetry={() => dispatch(loadPrices(location.zone))} />}
      chart={
        pricesLoading || estimateLoading ? (
          <PriceChartLoadingView zone={location.zone} />
        ) : ready && (
          <PriceChartView
            dark={dark}
            hours={shownHours}
            extremes={extremes}
            threshold={threshold}
            ticks={ticks}
            weatherHours={showTomorrow ? tomorrowWeatherHours : todayWeather}
            day={prices.day}
            canCompare={!showTomorrow}
            estimate={estimating}
            likelyCheap={estimating ? cheapestWindow : null}
            onSelectDay={(day) => dispatch(selectDay(day))}
            comparing={comparing}
            compareHours={compare.hours}
            todayLabel={t("Idag, {date}", { date: t.weekdayDayMonth(new Date()) })}
            compareLabel={capitalize(t.weekdayDayMonth(otherDate)) + (compareIso === compareDate("yesterday") ? ` (${t("igår")})` : "")}
            onStartCompare={() => dispatch(startCompare())}
            onStopCompare={() => {
              closePicker();
              dispatch(stopCompare());
            }}
            compareBar={
              <CompareChipsView
                chips={compareChips}
                selected={compare.choice}
                dateLabel={compare.choice === "date" ? t.dayMonth(otherDate) : t("Välj datum …")}
                pickerOpen={Boolean(pickerMonth)}
                onOpenPicker={openPicker}
                picker={picker}
                onChoose={(choice) => {
                  closePicker();
                  dispatch(chooseCompare({ choice, date: compareDate(choice) }));
                }}
              />
            }
            compareSummary={
              <CompareSummaryView
                status={compare.status}
                todayAverage={average}
                otherLabel={t.dayMonth(otherDate)}
                otherAverage={otherAverage}
                difference={diffText}
                cheaper={diffPercent <= 0}
                windows={
                  cheapestWindow && otherWindow
                    ? `${dashRange(cheapestWindow.startHour, cheapestWindow.endHour)} ${t("idag")} · ${dashRange(otherWindow.startHour, otherWindow.endHour)} ${t.dayMonth(otherDate)}`
                    : "–"
                }
              />
            }
          />
        )
      }
      side={
        <>
          {estimating && (
            <EstimateNoticeView
              notifying={prices.notifyWhenPublished}
              onNotify={() => dispatch(setNotifyWhenPublished(true))}
            />
          )}
          {(pricesLoading || estimateLoading) && <CheapestWindowView loading />}
          {ready && !estimateLoading && cheapestWindow && (
            <CheapestWindowView
              label={t(estimating ? "TROLIGEN BILLIGAST IMORGON" : showTomorrow ? "BILLIGASTE FÖNSTRET IMORGON" : "BILLIGASTE FÖNSTRET")}
              range={estimating ? dashRange(cheapestWindow.startHour, cheapestWindow.endHour) : formatHourRange(cheapestWindow.startHour, cheapestWindow.endHour)}
              info={
                estimating
                  ? t("Ungefär {price} kr/kWh · bekräftas kl 13", { price: cheapestWindow.avg.toFixed(1) })
                  : t("Snitt {price} kr/kWh", { price: cheapestWindow.avg.toFixed(2) })
              }
            />
          )}
          <WeatherView
            municipality={location.municipality}
            status={weather.status}
            weather={weather.current}
            tomorrow={showTomorrow && weather.current ? tomorrowWeather(weather.current, t) : null}
            comparing={comparing}
          />
          {ready && current && !showTomorrow && (
            <CurrentPriceView
              hourRange={dashRange(nowHour, nowHour + 1)}
              price={current.sekPerKwh}
              underThreshold={current.sekPerKwh <= threshold}
              percent={percentFromAverage(current.sekPerKwh, average)}
              change={change}
              nextWindow={upcomingWindow ? whenText(upcomingWindow, t) : null}
            />
          )}
        </>
      }
    />
  );
}
