// MODEL helper: which colour theme to show. "system" follows the computer's setting.
export function resolveTheme(theme) {
  if (theme === "dark" || theme === "light") return theme;
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
