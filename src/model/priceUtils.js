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

export function cheapestHours(hours, count = 5) {
  return [...hours].sort((a, b) => a.sekPerKwh - b.sekPerKwh).slice(0, count);
}

export function mostExpensiveHours(hours, count = 5) {
  return [...hours].sort((a, b) => b.sekPerKwh - a.sekPerKwh).slice(0, count);
}

// Rough saving per appliance run vs. the daily average price.
export function estimateSaving(averagePricePerKwh, windowAvgPricePerKwh, kwhPerRun = 1) {
  if (averagePricePerKwh === null || windowAvgPricePerKwh === null) return null;
  return Math.max(0, (averagePricePerKwh - windowAvgPricePerKwh) * kwhPerRun);
}

export function formatHour(hour) {
  return `${String(hour % 24).padStart(2, "0")}:00`;
}

export function formatHourRange(startHour, endHour) {
  const pad = (n) => String(n % 24).padStart(2, "0");
  return `${pad(startHour)}-${pad(endHour)}`;
}
