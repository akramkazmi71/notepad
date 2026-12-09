import { lazy } from 'react';
import { FileText, GitCompare, ListOrdered, ArrowDownUp, Braces, Repeat, Binary } from 'lucide-react';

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
    id: 'diff',
    name: 'Diff',
    icon: GitCompare,
    route: '/#/diff',
    description: 'Compare two texts side by side',
    component: lazy(() => import('../apps/diff/DiffApp')),
  },
  {
    id: 'list',
    name: 'List Converter',
    icon: ListOrdered,
    route: '/#/list',
    description: 'Column ⇄ delimited list builder',
    component: lazy(() => import('../apps/list/ListApp')),
  },
  {
    id: 'sort',
    name: 'Sort & Dedupe',
    icon: ArrowDownUp,
    route: '/#/sort',
    description: 'Sort, dedupe and clean up lines',
    component: lazy(() => import('../apps/sort/SortApp')),
  },
  {
    id: 'format',
    name: 'Format',
    icon: Braces,
    route: '/#/format',
    description: 'Pretty-print and minify any data',
    component: lazy(() => import('../apps/format/FormatApp')),
  },
  {
    id: 'convert',
    name: 'Convert',
    icon: Repeat,
    route: '/#/convert',
    description: 'JSON, YAML, CSV, XML and more',
    component: lazy(() => import('../apps/convert/ConvertApp')),
  },
  {
    id: 'encode',
    name: 'Encode / Decode',
    icon: Binary,
    route: '/#/encode',
    description: 'Base64, URL, JWT, hashes, UUIDs',
    component: lazy(() => import('../apps/encode/EncodeApp')),
  },
];

export const APP_MAP = Object.fromEntries(APPS.map((a) => [a.id, a]));

export function getApp(id) {
  return APP_MAP[id] ?? APP_MAP.editor;
}
