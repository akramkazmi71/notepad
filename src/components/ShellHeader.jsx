import {
  PanelLeft,
  Search,
  WrapText,
  FolderOpen,
  Download,
  Share2,
  Wrench,
  AlignLeft,
  Minimize2,
  ArrowDownAZ,
  Command,
  ListTodo,
  Settings,
} from 'lucide-react';
import Logo from './Logo';
import IconButton from './IconButton';
import EditableTitle from './EditableTitle';
import Menu from './Menu';
import AppTabs from './AppTabs';
import ThemePicker from './ThemePicker';
import { ThemeFlair } from './flair';

// Two bars for the suite. The top bar is navigation + always-present controls:
// logo, the inline app bar, and the tasks / theme / command buttons. On the
// editor a second toolbar row holds the editor-only tools (sidebar toggle +
// document title on the left; find/wrap + Tools/open/share/download on the
// right), so the top bar never gets crowded.
export default function ShellHeader({
  route,
  onNavigate,
  editor,
  onOpenPalette,
  onToggleTasks,
  tasksOpen,
  openTaskCount = 0,
}) {
  const isEditor = route === 'editor';

  const toolsItems = [
    { label: 'Format', icon: AlignLeft, onClick: editor?.onFormat },
    { label: 'Minify JSON', icon: Minimize2, onClick: editor?.onMinify, disabled: !editor?.isJson },
    { label: 'Sort JSON keys', icon: ArrowDownAZ, onClick: editor?.onSortKeys, disabled: !editor?.isJson },
  ];

  return (
    <>
      <header className="app-header">
        <ThemeFlair />
        <div className="header-left">
          <Logo />
          <AppTabs currentId={route} onPick={onNavigate} />
        </div>

        <div className="header-right">
          <button
            type="button"
            className={`icon-btn task-toggle ${tasksOpen ? 'active' : ''}`.trim()}
            onClick={onToggleTasks}
            aria-label="Toggle tasks (Ctrl/Cmd+J)"
            title="Toggle tasks (Ctrl/Cmd+J)"
            aria-pressed={tasksOpen}
          >
            <ListTodo size={18} strokeWidth={1.75} aria-hidden="true" />
            {openTaskCount > 0 && <span className="task-badge">{openTaskCount}</span>}
          </button>
          <ThemePicker />
          <IconButton icon={Command} label="Command palette (Ctrl/Cmd+K)" onClick={onOpenPalette} />
          <IconButton
            icon={Settings}
            label="Settings"
            onClick={() => onNavigate('settings')}
            active={route === 'settings'}
          />
        </div>
      </header>

      {isEditor && (
        <div className="editor-bar">
          <div className="editor-bar-left">
            <IconButton
              icon={PanelLeft}
              label="Toggle sidebar (Ctrl/Cmd+B)"
              onClick={editor.onToggleSidebar}
            />
            <EditableTitle value={editor.title} onChange={editor.onRename} />
          </div>

          <div className="editor-bar-right">
            <div className="control-group" role="group" aria-label="View controls">
              <IconButton
                icon={Search}
                label="Find & replace (Ctrl/Cmd+F)"
                onClick={editor.onToggleFind}
                active={editor.findActive}
                pressed={editor.findActive}
              />
              <IconButton
                icon={WrapText}
                label={`Text wrap ${editor.wrap ? 'on' : 'off'}`}
                onClick={editor.onToggleWrap}
                active={editor.wrap}
                pressed={editor.wrap}
              />
            </div>
            <div className="control-group" role="group" aria-label="File actions">
              <Menu trigger={{ icon: Wrench, text: 'Tools', label: 'Tools' }} items={toolsItems} />
              <IconButton icon={FolderOpen} label="Open file" onClick={editor.onOpen} />
              <IconButton icon={Share2} label="Copy share link" onClick={editor.onShare} />
              <button type="button" className="btn btn-primary" onClick={editor.onDownload}>
                <Download size={16} strokeWidth={1.75} aria-hidden="true" />
                <span>Download</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
