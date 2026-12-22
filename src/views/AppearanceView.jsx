import { useT } from "../i18n/language.js";
const THEMES = [
  { value: "light", label: "Ljust" },
  { value: "dark", label: "Mörkt" },
  { value: "system", label: "System" },
];
const LANGUAGES = [
  { value: "sv", label: "Svenska" },
  { value: "en", label: "English" },
];

function Choice({ label, options, value, onChange }) {
  const t = useT();
  return (
    <>
      <p className="setting-label">{label}</p>
      <div className="segmented segmented-lg" role="radiogroup" aria-label={label}>
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={o.value === value}
            className={o.value === value ? "active" : ""}
            onClick={() => onChange(o.value)}
          >
            {o.value === "en" || o.value === "sv" ? o.label : t(o.label)}
          </button>
        ))}
      </div>
    </>
  );
}

// VIEW: the "Utseende" card: theme and language.
export default function AppearanceView({ theme, language, onThemeChange, onLanguageChange }) {
  const t = useT();
  return (
    <div className="card settings-card appearance-card">
      <p className="eyebrow">{t("UTSEENDE")}</p>
      <Choice label={t("Tema")} options={THEMES} value={theme} onChange={onThemeChange} />
      <Choice label={t("Språk")} options={LANGUAGES} value={language} onChange={onLanguageChange} />
    </div>
  );
}
