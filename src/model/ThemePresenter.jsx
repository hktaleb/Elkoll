import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { resolveTheme } from "../model/themeModel.js";

// PRESENTER (no view): puts the chosen theme on <html data-theme="…"> so the CSS can switch colours.
// With "System" it follows the computer's light/dark setting, also when that changes.
export default function ThemePresenter() {
  const theme = useSelector((state) => state.settings.theme);
  const [, rerender] = useState(0);

  useEffect(() => {
    const media = window.matchMedia?.("(prefers-color-scheme: dark)");
    if (theme !== "system" || !media) return undefined;
    const onChange = () => rerender((n) => n + 1);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [theme]);

  const resolved = resolveTheme(theme);
  useEffect(() => {
    document.documentElement.dataset.theme = resolved;
  }, [resolved]);

  return null;
}
