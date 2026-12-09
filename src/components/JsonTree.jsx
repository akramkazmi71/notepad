import { useState, useMemo } from 'react';
import { ChevronRight, ChevronDown } from 'lucide-react';
import { parseStrict } from '../lib/formatters/json';
import { isLosslessNumber } from 'lossless-json';

function valueClass(v) {
  if (v === null) return 'jt-null';
  if (isLosslessNumber(v)) return 'jt-number';
  switch (typeof v) {
    case 'string':
      return 'jt-string';
    case 'number':
      return 'jt-number';
    case 'boolean':
      return 'jt-boolean';
    default:
      return '';
  }
}

function renderValue(v) {
  if (v === null) return 'null';
  if (isLosslessNumber(v)) return v.toString();
  if (typeof v === 'string') return `"${v}"`;
  return String(v);
}

function Node({ keyName, value, path, onCopyPath, query, depth }) {
  const [open, setOpen] = useState(depth < 2);
  const isObj = value && typeof value === 'object' && !isLosslessNumber(value);
  const isArr = Array.isArray(value);
  const match = query && (String(keyName).toLowerCase().includes(query) ||
    (!isObj && renderValue(value).toLowerCase().includes(query)));

  if (isObj) {
    const keys = isArr ? value.map((_, i) => i) : Object.keys(value);
    return (
      <div className="jt-node">
        <div className={`jt-row ${match ? 'jt-match' : ''}`}>
          <button type="button" className="jt-toggle" onClick={() => setOpen((o) => !o)} aria-label={open ? 'Collapse' : 'Expand'}>
            {open ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
          </button>
          <button type="button" className="jt-key" onClick={() => onCopyPath(path)} title={`Copy path: ${path}`}>
            {keyName}
          </button>
          <span className="jt-meta">{isArr ? `[${keys.length}]` : `{${keys.length}}`}</span>
        </div>
        {open && (
          <div className="jt-children">
            {keys.map((k) => (
              <Node
                key={k}
                keyName={k}
                value={value[k]}
                path={isArr ? `${path}[${k}]` : `${path}.${k}`}
                onCopyPath={onCopyPath}
                query={query}
                depth={depth + 1}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`jt-row ${match ? 'jt-match' : ''}`}>
      <span className="jt-leaf-indent" />
      <button type="button" className="jt-key" onClick={() => onCopyPath(path)} title={`Copy path: ${path}`}>
        {keyName}
      </button>
      <span className="jt-colon">:</span>
      <span className={`jt-value ${valueClass(value)}`}>{renderValue(value)}</span>
    </div>
  );
}

// Collapsible, searchable JSON tree with copy-path on any key.
export default function JsonTree({ text, onCopyPath }) {
  const [query, setQuery] = useState('');
  const parsed = useMemo(() => {
    try {
      return { value: parseStrict(text), error: null };
    } catch (err) {
      return { value: null, error: err.message };
    }
  }, [text]);

  if (parsed.error) {
    return <div className="jt-error">Can’t show tree: {parsed.error}</div>;
  }

  return (
    <div className="json-tree">
      <input
        className="jt-search"
        placeholder="Search keys/values…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label="Search JSON tree"
      />
      <div className="jt-body">
        <Node keyName="root" value={parsed.value} path="root" onCopyPath={onCopyPath} query={query.trim().toLowerCase()} depth={0} />
      </div>
    </div>
  );
}
