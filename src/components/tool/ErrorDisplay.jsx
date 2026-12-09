import { AlertTriangle } from 'lucide-react';

// Standard error banner for tools. `error` is { message, line?, column? }.
export function ErrorDisplay({ error }) {
  if (!error) return null;
  const loc =
    error.line != null ? ` (line ${error.line}${error.column != null ? `, col ${error.column}` : ''})` : '';
  return (
    <div className="error-display" role="alert">
      <AlertTriangle size={15} strokeWidth={1.75} aria-hidden="true" />
      <span>
        {error.message}
        {loc}
      </span>
    </div>
  );
}
