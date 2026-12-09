import { Copy, CornerUpLeft } from 'lucide-react';
import { useShell } from '../../main/store';
import { useHashRoute } from '../../main/useHashRoute';

async function copyText(text, showToast) {
  try {
    await navigator.clipboard.writeText(text);
    showToast('Copied output to clipboard');
  } catch {
    showToast('Could not copy to clipboard');
  }
}

// "Copy output" button shared by every tool.
export function CopyOutputButton({ text, disabled }) {
  const { showToast } = useShell();
  return (
    <button
      type="button"
      className="btn btn-secondary btn-sm"
      disabled={disabled || !text}
      onClick={() => copyText(text, showToast)}
    >
      <Copy size={14} strokeWidth={1.75} aria-hidden="true" />
      <span>Copy output</span>
    </button>
  );
}

// "Send to editor" button: pushes a tool's output back into the editor as a
// single undoable transaction and returns home.
export function SendToEditorButton({ text, disabled, mode = 'replaceDoc' }) {
  const { sendToEditor, showToast } = useShell();
  const { navigate } = useHashRoute();
  return (
    <button
      type="button"
      className="btn btn-primary btn-sm"
      disabled={disabled || !text}
      onClick={() => {
        sendToEditor(text, mode);
        navigate('editor');
        showToast('Sent to editor');
      }}
    >
      <CornerUpLeft size={14} strokeWidth={1.75} aria-hidden="true" />
      <span>Send to editor</span>
    </button>
  );
}
