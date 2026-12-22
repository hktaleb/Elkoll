import { useT } from "../i18n/language.js";
// VIEW: breadcrumb + page title. Shows a "Demodata" badge when sample prices are used,
// with a button to try to fetch the real prices again (onRetry).
export default function PageHeaderView({ crumb, title, isSample, onRetry }) {
  const t = useT();
  return (
    <header className="page-header">
      <p className="crumb">{crumb}</p>
      <h1>
        {title}
        {isSample && (
          <span className="badge" title={t("Exempelpriser visas eftersom prisdata inte kunde hämtas.")}>
            {t("Demodata")}
          </span>
        )}
        {isSample && onRetry && (
          <button type="button" className="link-btn sample-retry" onClick={onRetry}>
            {t("Försök igen")}
          </button>
        )}
      </h1>
    </header>
  );
}
