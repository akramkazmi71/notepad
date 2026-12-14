# Textpad

A fast, fully client-side suite of text, developer and productivity tools built
on React + CodeMirror 6. **No backend — nothing you type is ever sent to a
server**; everything is kept in your browser's `localStorage`. Live at
[textpad.netlify.app](https://textpad.netlify.app/).

The editor is the home base; other tools are separate apps you switch to via the
inline app bar (next to the logo) or the command palette (`Ctrl/Cmd+K`). Routing
is hash-based (`/`, `/#/tasks`, `/#/time`, …) so it works on static hosting, and
every app except the editor is lazy-loaded. It's also an installable,
offline-capable **PWA**.

## Apps

| Route | App | What it does |
| --- | --- | --- |
| `/` | **Editor** | Multi-note editor: autosave, syntax highlighting, find/replace, Markdown preview, share links, line-level quick actions |
| `/#/tasks` | **Tasks** | Full task board — status workflow, priority, due dates, subtasks, comments, Jira links, analysis, and a weekly-update export. Also a docked side-drawer on every page (`Ctrl/Cmd+J`) |
| `/#/calendar` | **Calendar** | Month + full-year view, local reminders, and Indian holidays (fixed-date offline + the full Google "Holidays in India" feed, proxied) |
| `/#/time` | **Time** | Timezone converter · world clock · timer / stopwatch / Pomodoro |
| `/#/diff` | **Diff** | Side-by-side / inline diff on `@codemirror/merge` |
| `/#/lines` | **Delim & Sort** | List converter + sort / dedupe / trim / reverse / shuffle lines |
| `/#/data` | **Data** | Format (pretty-print/minify JSON, JS, CSS, HTML, YAML, SQL, XML) + convert JSON ⇄ YAML/CSV/XML/Markdown |
| `/#/encode` | **Encode / Decode** | Base64, URL, HTML, JWT, timestamps, hashes, UUIDs + number-base & byte-size convert |
| `/#/regex` | **Regex** | Live regex tester: flags, highlighted matches, capture groups, replace |
| `/#/color` | **Color** | HEX ⇄ RGB ⇄ HSL, shades/tints, WCAG contrast checker |
| `/#/cron` | **Cron** | Explain a cron expression in English + its next run times |
| `/#/mock` | **Mock Data** | Generate fake JSON / CSV / SQL (names, emails, UUIDs, …) |
| `/#/settings` | **Settings** | Backup & restore all data, storage usage, Jira base URL, shortcuts (gear icon) |

Several apps are **hubs** that group related tools behind one tab (Time, Delim &
Sort, Data, Encode) via `components/TabbedApp.jsx`. Old routes
(`/#/timer`, `/#/list`, `/#/format`, `/#/base`, …) redirect to their hub.

## Highlights

- **40+ themes** including a "Characters" set (Spider-Man, Batman, Venom, …) that
  add animated, theme-gated header flair (`src/components/flair/`). Light/dark/
  system aware; every theme passes a WCAG AA contrast audit.
- **Tasks** everywhere: a docked drawer on any page plus the full board page, both
  backed by the same store.
- **Backup & restore** of all `localStorage` data (Settings), with a gentle
  "back up your data" reminder since nothing is server-side.
- **Installable PWA** — works offline after first load.

## Development

```bash
npm install
npm run dev              # http://localhost:5173
npm test                 # vitest
npm run build            # production build to build/
npm run check:contrast   # WCAG AA audit of every theme
```

The Indian-holidays feed is proxied same-origin at `/api/in-holidays` — via a
Vite dev proxy locally (see `vite.config.js`) and a Netlify rewrite in prod
(`public/_redirects`).

## Architecture

```
src/
  main/        app shell: routing, app registry (+ route aliases), shared store
  apps/        one folder per app (editor, tasks, calendar, time, diff, lines,
               data, encode, regex, color, cron, mock, settings, timer,
               timezone, worldclock, base, …)
  components/  shared UI (header, app bar, command palette, theme picker,
               TaskDrawer, TabbedApp hub, flair/, tool/)
  hooks/       useNotes, useTasks, usePersistedState, useToolInput
  lib/
    transforms/  pure text/list/diff functions (string in → string out)
    formatters/  JSON (lossless) + Prettier/SQL/XML dispatch
    convert/     JSON/YAML/CSV/XML/Markdown conversions
    encode/      base64/url/html/jwt/timestamp/hash/uuid
    themes/      theme registry, CSS-variable tokens, CodeMirror theme builder
    cron, color, numberBase, timezone, taskStatuses, taskReport, jira, backup
                 — pure, unit-tested logic shared by the apps
```

The **shared store** (`src/main/store.jsx`) owns notes, tasks, editor state, the
active theme, and the cross-app bridge: opening a tool from the editor pre-fills
it with the selection/document, and tools can **Send to editor** or **Copy
output**.

### Adding a new app

1. Create `src/apps/<id>/<Name>App.jsx` (default export). Reuse the shared tool
   components and theme CSS variables; persist with `usePersistedState`.
2. Add one entry to `APPS` in `src/main/appRegistry.jsx` (id, name, icon, route,
   description, `lazy(() => import(...))`). Add `hidden: true` to keep it out of
   the app bar (reached via a button / command palette only).

The app bar, command palette ("Go to …"), and routing pick it up automatically.
To group several apps under one tab, wrap them with `components/TabbedApp.jsx`.

### Adding a theme

Add one entry to `THEMES` in `src/lib/themes/registry.js` with its `ui` tokens
and `editor` palette. Mark it `kind: 'character'` to put it in the Characters
tab and (optionally) give it a flair module in `src/components/flair/`. Run
`npm run check:contrast` to verify WCAG AA.
