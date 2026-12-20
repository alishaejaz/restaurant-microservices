export function Loading({ what }) {
  return <p className="loading" role="status">Loading {what}…</p>;
}

export function LoadError({ message, onRetry }) {
  return (
    <div className="load-error" role="alert">
      <p>{message}</p>
      <button className="btn outline" onClick={onRetry}>Try again</button>
    </div>
  );
}
