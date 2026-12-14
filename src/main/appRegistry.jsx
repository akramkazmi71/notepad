import { lazy } from 'react';
import {
  FileText,
  GitCompare,
  ListOrdered,
  Braces,
  Binary,
  CalendarDays,
  Regex,
  Droplet,
  CalendarClock,
  Dices,
  Clock,
  Settings,
  ClipboardList,
} from 'lucide-react';

// The single source of truth for apps in the suite. Adding an app = one module
// + one entry here. The editor loads eagerly (it's the home base); every other
// app is lazy-loaded so the editor's initial load stays fast.
import EditorApp from '../apps/editor/EditorApp';

export const APPS = [
  {
    id: 'editor',
    name: 'Editor',
    icon: FileText,
    route: '/',
    description: 'Your text home base',
    component: EditorApp,
    eager: true,
  },
  {
    id: 'tasks',
    name: 'Tasks',
    icon: ClipboardList,
    route: '/#/tasks',
    description: 'Full task board: status, comments, analysis',
    component: lazy(() => import('../apps/tasks/TasksApp')),
  },
  {
    id: 'calendar',
    name: 'Calendar',
    icon: CalendarDays,
    route: '/#/calendar',
    description: 'Month view with local reminders',
    component: lazy(() => import('../apps/calendar/CalendarApp')),
  },
  {
    id: 'time',
    name: 'Time',
    icon: Clock,
    route: '/#/time',
    description: 'Timezone converter, world clock, timer, stopwatch & Pomodoro',
    component: lazy(() => import('../apps/time/TimeApp')),
  },
  {
    id: 'diff',
    name: 'Diff',
    icon: GitCompare,
    route: '/#/diff',
    description: 'Compare two texts side by side',
    component: lazy(() => import('../apps/diff/DiffApp')),
  },
  {
    id: 'lines',
    name: 'Delim & Sort',
    icon: ListOrdered,
    route: '/#/lines',
    description: 'List converter + sort, dedupe and clean up lines',
    component: lazy(() => import('../apps/lines/LinesApp')),
  },
  {
    id: 'data',
    name: 'Data',
    icon: Braces,
    route: '/#/data',
    description: 'Format (pretty/minify) + convert JSON, YAML, CSV, XML',
    component: lazy(() => import('../apps/data/DataApp')),
  },
  {
    id: 'encode',
    name: 'Encode / Decode',
    icon: Binary,
    route: '/#/encode',
    description: 'Base64, URL, JWT, hashes, UUIDs + base & byte-size convert',
    component: lazy(() => import('../apps/encode/EncodeHub')),
  },
  {
    id: 'regex',
    name: 'Regex',
    icon: Regex,
    route: '/#/regex',
    description: 'Test regular expressions live',
    component: lazy(() => import('../apps/regex/RegexApp')),
  },
  {
    id: 'color',
    name: 'Color',
    icon: Droplet,
    route: '/#/color',
    description: 'Convert colors and check contrast',
    component: lazy(() => import('../apps/color/ColorApp')),
  },
  {
    id: 'cron',
    name: 'Cron',
    icon: CalendarClock,
    route: '/#/cron',
    description: 'Explain cron expressions + next runs',
    component: lazy(() => import('../apps/cron/CronApp')),
  },
  {
    id: 'mock',
    name: 'Mock Data',
    icon: Dices,
    route: '/#/mock',
    description: 'Generate fake JSON, CSV and more',
    component: lazy(() => import('../apps/mock/MockApp')),
  },
  {
    id: 'settings',
    name: 'Settings',
    icon: Settings,
    route: '/#/settings',
    description: 'Backup, storage and shortcuts',
    component: lazy(() => import('../apps/settings/SettingsApp')),
    hidden: true,
  },
];

export const APP_MAP = Object.fromEntries(APPS.map((a) => [a.id, a]));

// Old routes that were merged/renamed → their current hub, so existing
// bookmarks and links still land somewhere sensible.
export const ROUTE_ALIASES = {
  timer: 'time',
  timezone: 'time',
  clock: 'time',
  list: 'lines',
  sort: 'lines',
  format: 'data',
  convert: 'data',
  base: 'encode',
};

export function getApp(id) {
  return APP_MAP[id] ?? APP_MAP.editor;
}
