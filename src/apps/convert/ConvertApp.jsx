import { useState, useMemo } from 'react';
import { TwoPane, Pane } from '../../components/tool/TwoPane';
import { OptionsBar, SelectField, CheckField } from '../../components/tool/OptionsBar';
import { ErrorDisplay } from '../../components/tool/ErrorDisplay';
import { CopyOutputButton, SendToEditorButton } from '../../components/tool/ToolActions';
import CodeEditor from '../../components/tool/CodeEditor';
import { useToolInput } from '../../hooks/useToolInput';
import { usePersistedState } from '../../hooks/usePersistedState';
import { CONVERSIONS } from '../../lib/convert';

const DELIMS = [
  { value: ',', label: 'Comma' },
  { value: ';', label: 'Semicolon' },
  { value: '\t', label: 'Tab' },
  { value: '|', label: 'Pipe' },
];

// Which language to highlight each side of a conversion with.
const LANG_FOR = { json: 'json', yaml: 'yaml', csv: 'plaintext', xml: 'xml', md: 'markdown' };
function sideLangs(id) {
  const [from, to] = id.split('2');
  return [LANG_FOR[from] ?? 'plaintext', LANG_FOR[to] ?? 'plaintext'];
}

export default function ConvertApp() {
  const [input, setInput] = useToolInput('');
  const [conv, setConv] = usePersistedState('convKind', 'json2yaml');
  const [opts, setOpts] = usePersistedState('convOptions', { delimiter: ',', header: true });

  const { output, error } = useMemo(() => {
    const def = CONVERSIONS.find((c) => c.id === conv);
    if (!def || !input.trim()) return { output: '', error: null };
    try {
      return { output: def.run(input, opts), error: null };
    } catch (err) {
      return { output: '', error: { message: err.message, line: err.line, column: err.column } };
    }
  }, [conv, input, opts]);

  const [inLang, outLang] = sideLangs(conv);
  const usesDelim = conv.includes('csv') || conv.includes('md');
  const usesHeader = conv === 'json2csv' || conv === 'csv2json';

  return (
    <div className="tool-app">
      <OptionsBar>
        <SelectField
          label="Conversion"
          value={conv}
          onChange={setConv}
          options={CONVERSIONS.map((c) => ({ value: c.id, label: c.label }))}
        />
        {usesDelim && (
          <SelectField
            label="Delimiter"
            value={opts.delimiter}
            onChange={(v) => setOpts((o) => ({ ...o, delimiter: v }))}
            options={DELIMS}
          />
        )}
        {usesHeader && (
          <CheckField label="Header row" checked={opts.header} onChange={(v) => setOpts((o) => ({ ...o, header: v }))} />
        )}
      </OptionsBar>

      {error && <ErrorDisplay error={error} />}

      <TwoPane>
        <Pane title="Input">
          <CodeEditor value={input} onChange={setInput} language={inLang} ariaLabel="Convert input" />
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
          <CodeEditor value={output} language={outLang} readOnly ariaLabel="Convert output" />
        </Pane>
      </TwoPane>
    </div>
  );
}
