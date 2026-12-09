import { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { loadPrices } from "../model/pricesSlice.js";
import { loadWeather } from "../model/weatherSlice.js";
import {
  averagePrice,
  cheapestHours,
  estimateSaving,
  mostExpensiveHours,
  findCheapestWindow,
  findExtremes,
  priceAtHour,
} from "../model/priceUtils.js";
import { selectMunicipality, selectZone } from "../model/locationSlice.js";
import StartView from "../views/StartView.jsx";

// PRESENTER: reads state, triggers loading, derives view data. No markup here.
export default function StartPresenter() {
  const dispatch = useDispatch();
  const prices = useSelector((state) => state.prices);
  const weather = useSelector((state) => state.weather);

  const location = useSelector((state) => state.location);

  // Reload prices when the zone changes, and weather when the municipality changes.
  useEffect(() => {
    dispatch(loadPrices(location.zone));
  }, [dispatch, location.zone]);
  useEffect(() => {
    dispatch(loadWeather(location.municipality));
  }, [dispatch, location.municipality]);

  const cheapestWindow = useMemo(() => findCheapestWindow(prices.hours, 2), [prices.hours]);
  const extremes = useMemo(() => findExtremes(prices.hours), [prices.hours]);
  const average = useMemo(() => averagePrice(prices.hours), [prices.hours]);
  const topCheapest = useMemo(() => cheapestHours(prices.hours, 5), [prices.hours]);
  const topExpensive = useMemo(() => mostExpensiveHours(prices.hours, 5), [prices.hours]);
  const saving = useMemo(
    () => estimateSaving(average, cheapestWindow?.avg ?? null, 1),
    [average, cheapestWindow]
  );
  const current = useMemo(
    () => priceAtHour(prices.hours, new Date().getHours()),
    [prices.hours]
  );

  return (
    <StartView
      status={prices.status}
      error={prices.error}
      isSample={prices.isSample}
      hours={prices.hours}
      cheapestWindow={cheapestWindow}
      extremes={extremes}
      average={average}
      current={current}
      topCheapest={topCheapest}
      topExpensive={topExpensive}
      saving={saving}
      weather={weather}
      location={location}
      onSelectMunicipality={(name) => dispatch(selectMunicipality(name))}
      onSelectZone={(zone) => dispatch(selectZone(zone))}
      onRetry={() => dispatch(loadPrices(location.zone))}
    />
  );
}
