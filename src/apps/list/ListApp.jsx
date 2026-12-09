import { useMemo } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { TwoPane, Pane, CodeArea } from '../../components/tool/TwoPane';
import { OptionsBar, Field, SelectField, CheckField } from '../../components/tool/OptionsBar';
import { StatsBar } from '../../components/tool/StatsBar';
import { CopyOutputButton, SendToEditorButton } from '../../components/tool/ToolActions';
import { useToolInput } from '../../hooks/useToolInput';
import { usePersistedState } from '../../hooks/usePersistedState';
import { convertList, delimiterChar, LIST_PRESETS } from '../../lib/transforms/list';
import { countLines } from '../../lib/transforms/text';

const DEFAULTS = {
  direction: 'toList',
  delimiter: 'comma',
  customDelim: ',',
  spaceAfter: true,
  quote: 'none',
  customQuote: '',
  escapeMode: 'double',
  prefix: '',
  suffix: '',
  trim: true,
  skipEmpty: true,
  dedupe: false,
  sort: 'off',
  groupSize: 0,
};

export default function ListApp() {
  const [input, setInput] = useToolInput('');
  const [opts, setOpts] = usePersistedState('listOptions', DEFAULTS);
  const set = (k, v) => setOpts((o) => ({ ...o, [k]: v }));

  function applyPreset(key) {
    const preset = LIST_PRESETS[key];
    if (preset) setOpts((o) => ({ ...o, direction: 'toList', ...preset.options }));
  }

  const output = useMemo(() => {
    const delimiter = delimiterChar(opts.delimiter, opts.customDelim);
    return convertList(input, { ...opts, delimiter, groupSize: Number(opts.groupSize) || 0 });
  }, [input, opts]);

  const toList = opts.direction === 'toList';

  return (
    <div className="tool-app">
      <OptionsBar>
        <SelectField
          label="Direction"
          value={opts.direction}
          onChange={(v) => set('direction', v)}
          options={[
            { value: 'toList', label: 'Column → list' },
            { value: 'toColumn', label: 'List → column' },
          ]}
        />
        <SelectField
          label="Delimiter"
          value={opts.delimiter}
          onChange={(v) => set('delimiter', v)}
          options={[
            { value: 'comma', label: 'Comma' },
            { value: 'semicolon', label: 'Semicolon' },
            { value: 'pipe', label: 'Pipe' },
            { value: 'tab', label: 'Tab' },
            { value: 'space', label: 'Space' },
            { value: 'newline', label: 'Newline' },
            { value: 'custom', label: 'Custom' },
          ]}
        />
        {opts.delimiter === 'custom' && (
          <Field label="Custom">
            <input value={opts.customDelim} onChange={(e) => set('customDelim', e.target.value)} size={3} />
          </Field>
        )}
        <SelectField
          label="Quote"
          value={opts.quote}
          onChange={(v) => set('quote', v)}
          options={[
            { value: 'none', label: 'None' },
            { value: 'single', label: "Single '" },
            { value: 'double', label: 'Double "' },
            { value: 'custom', label: 'Custom' },
          ]}
        />
        {opts.quote === 'custom' && (
          <Field label="Quote char">
            <input value={opts.customQuote} onChange={(e) => set('customQuote', e.target.value)} size={2} />
          </Field>
        )}
        {toList && <CheckField label="Space after" checked={opts.spaceAfter} onChange={(v) => set('spaceAfter', v)} />}
        <Field label="Prefix">
          <input value={opts.prefix} onChange={(e) => set('prefix', e.target.value)} size={3} />
        </Field>
        <Field label="Suffix">
          <input value={opts.suffix} onChange={(e) => set('suffix', e.target.value)} size={3} />
        </Field>
        {toList && (
          <Field label="Group /N">
            <input
              type="number"
              min={0}
              value={opts.groupSize}
              onChange={(e) => set('groupSize', e.target.value)}
              size={4}
            />
          </Field>
        )}
        <CheckField label="Trim" checked={opts.trim} onChange={(v) => set('trim', v)} />
        <CheckField label="Skip empty" checked={opts.skipEmpty} onChange={(v) => set('skipEmpty', v)} />
        <CheckField label="Dedupe" checked={opts.dedupe} onChange={(v) => set('dedupe', v)} />
        <SelectField
          label="Sort"
          value={opts.sort}
          onChange={(v) => set('sort', v)}
          options={[
            { value: 'off', label: 'Off' },
            { value: 'asc', label: 'Asc' },
            { value: 'desc', label: 'Desc' },
          ]}
        />
        <Field label="Preset">
          <select value="" onChange={(e) => e.target.value && applyPreset(e.target.value)}>
            <option value="">Choose…</option>
            {Object.entries(LIST_PRESETS).map(([key, p]) => (
              <option key={key} value={key}>
                {p.label}
              </option>
            ))}
          </select>
        </Field>
      </OptionsBar>

      <TwoPane>
        <Pane
          title={toList ? 'Column input' : 'List input'}
          actions={
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => set('direction', toList ? 'toColumn' : 'toList')}
              title="Swap direction"
            >
              <ArrowLeftRight size={14} strokeWidth={1.75} aria-hidden="true" />
              <span>Swap</span>
            </button>
          }
        >
          <CodeArea
            value={input}
            onChange={setInput}
            placeholder={toList ? 'One item per line…' : 'A delimited list…'}
            ariaLabel="List tool input"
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
          <CodeArea value={output} readOnly ariaLabel="List tool output" />
        </Pane>
      </TwoPane>

      <StatsBar
        stats={[
          { label: 'Input lines', value: countLines(input) },
          { label: 'Output lines', value: countLines(output) },
        ]}
      />
    </div>
  );
}
