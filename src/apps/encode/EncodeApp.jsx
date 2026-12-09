import { useState, useMemo, useEffect } from 'react';
import { TwoPane, Pane, CodeArea } from '../../components/tool/TwoPane';
import { OptionsBar, SelectField, CheckField } from '../../components/tool/OptionsBar';
import { ErrorDisplay } from '../../components/tool/ErrorDisplay';
import { CopyOutputButton, SendToEditorButton } from '../../components/tool/ToolActions';
import { useToolInput } from '../../hooks/useToolInput';
import {
  base64Encode,
  base64Decode,
  urlEncode,
  urlDecode,
  htmlEncode,
  htmlDecode,
  decodeJwt,
  parseTimestamp,
  nowTimestamp,
  hashAll,
  uuidV4,
} from '../../lib/encode';

const TABS = [
  { id: 'base64', label: 'Base64' },
  { id: 'url', label: 'URL' },
  { id: 'html', label: 'HTML' },
  { id: 'jwt', label: 'JWT' },
  { id: 'timestamp', label: 'Timestamp' },
  { id: 'hash', label: 'Hash' },
  { id: 'uuid', label: 'UUID' },
];

// A text in -> text out panel with a direction toggle, shared by base64/url/html.
function TransformPanel({ input, setInput, forward, backward, options }) {
  const [dir, setDir] = useState('encode');
  const { output, error } = useMemo(() => {
    if (!input) return { output: '', error: null };
    try {
      return { output: dir === 'encode' ? forward(input) : backward(input), error: null };
    } catch (err) {
      return { output: '', error: { message: err.message } };
    }
  }, [input, dir, forward, backward]);

  return (
    <>
      <OptionsBar>
        <SelectField
          label="Direction"
          value={dir}
          onChange={setDir}
          options={[
            { value: 'encode', label: 'Encode' },
            { value: 'decode', label: 'Decode' },
          ]}
        />
        {options}
      </OptionsBar>
      {error && <ErrorDisplay error={error} />}
      <TwoPane>
        <Pane title="Input">
          <CodeArea value={input} onChange={setInput} ariaLabel="Encode input" />
        </Pane>
        <Pane
          title="Output"
          actions={
            <>
              <CopyOutputButton text={output} />
              <SendToEditorButton text={output} />
            </>
          }
        >
          <CodeArea value={output} readOnly ariaLabel="Encode output" />
        </Pane>
      </TwoPane>
    </>
  );
}

function Base64Tab({ input, setInput }) {
  const [urlSafe, setUrlSafe] = useState(false);
  return (
    <TransformPanel
      input={input}
      setInput={setInput}
      forward={(t) => base64Encode(t, urlSafe)}
      backward={(t) => base64Decode(t, urlSafe)}
      options={<CheckField label="URL-safe" checked={urlSafe} onChange={setUrlSafe} />}
    />
  );
}

function UrlTab({ input, setInput }) {
  const [full, setFull] = useState(false);
  return (
    <TransformPanel
      input={input}
      setInput={setInput}
      forward={(t) => urlEncode(t, full)}
      backward={(t) => urlDecode(t, full)}
      options={<CheckField label="Full URL (not component)" checked={full} onChange={setFull} />}
    />
  );
}

function HtmlTab({ input, setInput }) {
  return <TransformPanel input={input} setInput={setInput} forward={htmlEncode} backward={htmlDecode} />;
}

function JwtTab({ input, setInput }) {
  const { decoded, error } = useMemo(() => {
    if (!input.trim()) return { decoded: null, error: null };
    try {
      return { decoded: decodeJwt(input), error: null };
    } catch (err) {
      return { decoded: null, error: { message: err.message } };
    }
  }, [input]);

  return (
    <>
      <div className="jwt-note">🔒 Decoded locally. Signature is <strong>not</strong> verified.</div>
      {error && <ErrorDisplay error={error} />}
      <TwoPane>
        <Pane title="Token">
          <CodeArea value={input} onChange={setInput} placeholder="Paste a JWT…" ariaLabel="JWT input" />
        </Pane>
        <Pane title="Decoded">
          <div className="result-scroll">
            {decoded && (
              <>
                {decoded.expired != null && (
                  <div className={`jwt-status ${decoded.expired ? 'expired' : 'valid'}`}>
                    {decoded.expired ? 'Token expired' : 'Not expired'}
                  </div>
                )}
                <h4>Header</h4>
                <pre>{JSON.stringify(decoded.header, null, 2)}</pre>
                <h4>Payload</h4>
                <pre>{JSON.stringify(decoded.payload, null, 2)}</pre>
                {Object.keys(decoded.times).length > 0 && (
                  <>
                    <h4>Times</h4>
                    <ul className="kv-list">
                      {Object.entries(decoded.times).map(([k, v]) => (
                        <li key={k}>
                          <span>{k}</span>
                          <span>{v.iso}</span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </>
            )}
          </div>
        </Pane>
      </TwoPane>
    </>
  );
}

function TimestampTab({ input, setInput }) {
  const { result, error } = useMemo(() => {
    if (!input.trim()) return { result: null, error: null };
    try {
      return { result: parseTimestamp(input), error: null };
    } catch (err) {
      return { result: null, error: { message: err.message } };
    }
  }, [input]);

  return (
    <>
      <OptionsBar>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => setInput(String(nowTimestamp()))}>
          Now
        </button>
      </OptionsBar>
      {error && <ErrorDisplay error={error} />}
      <TwoPane>
        <Pane title="Timestamp">
          <CodeArea value={input} onChange={setInput} placeholder="Unix seconds or milliseconds…" ariaLabel="Timestamp input" />
        </Pane>
        <Pane title="Date">
          <div className="result-scroll">
            {result && (
              <ul className="kv-list">
                <li><span>Detected</span><span>{result.unit}</span></li>
                <li><span>Local</span><span>{result.local}</span></li>
                <li><span>UTC</span><span>{result.utc}</span></li>
                <li><span>ISO</span><span>{result.iso}</span></li>
                <li><span>Seconds</span><span>{result.seconds}</span></li>
                <li><span>Milliseconds</span><span>{result.milliseconds}</span></li>
              </ul>
            )}
          </div>
        </Pane>
      </TwoPane>
    </>
  );
}

function HashTab({ input, setInput }) {
  const [hashes, setHashes] = useState(null);
  useEffect(() => {
    let active = true;
    if (!input) {
      setHashes(null);
      return undefined;
    }
    hashAll(input).then((h) => active && setHashes(h));
    return () => {
      active = false;
    };
  }, [input]);

  return (
    <TwoPane>
      <Pane title="Input">
        <CodeArea value={input} onChange={setInput} ariaLabel="Hash input" />
      </Pane>
      <Pane title="Hashes">
        <div className="result-scroll">
          {hashes && (
            <ul className="kv-list hashes">
              {Object.entries(hashes).map(([k, v]) => (
                <li key={k}>
                  <span>{k.toUpperCase()}</span>
                  <code>{v}</code>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Pane>
    </TwoPane>
  );
}

function UuidTab() {
  const [count, setCount] = useState(5);
  const [ids, setIds] = useState(() => uuidV4(5));
  return (
    <>
      <OptionsBar>
        <label className="option-field">
          <span className="option-label">Count</span>
          <input type="number" min={1} max={1000} value={count} onChange={(e) => setCount(Number(e.target.value))} size={4} />
        </label>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => setIds(uuidV4(count))}>
          Generate
        </button>
      </OptionsBar>
      <TwoPane>
        <Pane title="UUIDs (v4)" actions={<CopyOutputButton text={ids} />}>
          <CodeArea value={ids} readOnly ariaLabel="Generated UUIDs" />
        </Pane>
      </TwoPane>
    </>
  );
}

export default function EncodeApp() {
  const [tab, setTab] = useState('base64');
  const [input, setInput] = useToolInput('');

  return (
    <div className="tool-app">
      <div className="tab-bar" role="tablist" aria-label="Encoders">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            className={`tab ${tab === t.id ? 'active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'base64' && <Base64Tab input={input} setInput={setInput} />}
      {tab === 'url' && <UrlTab input={input} setInput={setInput} />}
      {tab === 'html' && <HtmlTab input={input} setInput={setInput} />}
      {tab === 'jwt' && <JwtTab input={input} setInput={setInput} />}
      {tab === 'timestamp' && <TimestampTab input={input} setInput={setInput} />}
      {tab === 'hash' && <HashTab input={input} setInput={setInput} />}
      {tab === 'uuid' && <UuidTab />}
    </div>
  );
}
