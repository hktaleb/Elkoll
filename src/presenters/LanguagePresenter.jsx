import { useEffect, useMemo } from "react";
import { useSelector } from "react-redux";
import { LanguageContext, makeT } from "../i18n/language.js";

// PRESENTER: gives all views the texts in the chosen language (Inställningar → Språk).
export default function LanguagePresenter({ children }) {
  const language = useSelector((state) => state.settings.language);
  const lang = language === "en" ? "en" : "sv";
  const t = useMemo(() => makeT(lang), [lang]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return <LanguageContext.Provider value={t}>{children}</LanguageContext.Provider>;
}
