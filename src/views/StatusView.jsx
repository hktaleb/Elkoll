import { useT } from "../i18n/language.js";
// VIEW: error with a retry button when the prices could not be fetched.
// (While loading, the chart card itself shows the loading state.)
export default function StatusView({ status, error, onRetry }) {
  const t = useT();
  if (status === "failed") {
    return (
      <div className="card" role="alert">
        <p className="error">{t("Kunde inte hämta priser:")} {error}</p>
        <button type="button" className="btn-primary" onClick={onRetry}>{t("Försök igen")}</button>
      </div>
    );
  }
  return null;
}
