import { useT } from "../i18n/language.js";
// VIEW: the "Jämför med:" row with one chip per day to compare with, plus the
// "📅 Välj datum …" chip. picker is the finished calendar from the presenter (or null).
export default function CompareChipsView({ chips, selected, dateLabel, pickerOpen, onChoose, onOpenPicker, picker }) {
  const t = useT();
  const dateClass = ["chip", selected === "date" && "active", pickerOpen && "open"].filter(Boolean).join(" ");
  return (
    <div className="compare-chips" role="group" aria-label={t("Jämför med")}>
      <span className="compare-label">{t("Jämför med:")}</span>
      {chips.map((chip) => (
        <button
          key={chip.id}
          type="button"
          className={chip.id === selected ? "chip active" : "chip"}
          aria-pressed={chip.id === selected}
          onClick={() => onChoose(chip.id)}
        >
          {chip.label}
        </button>
      ))}
      <div className="chip-anchor">
        <button type="button" className={dateClass} aria-expanded={pickerOpen} onClick={onOpenPicker}>
          <span aria-hidden="true">📅</span> {dateLabel}
        </button>
        {picker}
      </div>
    </div>
  );
}
