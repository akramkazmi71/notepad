// Compact key/value stats row shown under a tool's output.
export function StatsBar({ stats }) {
  const entries = stats.filter((s) => s && s.value !== undefined && s.value !== null);
  if (!entries.length) return null;
  return (
    <div className="stats-bar" role="status">
      {entries.map((s) => (
        <span key={s.label} className="stat">
          <span className="stat-label">{s.label}</span>
          <span className="stat-value">{s.value}</span>
        </span>
      ))}
    </div>
  );
}
