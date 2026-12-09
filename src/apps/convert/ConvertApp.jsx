import { useState, useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import { TwoPane, Pane } from '../../components/tool/TwoPane';
import { OptionsBar, Field, SelectField, CheckField } from '../../components/tool/OptionsBar';
import { ErrorDisplay } from '../../components/tool/ErrorDisplay';
import { CopyOutputButton, SendToEditorButton } from '../../components/tool/ToolActions';
import CodeEditor from '../../components/tool/CodeEditor';
import { useToolInput } from '../../hooks/useToolInput';
import { usePersistedState } from '../../hooks/usePersistedState';
import { FORMATS, convertBetween, detectFormat } from '../../lib/convert';

const DELIMS = [
  { value: ',', label: 'Comma' },
  { value: ';', label: 'Semicolon' },
  { value: '\t', label: 'Tab' },
  { value: '|', label: 'Pipe' },
];

const CM_LANG = { json: 'json', yaml: 'yaml', csv: 'plaintext', xml: 'xml', md: 'markdown' };

export default function ConvertApp() {
  const [input, setInput] = useToolInput('');
  const [opts, setOpts] = usePersistedState('convOptions2', {
    from: 'auto',
    to: 'yaml',
    delimiter: ',',
    header: true,
  });
  const set = (k, v) => setOpts((o) => ({ ...o, [k]: v }));

  // The format actually used as the source (resolves 'auto' against the input).
  const detected = useMemo(() => (input.trim() ? detectFormat(input) : null), [input]);
  const sourceFmt = opts.from === 'auto' ? detected : opts.from;

  const { output, error } = useMemo(() => {
    if (!input.trim()) return { output: '', error: null };
    try {
      return { output: convertBetween(opts.from, opts.to, input, opts), error: null };
    } catch (err) {
      return { output: '', error: { message: err.message, line: err.line, column: err.column } };
    }
  }, [input, opts]);

  const usesCsv = sourceFmt === 'csv' || sourceFmt === 'md' || opts.to === 'csv' || opts.to === 'md';
  const usesHeader = sourceFmt === 'csv' || opts.to === 'csv';

  return (
    <div className="tool-app">
      <OptionsBar>
        <SelectField
          label="From"
          value={opts.from}
          onChange={(v) => set('from', v)}
          options={[{ value: 'auto', label: 'Auto-detect' }, ...FORMATS]}
        />
        {opts.from === 'auto' && detected && <span className="detected-chip">Detected: {detected.toUpperCase()}</span>}
        <ArrowRight size={16} aria-hidden="true" className="convert-arrow" />
        <SelectField label="To" value={opts.to} onChange={(v) => set('to', v)} options={FORMATS} />
        {usesCsv && (
          <SelectField
            label="Delimiter"
            value={opts.delimiter}
            onChange={(v) => set('delimiter', v)}
            options={DELIMS}
          />
        )}
        {usesHeader && (
          <CheckField label="Header row" checked={opts.header} onChange={(v) => set('header', v)} />
        )}
      </OptionsBar>

      {error && <ErrorDisplay error={error} />}

      <TwoPane>
        <Pane title="Input">
          <CodeEditor
            value={input}
            onChange={setInput}
            language={CM_LANG[sourceFmt] ?? 'plaintext'}
            ariaLabel="Convert input"
          />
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
          <CodeEditor value={output} language={CM_LANG[opts.to] ?? 'plaintext'} readOnly ariaLabel="Convert output" />
        </Pane>
      </TwoPane>
    </div>
  );
}
