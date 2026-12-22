import { useT } from "../i18n/language.js";
// VIEW: the cheapest 2-hour window (or a placeholder while the prices load).
export default function CheapestWindowView({ loading, label, range, info }) {
  const t = useT();
  return (
    <div className="card">
      <p className="eyebrow">{label ?? t("BILLIGASTE FÖNSTRET")}</p>
      {loading ? (
        <>
          <span className="skeleton-block" aria-hidden="true" />
          <p className="muted waiting-text">{t("Räknas ut när priserna har laddats")}</p>
        </>
      ) : (
        <>
          <p className="big">{range}</p>
          <p className="muted">{info}</p>
        </>
      )}
    </div>
  );
}
