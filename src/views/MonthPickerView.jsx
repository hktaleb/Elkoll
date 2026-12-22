import { useT } from "../i18n/language.js";
// VIEW: choose which month the savings page shows.
export default function MonthPickerView({ months, selected, onSelect }) {
  const t = useT();
  return (
    <div className="segmented segmented-lg month-picker" role="radiogroup" aria-label={t("Välj månad")}>
      {months.map((m) => (
        <button
          key={m.key}
          type="button"
          role="radio"
          aria-checked={m.key === selected}
          className={m.key === selected ? "active" : ""}
          onClick={() => onSelect(m.key)}
        >
          {m.label}
        </button>
      ))}
    </div>
  );
}
