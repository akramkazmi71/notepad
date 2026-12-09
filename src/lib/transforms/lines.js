// Line utilities shared by the text/list tools and editor quick actions.
// All functions are pure (string in → string out) and preserve the input's
// dominant line ending and any trailing newline unless told otherwise.

export function detectEol(text) {
  return /\r\n/.test(text) ? '\r\n' : '\n';
}

export function hasTrailingNewline(text) {
  return /\r?\n$/.test(text);
}

// Split into logical lines, remembering the EOL and trailing-newline so the
// result can be rebuilt faithfully.
export function splitLines(text) {
  const eol = detectEol(text);
  const trailing = hasTrailingNewline(text);
  const body = trailing ? text.replace(/\r?\n$/, '') : text;
  const lines = body.length === 0 && !trailing ? [] : body.split(/\r?\n/);
  return { lines, eol, trailing };
}

export function joinLines({ lines, eol, trailing }) {
  const joined = lines.join(eol);
  return trailing ? joined + eol : joined;
}

// Apply a pure array transform to a text's lines while preserving EOL/trailing.
export function mapLines(text, fn) {
  const parts = splitLines(text);
  return joinLines({ ...parts, lines: fn(parts.lines) });
}
