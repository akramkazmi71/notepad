import { useMemo } from 'react';
import { TwoPane, Pane, CodeArea } from '../../components/tool/TwoPane';
import { OptionsBar, SelectField, CheckField } from '../../components/tool/OptionsBar';
import { StatsBar } from '../../components/tool/StatsBar';
import { CopyOutputButton, SendToEditorButton } from '../../components/tool/ToolActions';
import { useToolInput } from '../../hooks/useToolInput';
import { usePersistedState } from '../../hooks/usePersistedState';
import {
  sortLines,
  removeDuplicates,
  removeEmptyLines,
  trimLines,
  reverseLines,
  shuffleLines,
  countLines,
} from '../../lib/transforms/text';

const DEFAULTS = {
  direction: 'asc',
  mode: 'alpha',
  caseSensitive: false,
  dedupe: false,
  dedupeTrim: true,
  trim: false,
  removeEmpty: false,
  reverse: false,
  shuffle: false,
};

export default function SortApp() {
  const [input, setInput] = useToolInput('');
  const [opts, setOpts] = usePersistedState('sortOptions', DEFAULTS);
  const set = (k, v) => setOpts((o) => ({ ...o, [k]: v }));

  const { output, dupRemoved } = useMemo(() => {
    let text = input;
    if (opts.trim) text = trimLines(text);
    if (opts.removeEmpty) text = removeEmptyLines(text);
    const beforeDedupe = countLines(text);
    if (opts.dedupe) {
      text = removeDuplicates(text, { caseSensitive: opts.caseSensitive, trimCompare: opts.dedupeTrim });
    }
    const removed = opts.dedupe ? beforeDedupe - countLines(text) : 0;
    if (opts.direction !== 'off') {
      text = sortLines(text, { direction: opts.direction, mode: opts.mode, caseSensitive: opts.caseSensitive });
    }
    if (opts.reverse) text = reverseLines(text);
    if (opts.shuffle) text = shuffleLines(text);
    return { output: text, dupRemoved: removed };
  }, [input, opts]);

  return (
    <div className="tool-app">
      <OptionsBar>
        <SelectField
          label="Sort"
          value={opts.direction}
          onChange={(v) => set('direction', v)}
          options={[
            { value: 'off', label: 'Off' },
            { value: 'asc', label: 'Ascending' },
            { value: 'desc', label: 'Descending' },
          ]}
        />
        <SelectField
          label="Mode"
          value={opts.mode}
          onChange={(v) => set('mode', v)}
          options={[
            { value: 'alpha', label: 'Alphabetical' },
            { value: 'natural', label: 'Natural' },
            { value: 'numeric', label: 'Numeric' },
            { value: 'length', label: 'By length' },
          ]}
        />
        <CheckField label="Case sensitive" checked={opts.caseSensitive} onChange={(v) => set('caseSensitive', v)} />
        <CheckField label="Remove duplicates" checked={opts.dedupe} onChange={(v) => set('dedupe', v)} />
        <CheckField label="Trim lines" checked={opts.trim} onChange={(v) => set('trim', v)} />
        <CheckField label="Remove empty" checked={opts.removeEmpty} onChange={(v) => set('removeEmpty', v)} />
        <CheckField label="Reverse" checked={opts.reverse} onChange={(v) => set('reverse', v)} />
        <CheckField label="Shuffle" checked={opts.shuffle} onChange={(v) => set('shuffle', v)} />
      </OptionsBar>

      <TwoPane>
        <Pane title="Input">
          <CodeArea value={input} onChange={setInput} placeholder="One item per line…" ariaLabel="Input lines" />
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
          <CodeArea value={output} readOnly ariaLabel="Output lines" />
        </Pane>
      </TwoPane>

      <StatsBar
        stats={[
          { label: 'Input lines', value: countLines(input) },
          { label: 'Output lines', value: countLines(output) },
          { label: 'Duplicates removed', value: dupRemoved },
        ]}
      />
    </div>
  );
}
