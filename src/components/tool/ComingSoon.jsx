import { useState, useEffect } from 'react';
import { TwoPane, Pane, CodeArea } from './TwoPane';
import { StatsBar } from './StatsBar';
import { CopyOutputButton, SendToEditorButton } from './ToolActions';
import { useShell } from '../../main/store';
import { countLines } from '../../lib/transforms/text';

// Temporary scaffold for apps whose full UI arrives in a later phase. It still
// exercises the whole shell contract: it pre-fills its input from the editor's
// selection/document, passes text through, and supports Send to editor / Copy.
export default function ComingSoon({ title, phase, note }) {
  const { consumePendingInput } = useShell();
  const [input, setInput] = useState('');

  useEffect(() => {
    const pending = consumePendingInput();
    if (pending != null) setInput(pending);
  }, [consumePendingInput]);

  return (
    <div className="tool-app">
      <div className="tool-banner">
        <strong>{title}</strong> — full tool arrives in {phase}. {note}
      </div>
      <TwoPane>
        <Pane title="Input">
          <CodeArea
            value={input}
            onChange={setInput}
            placeholder="Paste text here, or open this tool from the editor to pre-fill it…"
            ariaLabel="Tool input"
          />
        </Pane>
        <Pane
          title="Output"
          actions={
            <>
              <CopyOutputButton text={input} />
              <SendToEditorButton text={input} />
            </>
          }
        >
          <CodeArea value={input} readOnly ariaLabel="Tool output" />
        </Pane>
      </TwoPane>
      <StatsBar stats={[{ label: 'Lines', value: countLines(input) }, { label: 'Chars', value: input.length }]} />
    </div>
  );
}
