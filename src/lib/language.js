import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { json } from '@codemirror/lang-json';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import { markdown } from '@codemirror/lang-markdown';
import { go } from '@codemirror/lang-go';

// The full set of languages the user can manually pick in the status bar.
// `auto` is a sentinel that defers to content-based detection.
export const LANGUAGES = [
  { id: 'auto', label: 'Auto' },
  { id: 'plaintext', label: 'Plain Text' },
  { id: 'json', label: 'JSON' },
  { id: 'markdown', label: 'Markdown' },
  { id: 'javascript', label: 'JavaScript' },
  { id: 'typescript', label: 'TypeScript' },
  { id: 'html', label: 'HTML' },
  { id: 'css', label: 'CSS' },
  { id: 'python', label: 'Python' },
  { id: 'go', label: 'Go' },
];

export function labelFor(id) {
  return LANGUAGES.find((l) => l.id === id)?.label ?? 'Plain Text';
}

// Content-based detection. Returns a language id (never `auto`).
export function detectLanguage(content) {
  if (!content.trim()) return 'plaintext';

  const trimmed = content.trim();

  // JSON: only claim it when it actually parses.
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      JSON.parse(content);
      return 'json';
    } catch {
      // fall through
    }
  }

  // TypeScript (checked before JavaScript).
  if (
    /\b(interface|type)\s+\w+/.test(content) ||
    /:\s*(string|number|boolean|any)\b/.test(content) ||
    /implements\s+\w+/.test(content)
  ) {
    return 'typescript';
  }

  // Go.
  if (
    /\bpackage\s+\w+/.test(content) ||
    /\bfunc\s+\w+/.test(content) ||
    /\bfmt\./.test(content)
  ) {
    return 'go';
  }

  // Python.
  if (
    /^\s*def\s+\w+/m.test(content) ||
    /^\s*class\s+\w+/m.test(content) ||
    /^\s*from\s+\w+\s+import/m.test(content) ||
    /^\s*print\s*\(/m.test(content)
  ) {
    return 'python';
  }

  // HTML.
  if (/<(!DOCTYPE|html|head|body|div|span|p|a|img)\b/i.test(content)) {
    return 'html';
  }

  // CSS.
  if (/[.#]?[\w-]+\s*\{[^}]*\}/.test(content) && /[a-z-]+:\s*[^;]+;/.test(content)) {
    return 'css';
  }

  // Markdown.
  if (/^#{1,6}\s/m.test(content) || /\[.*\]\(.*\)/.test(content) || /^[-*]\s/m.test(content)) {
    return 'markdown';
  }

  // JavaScript.
  if (/\b(function|const|let|var|=>|import|export|require)\b/.test(content)) {
    return 'javascript';
  }

  return 'plaintext';
}

// Resolve `auto` + override into an effective language id.
export function effectiveLanguage(override, content) {
  if (override && override !== 'auto') return override;
  return detectLanguage(content);
}

// Map a language id to its CodeMirror extension (or [] for plain text).
export function languageExtension(id) {
  switch (id) {
    case 'json':
      return json();
    case 'javascript':
      return javascript();
    case 'typescript':
      return javascript({ typescript: true });
    case 'python':
      return python();
    case 'html':
      return html();
    case 'css':
      return css();
    case 'markdown':
      return markdown();
    case 'go':
      return go();
    default:
      return [];
  }
}
