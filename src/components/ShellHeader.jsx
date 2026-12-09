import {
  PanelLeft,
  Search,
  WrapText,
  Sun,
  Moon,
  FolderOpen,
  Download,
  Share2,
  Wrench,
  AlignLeft,
  Minimize2,
  ArrowDownAZ,
  Command,
} from 'lucide-react';
import Logo from './Logo';
import IconButton from './IconButton';
import EditableTitle from './EditableTitle';
import Menu from './Menu';
import AppSwitcher from './AppSwitcher';

// The single top bar for the whole suite. Left: sidebar toggle (editor only),
// logo, app switcher, and the editable document title (editor only). Right:
// app-specific controls (editor keeps find/wrap/open/share/download/Tools),
// then the always-present theme toggle and command-palette button.
export default function ShellHeader({
  route,
  onNavigate,
  editor,
  theme,
  onToggleTheme,
  onOpenPalette,
}) {
  const isEditor = route === 'editor';

  const toolsItems = [
    { label: 'Format', icon: AlignLeft, onClick: editor?.onFormat },
    { label: 'Minify JSON', icon: Minimize2, onClick: editor?.onMinify, disabled: !editor?.isJson },
    { label: 'Sort JSON keys', icon: ArrowDownAZ, onClick: editor?.onSortKeys, disabled: !editor?.isJson },
  ];

  return (
    <header className="app-header">
      <div className="header-left">
        {isEditor && (
          <IconButton
            icon={PanelLeft}
            label="Toggle sidebar (Ctrl/Cmd+B)"
            onClick={editor.onToggleSidebar}
          />
        )}
        <Logo />
        <AppSwitcher currentId={route} onPick={onNavigate} />
        {isEditor && (
          <>
            <span className="header-divider" aria-hidden="true" />
            <EditableTitle value={editor.title} onChange={editor.onRename} />
          </>
        )}
      </div>

      <div className="header-right">
        {isEditor && (
          <>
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
          </>
        )}

        <span className="header-divider" aria-hidden="true" />
        <IconButton
          icon={theme === 'dark' ? Sun : Moon}
          label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          onClick={onToggleTheme}
        />
        <IconButton icon={Command} label="Command palette (Ctrl/Cmd+K)" onClick={onOpenPalette} />
      </div>
    </header>
  );
}
