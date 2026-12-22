// MODEL (pure logic): derived values from the price list. Easy to unit test.

export function findCheapestWindow(hours, length = 2) {
  if (hours.length < length) return null;
  let best = null;
  for (let i = 0; i + length <= hours.length; i++) {
    const slice = hours.slice(i, i + length);
    const avg = slice.reduce((s, h) => s + h.sekPerKwh, 0) / length;
    if (best === null || avg < best.avg) {
      best = { startHour: slice[0].hour, endHour: slice[length - 1].hour + 1, avg };
    }
  }
  return best;
}

export function findExtremes(hours) {
  if (hours.length === 0) return { cheapest: null, mostExpensive: null };
  const sorted = [...hours].sort((a, b) => a.sekPerKwh - b.sekPerKwh);
  return { cheapest: sorted[0], mostExpensive: sorted[sorted.length - 1] };
}

export function averagePrice(hours) {
  if (hours.length === 0) return null;
  return hours.reduce((sum, h) => sum + h.sekPerKwh, 0) / hours.length;
}

export function priceAtHour(hours, hour) {
  return hours.find((h) => h.hour === hour) ?? null;
}

export function formatHourRange(startHour, endHour) {
  const pad = (n) => String(n % 24).padStart(2, "0");
  return `${pad(startHour)}-${pad(endHour)}`;
}

// Chart y-axis: max rounded up to one decimal, split into 4 equal steps (e.g. 0, 0.55, 1.1, 1.65, 2.2).
export function chartTicks(hours, steps = 4) {
  if (hours.length === 0) return [0];
  const max = Math.max(...hours.map((h) => h.sekPerKwh));
  const top = Math.ceil(max * 10) / 10;
  return Array.from({ length: steps + 1 }, (_, i) => Number(((top / steps) * i).toFixed(2)));
}

// How far the current price is from the daily average, in whole percent.
export function percentFromAverage(price, average) {
  if (price === null || price === undefined || !average) return null;
  return Math.round(((price - average) / average) * 100);
}

// The next hour after `fromHour` where the price crosses the daily average.
// Below average now -> first hour above it ("stiger"), and the other way round ("sjunker").
export function nextPriceChange(hours, fromHour, average) {
  const now = priceAtHour(hours, fromHour);
  if (!now || average === null) return null;
  const rising = now.sekPerKwh <= average;
  const next = hours.find((h) => h.hour > fromHour && (rising ? h.sekPerKwh > average : h.sekPerKwh <= average));
  return next ? { hour: next.hour, rising } : null;
}

// The cheapest window that has not started yet: the rest of today plus tomorrow (if published).
// Tomorrow's hours get hour + 24 so the result can say "i natt" / "i morgon".
export function nextCheapestWindow(todayHours, tomorrowHours, fromHour, length = 2) {
  const upcoming = [
    ...todayHours.filter((h) => h.hour > fromHour),
    ...tomorrowHours.map((h) => ({ ...h, hour: h.hour + 24 })),
  ];
  return findCheapestWindow(upcoming, length);
}

// The most expensive window of `length` hours (used to show what a run would cost at the worst time).
export function findMostExpensiveWindow(hours, length = 2) {
  if (hours.length < length) return null;
  let worst = null;
  for (let i = 0; i + length <= hours.length; i++) {
    const slice = hours.slice(i, i + length);
    const avg = slice.reduce((s, h) => s + h.sekPerKwh, 0) / length;
    if (worst === null || avg > worst.avg) {
      worst = { startHour: slice[0].hour, endHour: slice[length - 1].hour + 1, avg };
    }
  }
  return worst;
}

// Estimate for tomorrow: last year's shape for the same date, moved to today's price level,
// then adjusted for wind (more wind than today -> a bit cheaper, less wind -> a bit dearer).
export function estimateTomorrow(lastYearHours, todayAverage, todayWind, tomorrowWind) {
  if (lastYearHours.length === 0 || !todayAverage) return [];
  const lastYearAverage = averagePrice(lastYearHours);
  const windFactor = Math.min(1.3, Math.max(0.7, 1 - 0.01 * (tomorrowWind - todayWind)));
  return lastYearHours.map((h) => ({
    hour: h.hour,
    sekPerKwh: (h.sekPerKwh / lastYearAverage) * todayAverage * windFactor,
  }));
}

// Cost in kr for running `kw` from `startMin` for `durationMin` minutes (minutes from midnight).
// Parts of hours count with their share. Hours without a price are skipped.
export function runCost(hours, kw, startMin, durationMin) {
  let cost = 0;
  for (let t = startMin; t < startMin + durationMin; ) {
    const hour = Math.floor(t / 60);
    const next = Math.min((hour + 1) * 60, startMin + durationMin);
    const price = hours.find((h) => h.hour === hour)?.sekPerKwh;
    if (price !== undefined) cost += price * kw * ((next - t) / 60);
    t = next;
  }
  return cost;
}

// Cheapest and most expensive start (whole hours) for a run of `durationMin` minutes within one day.
export function cheapestAndWorstStart(hours, kw, durationMin) {
  let best = null;
  let worst = null;
  for (let h = 0; h * 60 + durationMin <= 24 * 60; h++) {
    const cost = runCost(hours, kw, h * 60, durationMin);
    if (!best || cost < best.cost) best = { startHour: h, cost };
    if (!worst || cost > worst.cost) worst = { startHour: h, cost };
  }
  return { best, worst };
}

// Best and most expensive window for one appliance among `upcoming` hours
// (rest of today, then tomorrow numbered 24-47), and what you save by picking the best.
export function planForAppliance(appliance, upcoming) {
  const length = Math.max(1, Math.ceil(appliance.hours));
  const best = findCheapestWindow(upcoming, length);
  const worst = findMostExpensiveWindow(upcoming, length);
  if (!best || !worst) return null;
  return { best, worst, saving: (worst.avg - best.avg) * appliance.kw * appliance.hours };
}
