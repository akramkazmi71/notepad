import { useState, useMemo, useCallback } from 'react';
import { ListTree } from 'lucide-react';
import { TwoPane, Pane } from '../../components/tool/TwoPane';
import { OptionsBar, SelectField } from '../../components/tool/OptionsBar';
import { StatsBar } from '../../components/tool/StatsBar';
import { ErrorDisplay } from '../../components/tool/ErrorDisplay';
import { CopyOutputButton, SendToEditorButton } from '../../components/tool/ToolActions';
import CodeEditor from '../../components/tool/CodeEditor';
import JsonTree from '../../components/JsonTree';
import { useToolInput } from '../../hooks/useToolInput';
import { usePersistedState } from '../../hooks/usePersistedState';
import { useShell } from '../../main/store';
import { detectLanguage } from '../../lib/language';
import { FORMAT_LANGUAGES, canMinify, formatDocument, minifyDocument } from '../../lib/formatters';
import { jsonSortKeys, jsonUnescape, jsonStringify, jsonRepair } from '../../lib/formatters/json';
import { SQL_DIALECTS } from '../../lib/formatters/sql';

// Map editor-detected languages to Format-app languages.
const DETECT_MAP = { json: 'json', markdown: 'markdown', javascript: 'javascript', typescript: 'typescript', html: 'html', css: 'css' };

const LANG_OPTIONS = [{ value: 'auto', label: 'Auto-detect' }, ...FORMAT_LANGUAGES.map((l) => ({ value: l, label: l.toUpperCase() }))];

const DEFAULTS = {
  lang: 'auto',
  indent: '2',
  printWidth: '80',
  quote: 'double',
  trailingComma: 'all',
  dialect: 'sql',
  keywordCase: 'upper',
};

export default function FormatApp() {
  const [input, setInput] = useToolInput('');
  const [opts, setOpts] = usePersistedState('formatOptions', DEFAULTS);
  const [output, setOutput] = useState('');
  const [error, setError] = useState(null);
  const [fixes, setFixes] = useState(null);
  const [treeOpen, setTreeOpen] = useState(false);
  const { showToast } = useShell();
  const set = (k, v) => setOpts((o) => ({ ...o, [k]: v }));

  const effectiveLang = useMemo(
    () => (opts.lang === 'auto' ? DETECT_MAP[detectLanguage(input)] ?? 'plaintext' : opts.lang),
    [opts.lang, input]
  );
  const isJson = effectiveLang === 'json';

  const buildOptions = useCallback(
    () => ({
      indent: opts.indent === 'tab' ? 'tab' : Number(opts.indent),
      printWidth: Number(opts.printWidth) || 80,
      singleQuote: opts.quote === 'single',
      trailingComma: opts.trailingComma,
      dialect: opts.dialect,
      keywordCase: opts.keywordCase,
    }),
    [opts]
  );

  const run = useCallback(
    async (fn) => {
      setError(null);
      setFixes(null);
      try {
        const result = await fn();
        setOutput(result);
      } catch (err) {
        setError({ message: err.message, line: err.line, column: err.column });
      }
    },
    []
  );

  const indentNum = opts.indent === 'tab' ? '\t' : Number(opts.indent);

  const doFormat = () => run(() => formatDocument(effectiveLang, input, buildOptions()));
  const doMinify = () => run(() => minifyDocument(effectiveLang, input));
  const doSortKeys = () => run(async () => jsonSortKeys(input, indentNum));
  const doUnescape = () => run(async () => jsonUnescape(input, indentNum));
  const doStringify = () => run(async () => jsonStringify(input));
  const doRepair = () =>
    run(async () => {
      const { text, fixes: f } = jsonRepair(input, indentNum);
      setFixes(f);
      return text;
    });

  function copyPath(path) {
    navigator.clipboard?.writeText(path).then(
      () => showToast(`Copied path: ${path}`),
      () => showToast('Could not copy path')
    );
  }

  return (
    <div className="tool-app">
      <OptionsBar>
        <SelectField label="Language" value={opts.lang} onChange={(v) => set('lang', v)} options={LANG_OPTIONS} />
        {opts.lang === 'auto' && <span className="detected-chip">Detected: {effectiveLang}</span>}
        <SelectField
          label="Indent"
          value={opts.indent}
          onChange={(v) => set('indent', v)}
          options={[
            { value: '2', label: '2 spaces' },
            { value: '4', label: '4 spaces' },
            { value: 'tab', label: 'Tab' },
          ]}
        />
        <SelectField
          label="Width"
          value={opts.printWidth}
          onChange={(v) => set('printWidth', v)}
          options={[
            { value: '80', label: '80' },
            { value: '100', label: '100' },
            { value: '120', label: '120' },
          ]}
        />
        <SelectField
          label="Quotes"
          value={opts.quote}
          onChange={(v) => set('quote', v)}
          options={[
            { value: 'double', label: 'Double' },
            { value: 'single', label: 'Single' },
          ]}
        />
        <SelectField
          label="Trailing commas"
          value={opts.trailingComma}
          onChange={(v) => set('trailingComma', v)}
          options={[
            { value: 'all', label: 'All' },
            { value: 'es5', label: 'ES5' },
            { value: 'none', label: 'None' },
          ]}
        />
        {effectiveLang === 'sql' && (
          <>
            <SelectField label="Dialect" value={opts.dialect} onChange={(v) => set('dialect', v)} options={SQL_DIALECTS} />
            <SelectField
              label="Keywords"
              value={opts.keywordCase}
              onChange={(v) => set('keywordCase', v)}
              options={[
                { value: 'upper', label: 'UPPER' },
                { value: 'lower', label: 'lower' },
                { value: 'preserve', label: 'Preserve' },
              ]}
            />
          </>
        )}
      </OptionsBar>

      <div className="tool-actions-row">
        <button type="button" className="btn btn-primary btn-sm" onClick={doFormat}>Format</button>
        {canMinify(effectiveLang) && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={doMinify}>Minify</button>
        )}
        {isJson && (
          <>
            <button type="button" className="btn btn-secondary btn-sm" onClick={doSortKeys}>Sort keys</button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={doUnescape}>Unescape string</button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={doStringify}>Stringify</button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={doRepair}>Repair JSON</button>
            <button
              type="button"
              className={`btn btn-secondary btn-sm ${treeOpen ? 'active' : ''}`}
              onClick={() => setTreeOpen((v) => !v)}
            >
              <ListTree size={14} strokeWidth={1.75} aria-hidden="true" />
              <span>Tree</span>
            </button>
          </>
        )}
      </div>

      {error && <ErrorDisplay error={error} />}
      {fixes && (
        <div className="fixes-note" role="status">
          <strong>Repaired.</strong> {fixes.join(' · ')}
        </div>
      )}

      <TwoPane>
        <Pane title="Input">
          <CodeEditor
            value={input}
            onChange={setInput}
            language={effectiveLang}
            diagnostics={error ? [error] : null}
            ariaLabel="Format input"
          />
        </Pane>
        <Pane
          title={treeOpen && isJson ? 'Tree' : 'Output'}
          actions={
            <>
              <CopyOutputButton text={output} />
              <SendToEditorButton text={output} />
            </>
          }
        >
          {treeOpen && isJson ? (
            <JsonTree text={output || input} onCopyPath={copyPath} />
          ) : (
            <CodeEditor value={output} language={effectiveLang} readOnly ariaLabel="Format output" />
          )}
        </Pane>
      </TwoPane>

      <StatsBar
        stats={[
          { label: 'Language', value: effectiveLang },
          { label: 'Input chars', value: input.length },
          { label: 'Output chars', value: output.length },
        ]}
      />
    </div>
  );
}
