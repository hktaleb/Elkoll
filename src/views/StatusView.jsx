// VIEW: system status (loading / error with retry). Reused by all data views.
export default function StatusView({ status, error, onRetry }) {
  if (status === "loading") {
    return <p className="notice" role="status">Hämtar priser…</p>;
  }
  if (status === "failed") {
    return (
      <div className="card" role="alert">
        <p className="error">Kunde inte hämta priser: {error}</p>
        <button onClick={onRetry}>Försök igen</button>
      </div>
    );
  }
  return null;
}
