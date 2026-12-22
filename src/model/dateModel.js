// MODEL helpers for dates (ISO strings, compare dates, calendar grid). No React in here.
// Month and weekday names in the chosen language come from src/i18n/language.js.

// Date -> "YYYY-MM-DD" in local time.
export function toIsoDate(date) {
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${mm}-${dd}`;
}

export function fromIsoDate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

// The dates the quick compare choices point at, counted from today.
export function compareDate(choice, today = new Date()) {
  const date = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (choice === "yesterday") date.setDate(date.getDate() - 1);
  if (choice === "week") date.setDate(date.getDate() - 7);
  if (choice === "month") date.setMonth(date.getMonth() - 1);
  return toIsoDate(date);
}

export const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);

export const FIRST_PRICE_DATE = "2022-11-01"; // the price API has data from this day

// Calendar weeks (Monday first) for one month. Days before the first price date or after today
// cannot be chosen. Each week is 7 cells: null or { day, iso, disabled, today }.
export function monthGrid(year, month, today = new Date()) {
  const todayIso = toIsoDate(today);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const offset = (new Date(year, month, 1).getDay() + 6) % 7; // Monday = 0
  const cells = Array(offset).fill(null);
  for (let day = 1; day <= daysInMonth; day++) {
    const iso = toIsoDate(new Date(year, month, day));
    cells.push({ day, iso, today: iso === todayIso, disabled: iso > todayIso || iso < FIRST_PRICE_DATE });
  }
  while (cells.length % 7) cells.push(null);
  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}
