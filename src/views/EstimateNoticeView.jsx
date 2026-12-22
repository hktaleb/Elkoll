import { useT } from "../i18n/language.js";
// VIEW: yellow box explaining that tomorrow's prices are an estimate, with a "notify me" button.
export default function EstimateNoticeView({ notifying, onNotify }) {
  const t = useT();
  return (
    <div className="estimate-notice">
      <p className="estimate-title">{t("Det här är en uppskattning")}</p>
      <p className="estimate-text">
        {t("Baserad på samma period tidigare år och väderprognosen. Elbörsen släpper de riktiga priserna runt kl 13.")}
      </p>
      <button type="button" className="btn-secondary btn-notify" onClick={onNotify} disabled={notifying}>
        {notifying ? t("✓ Vi säger till när priserna släpps") : t("🔔 Säg till när priserna släpps")}
      </button>
    </div>
  );
}
