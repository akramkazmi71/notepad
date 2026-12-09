# Textpad

A fast, fully client-side suite of developer text utilities built on CodeMirror 6.
No backend — nothing you type is ever sent to a server. Live at
[textpad.netlify.app](https://textpad.netlify.app/).

The editor is the home base; other tools are separate apps you switch to via the
app switcher (next to the logo) or the command palette (`Ctrl/Cmd+K`). Routing is
hash-based (`/`, `/#/diff`, `/#/format`, …) so it works on static hosting, and
every app except the editor is lazy-loaded.

## Apps

| Route | App | What it does |
| --- | --- | --- |
| `/` | **Editor** | Multi-note editor with autosave, syntax highlighting, find/replace, Markdown preview, share links, and line-level quick actions |
| `/#/sort` | **Sort & Dedupe** | Sort (alpha/natural/numeric/length), dedupe, trim, reverse, shuffle |
| `/#/list` | **List Converter** | Column ⇄ delimited list, quoting, grouping, SQL/CSV/JSON presets |
| `/#/format` | **Format** | Pretty-print/minify JSON, JS, TS, CSS, HTML, YAML, SQL, XML, … + JSON tree view |
| `/#/diff` | **Diff** | Side-by-side / inline diff on `@codemirror/merge` with ignore options |
| `/#/convert` | **Convert** | JSON ⇄ YAML / CSV / XML, CSV ⇄ Markdown table |
| `/#/encode` | **Encode/Decode** | Base64, URL, HTML, JWT, timestamps, hashes, UUIDs |

## Development

```bash
npm install
npm run dev              # http://localhost:5173
npm test                 # vitest
npm run build            # production build to build/
npm run check:contrast   # WCAG AA audit of every theme
```

## Architecture

```
src/
  main/        app shell: routing, app registry, shared store (ShellProvider)
  apps/        one folder per app (editor, sort, list, format, diff, convert, encode)
  components/  shared UI (header, switcher, command palette, theme picker, tool/)
  hooks/       useNotes, usePersistedState, useToolInput
  lib/
    transforms/  pure text/list/diff functions (string in → string out)
    formatters/  JSON (lossless) + Prettier/SQL/XML dispatch
    convert/     JSON/YAML/CSV/XML/Markdown conversions
    encode/      base64/url/html/jwt/timestamp/hash/uuid
    themes/      theme registry, CSS-variable tokens, CodeMirror theme builder
```

The **shared store** (`src/main/store.jsx`) owns notes, editor state, the active
theme, and the cross-app bridge: opening a tool from the editor pre-fills it with
the selection/document, and every tool can **Send to editor** (a single undoable
transaction) or **Copy output**.

### Adding a new app

1. Create `src/apps/<id>/<Name>App.jsx`. Use the shared tool components
   (`components/tool/TwoPane`, `OptionsBar`, `StatsBar`, `ErrorDisplay`,
   `ToolActions`) and `useToolInput()` to pre-fill from the editor.
2. Add one entry to `APPS` in `src/main/appRegistry.jsx` (id, name, icon, route,
   description, and a `lazy(() => import(...))` component).

That's it — the switcher, command palette ("Go to …"), routing, and the editor
bridge pick it up automatically.

### Adding a transform / quick action

1. Add a pure function to the relevant file under `src/lib/transforms/` (or
   `formatters`/`convert`/`encode`) and a unit test beside it.
2. Use it in an app, and/or register an editor quick action in the
   `quickActions` list in `src/main/AppShell.jsx`.

### Adding a theme

Add one entry to `THEMES` in `src/lib/themes/registry.js` with its `ui` tokens
(the app-wide CSS variables) and `editor` palette (background/foreground +
syntax colours). The CodeMirror theme and the whole-app styling are derived from
it. Run `npm run check:contrast` to verify WCAG AA.

## Library choices & bundle cost (gzip, lazy unless noted)

- **Editor initial load** (eager): React + CodeMirror core + shell ≈ **380 kB**.
- `prettier` standalone + per-language plugins — loaded only when you format that
  language (TypeScript ≈ 210 kB, Babel ≈ 80 kB, Markdown ≈ 93 kB, etc.).
- `lossless-json` — exact JSON number preservation (tiny).
- `@codemirror/merge` + `diff` — Diff app (≈ 17 kB).
- `yaml`, `fast-xml-parser`, `js-md5` — Convert/Encode apps (≈ 57 kB for Convert).
- `@uiw/codemirror-themes`, `@replit/codemirror-indentation-markers` — theming.
- `lz-string` (share links), `marked` + `dompurify` (Markdown preview), `jsonrepair`.
