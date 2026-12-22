// VIEW: simple original logo (lightning bolt in a rounded square) + wordmark.
export default function LogoView() {
  return (
    <div className="logo" aria-label="Elkoll">
      <svg width="32" height="32" viewBox="0 0 32 32" role="img" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#1F6FEB" />
        <polygon points="18,4 8,18 15,18 13,28 24,13 17,13" fill="#ffffff" />
      </svg>
      <span className="logo-text">Elkoll</span>
    </div>
  );
}
