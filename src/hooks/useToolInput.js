import { useState, useEffect } from 'react';
import { useShell } from '../main/store';

// Shared tool input state that pre-fills from the editor's selection/document
// when the tool is opened from the editor.
export function useToolInput(initial = '') {
  const { consumePendingInput } = useShell();
  const [input, setInput] = useState(initial);
  useEffect(() => {
    const pending = consumePendingInput();
    if (pending != null) setInput(pending);
  }, [consumePendingInput]);
  return [input, setInput];
}
