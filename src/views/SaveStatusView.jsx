// VIEW: tells where the settings are saved (pill when logged out, green check when logged in).
export default function SaveStatusView({ text, saved }) {
  return <p className={saved ? "save-status saved" : "save-status"}>{saved ? `✓ ${text}` : text}</p>;
}
