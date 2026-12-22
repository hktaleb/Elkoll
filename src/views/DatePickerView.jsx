import { useEffect, useRef } from "react";
import { useT } from "../i18n/language.js";


// VIEW: small month calendar for choosing a day to compare with.
// weeks: from monthGrid(); selected: chosen "YYYY-MM-DD" or null.
export default function DatePickerView({ title, weeks, selected, canPrev, canNext, onPrev, onNext, onPick, onClose }) {
  const t = useT();
  const box = useRef(null);

  // Close on Escape or on a click outside the calendar.
  useEffect(() => {
    function onKey(event) {
      if (event.key === "Escape") onClose();
    }
    function onPointer(event) {
      if (box.current && !box.current.parentElement.contains(event.target)) onClose();
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [onClose]);

  return (
    <div className="date-picker" ref={box} role="dialog" aria-label={t("Välj datum att jämföra med")}>
      <div className="date-picker-head">
        <button type="button" onClick={onPrev} disabled={!canPrev} aria-label={t("Föregående månad")}>‹</button>
        <span>{title}</span>
        <button type="button" onClick={onNext} disabled={!canNext} aria-label={t("Nästa månad")}>›</button>
      </div>
      <div className="date-picker-row weekdays">
        {t.weekdayLetters.map((d, i) => <span key={i}>{d}</span>)}
      </div>
      <div>
        {weeks.map((week, w) => (
          <div className="date-picker-row" key={w}>
            {week.map((cell, i) =>
              cell ? (
                <button
                  key={i}
                  type="button"
                  className={[cell.today && "today", cell.iso === selected && "selected"].filter(Boolean).join(" ")}
                  disabled={cell.disabled}
                  onClick={() => onPick(cell.iso)}
                >
                  {cell.day}
                </button>
              ) : (
                <span key={i} />
              )
            )}
          </div>
        ))}
      </div>
      <p className="date-picker-note">{t("Priser finns från 1 nov 2022. Framtida dagar kan inte väljas.")}</p>
    </div>
  );
}
