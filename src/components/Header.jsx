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
} from 'lucide-react';
import Logo from './Logo';
import IconButton from './IconButton';
import EditableTitle from './EditableTitle';
import Menu from './Menu';

export default function Header({
  title,
  onRename,
  onToggleSidebar,
  onToggleFind,
  findActive,
  wrap,
  onToggleWrap,
  theme,
  onToggleTheme,
  onOpen,
  onDownload,
  onShare,
  isJson,
  onFormat,
  onMinify,
  onSortKeys,
}) {
  const toolsItems = [
    { label: 'Format', icon: AlignLeft, onClick: onFormat },
    { label: 'Minify JSON', icon: Minimize2, onClick: onMinify, disabled: !isJson },
    { label: 'Sort JSON keys', icon: ArrowDownAZ, onClick: onSortKeys, disabled: !isJson },
  ];

  return (
    <header className="app-header">
      <div className="header-left">
        <IconButton icon={PanelLeft} label="Toggle sidebar (Ctrl/Cmd+B)" onClick={onToggleSidebar} />
        <Logo />
        <span className="header-divider" aria-hidden="true" />
        <EditableTitle value={title} onChange={onRename} />
      </div>

      <div className="header-right">
        <div className="control-group" role="group" aria-label="View controls">
          <IconButton
            icon={Search}
            label="Find & replace (Ctrl/Cmd+F)"
            onClick={onToggleFind}
            active={findActive}
            pressed={findActive}
          />
          <IconButton
            icon={WrapText}
            label={`Text wrap ${wrap ? 'on' : 'off'}`}
            onClick={onToggleWrap}
            active={wrap}
            pressed={wrap}
          />
          <IconButton
            icon={theme === 'dark' ? Sun : Moon}
            label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            onClick={onToggleTheme}
          />
        </div>

        <div className="control-group" role="group" aria-label="File actions">
          <Menu trigger={{ icon: Wrench, text: 'Tools', label: 'Tools' }} items={toolsItems} />
          <IconButton icon={FolderOpen} label="Open file" onClick={onOpen} />
          <IconButton icon={Share2} label="Copy share link" onClick={onShare} />
          <button type="button" className="btn btn-primary" onClick={onDownload}>
            <Download size={16} strokeWidth={1.75} aria-hidden="true" />
            <span>Download</span>
          </button>
        </div>
      </div>
    </header>
  );
}
