// Language support (Swedish is the source language, English the translation).
// The Swedish text itself is the key, so the code stays readable:
//   t("Dagens elpriser")                      -> "Today's electricity prices"
//   t("Du har sparat i {month}", { month })   -> "You saved in October"
import { createContext, useContext } from "react";
import { EN } from "./en.js";

const MONTHS = {
  sv: ["januari", "februari", "mars", "april", "maj", "juni", "juli", "augusti", "september", "oktober", "november", "december"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
};
const SHORT_MONTHS = {
  sv: ["jan", "feb", "mar", "apr", "maj", "jun", "jul", "aug", "sep", "okt", "nov", "dec"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
};
const WEEKDAYS = {
  sv: ["sön", "mån", "tis", "ons", "tors", "fre", "lör"],
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
};
const WEEKDAY_LETTERS = { sv: ["M", "T", "O", "T", "F", "L", "S"], en: ["M", "T", "W", "T", "F", "S", "S"] };

// Puts the values into the {placeholders}.
const fill = (text, params) => (params ? text.replace(/\{(\w+)\}/g, (m, key) => (key in params ? params[key] : m)) : text);

// Returns t(svText, params) for one language. Missing English texts fall back to Swedish.
export function makeT(lang) {
  const t = (sv, params) => {
    if (sv == null) return sv;
    const text = lang === "en" ? EN[sv] ?? sv : sv;
    if (lang === "en" && !(sv in EN) && import.meta.env?.DEV) console.warn("Missing English text:", sv);
    return fill(text, params);
  };
  t.lang = lang;
  t.month = (i) => MONTHS[lang][i]; // "oktober" / "October"
  t.shortMonth = (i) => SHORT_MONTHS[lang][i]; // "okt" / "Oct"
  t.weekday = (i) => WEEKDAYS[lang][i]; // "sön" / "Sun", 0 = Sunday
  t.weekdayLetters = WEEKDAY_LETTERS[lang]; // Monday first
  t.dayMonth = (date) => (lang === "en" ? `${date.getDate()} ${SHORT_MONTHS.en[date.getMonth()]}` : `${date.getDate()} ${SHORT_MONTHS.sv[date.getMonth()]}`);
  t.weekdayDayMonth = (date) => `${WEEKDAYS[lang][date.getDay()]} ${t.dayMonth(date)}`;
  return t;
}

// The chosen language's t() for all views. It is provided by LanguagePresenter.
export const LanguageContext = createContext(makeT("sv"));
export const useT = () => useContext(LanguageContext);
