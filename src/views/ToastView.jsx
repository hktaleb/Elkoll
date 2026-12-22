// VIEW: a short message at the bottom of the page that fades out by itself.
// actionText (e.g. "Ångra") shows a button that calls onAction.
// raised: as in the prototype the toast sits a bit higher on the logged-in pages.
export default function ToastView({ message, actionText, leaving, raised, onAction }) {
  return (
    <div className={["toast", actionText && "toast-action", raised && "toast-raised", leaving && "leaving"].filter(Boolean).join(" ")} role="status">
      <span>{message}</span>
      {actionText && (
        <button type="button" onClick={onAction}>
          {actionText}
        </button>
      )}
    </div>
  );
}
