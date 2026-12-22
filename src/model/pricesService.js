// MODEL (API layer): fetches day-ahead prices. No React or Redux in here.
// Default source: elprisetjustnu.se (free, no key, Nord Pool data, 15-minute prices).
// URL pattern: https://www.elprisetjustnu.se/api/v1/prices/YYYY/MM-DD_SE3.json
import { fetchJson } from "./apiService.js";
const BASE = "https://www.elprisetjustnu.se/api/v1/prices";

// Sample data, used only if the real request fails. The UI then shows a "Demodata" badge.
const SAMPLE_SEK_PER_KWH = [
  0.62, 0.55, 0.48, 0.46, 0.5, 0.64, 0.92, 1.35, 1.6, 1.28, 1.05, 0.94,
  0.88, 0.84, 0.9, 1.1, 1.45, 1.9, 2.1, 1.75, 1.3, 1.0, 0.8, 0.7,
];

// Prices shown to the user are what they pay per kWh for the electricity itself:
// spot price + energy tax (36.0 öre/kWh in 2026, Skatteverket), then 25 % VAT.
// Grid fee and the electricity company's markup are personal and are not included.
export const ENERGY_TAX_SEK_PER_KWH = 0.36;
export const VAT_FACTOR = 1.25;

export function withTaxAndVat(hours) {
  return hours.map((h) => ({
    ...h,
    sekPerKwh: (h.sekPerKwh + ENERGY_TAX_SEK_PER_KWH) * VAT_FACTOR,
  }));
}

function sampleHours() {
  return SAMPLE_SEK_PER_KWH.map((sekPerKwh, hour) => ({ hour, sekPerKwh }));
}

function todayUrl(zone, dayOffset = 0) {
  const now = new Date();
  now.setDate(now.getDate() + dayOffset);
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `${BASE}/${yyyy}/${mm}-${dd}_${zone}.json`;
}

// Turns the raw API rows into [{ hour: 0..23, sekPerKwh }].
// 15-minute rows are averaged per hour. The hour is read from the local time in the
// timestamp string itself, so it is correct regardless of the browser's time zone.
export function normalizePrices(json) {
  const rows = Array.isArray(json) ? json : json.prices ?? json.data ?? [];
  const byHour = new Map();
  for (const row of rows) {
    const time = row.time_start ?? row.start ?? row.time ?? row.timestamp;
    const price = row.SEK_per_kWh ?? row.sek_per_kwh ?? row.price ?? row.value;
    if (time === undefined || price === undefined) continue;
    const hour = Number(String(time).slice(11, 13));
    if (Number.isNaN(hour)) continue;
    const entry = byHour.get(hour) ?? { sum: 0, n: 0 };
    entry.sum += Number(price);
    entry.n += 1;
    byHour.set(hour, entry);
  }
  return [...byHour.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([hour, { sum, n }]) => ({ hour, sekPerKwh: sum / n }));
}

export async function fetchDayAheadPrices(zone = "SE3") {
  const url = import.meta.env.VITE_PRICES_URL || todayUrl(zone);
  try {
    const hours = normalizePrices(await fetchJson(url, "Price API"));
    if (hours.length === 0) {
      throw new Error("Price API returned no usable data");
    }
    return { hours: withTaxAndVat(hours), isSample: false };
  } catch (error) {
    console.warn("Falling back to sample prices:", error);
    return { hours: withTaxAndVat(sampleHours()), isSample: true };
  }
}

// Tomorrow's prices, or [] if they are not published yet (the API answers 404 before ~13:00).
export async function fetchTomorrowPrices(zone = "SE3") {
  try {
    return withTaxAndVat(normalizePrices(await fetchJson(todayUrl(zone, 1), "Price API", [])));
  } catch {
    return [];
  }
}

// The same date last year (one day ahead of today), used to estimate tomorrow
// before the real prices are published around 13:00.
export async function fetchLastYearTomorrow(zone = "SE3") {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  date.setFullYear(date.getFullYear() - 1);
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return withTaxAndVat(normalizePrices(await fetchJson(`${BASE}/${date.getFullYear()}/${mm}-${dd}_${zone}.json`, "Price API")));
}

// Prices for any earlier date (used when comparing). date is "YYYY-MM-DD".
export async function fetchPricesForDate(zone, date) {
  const [yyyy, mm, dd] = date.split("-");
  const hours = normalizePrices(await fetchJson(`${BASE}/${yyyy}/${mm}-${dd}_${zone}.json`, "Price API"));
  if (hours.length === 0) throw new Error("Price API returned no usable data");
  return withTaxAndVat(hours);
}
