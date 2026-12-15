import { useRef, useState } from 'react';
import { Database, Download, Upload, Trash2, Keyboard, HardDriveDownload, Ticket } from 'lucide-react';
import { downloadBackup, importBackup, storageInfo, lastBackup, clearAllData } from '../../lib/backup';
import { usePersistedState } from '../../hooks/usePersistedState';
import './SettingsApp.css';

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);
const mod = isMac ? '⌘' : 'Ctrl';

const SHORTCUTS = [
  { keys: `${mod} K`, desc: 'Command palette' },
  { keys: `${mod} J`, desc: 'Toggle tasks panel' },
  { keys: `${mod} B`, desc: 'Toggle notes sidebar (editor)' },
  { keys: `${mod} L`, desc: 'New note (editor)' },
  { keys: `${mod} F`, desc: 'Find (editor)' },
  { keys: `${mod} H`, desc: 'Find & replace (editor)' },
  { keys: `${mod} S`, desc: 'Download note (editor)' },
  { keys: `${mod} +  /  ${mod} -`, desc: 'Font size up / down' },
  { keys: 'Esc', desc: 'Close panels & menus' },
];

function fmtBytes(b) {
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / 1024 / 1024).toFixed(2)} MB`;
}

function fmtAgo(ts) {
  if (!ts) return 'never';
  const days = Math.floor((Date.now() - ts) / 86400000);
  if (days <= 0) return 'today';
  if (days === 1) return 'yesterday';
  return `${days} days ago`;
}

export default function SettingsApp() {
  const fileRef = useRef(null);
  const [info] = useState(() => storageInfo());
  const [last, setLast] = useState(() => lastBackup());
  const [msg, setMsg] = useState(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [jiraBase, setJiraBase] = usePersistedState('jiraBaseUrl', '');
  const [jiraTicketPath, setJiraTicketPath] = usePersistedState('jiraTicketPath', 'browse/{ticket}');

  function doExport() {
    const n = downloadBackup();
    setLast(lastBackup());
    setMsg(`Backup downloaded (${n} item${n === 1 ? '' : 's'}).`);
  }

  function onFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const n = importBackup(String(reader.result ?? ''));
        setMsg(`Imported ${n} item${n === 1 ? '' : 's'}. Reloading…`);
        setTimeout(() => window.location.reload(), 800);
      } catch (err) {
        setMsg(err?.message || 'Import failed.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  function doClear() {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    clearAllData();
    window.location.reload();
  }

  return (
    <div className="tool-app">
      <div className="set-scroll">
        <div className="set-wrap">
          <section className="set-card">
            <h2 className="set-h">
              <HardDriveDownload size={18} aria-hidden="true" /> Backup &amp; Restore
            </h2>
            <p className="set-p">
              Everything you create — notes, tasks, calendar reminders, timezones, settings — is
              stored only in this browser and is lost if you clear your cache. Download a backup now
              and then, or import one to restore. Last backup: <strong>{fmtAgo(last)}</strong>.
            </p>
            <div className="set-actions">
              <button type="button" className="btn btn-primary" onClick={doExport}>
                <Download size={16} aria-hidden="true" /> Download backup
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => fileRef.current?.click()}>
                <Upload size={16} aria-hidden="true" /> Import backup…
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json,.json"
                onChange={onFile}
                style={{ display: 'none' }}
              />
            </div>
          </section>

          <section className="set-card">
            <h2 className="set-h">
              <Database size={18} aria-hidden="true" /> Storage
            </h2>
            <p className="set-p">
              {info.keyCount} stored item{info.keyCount === 1 ? '' : 's'} · about {fmtBytes(info.bytes)} used.
            </p>
            <div className="set-actions">
              <button
                type="button"
                className={`btn ${confirmClear ? 'set-danger' : 'btn-secondary'}`}
                onClick={doClear}
              >
                <Trash2 size={16} aria-hidden="true" />
                {confirmClear ? ' Click again to erase everything' : ' Clear all data'}
              </button>
              {confirmClear && (
                <button type="button" className="btn btn-secondary" onClick={() => setConfirmClear(false)}>
                  Cancel
                </button>
              )}
            </div>
          </section>

          <section className="set-card">
            <h2 className="set-h">
              <Ticket size={18} aria-hidden="true" /> Jira
            </h2>
            <p className="set-p">
              Set the site URL and ticket route so an ID like <strong>PROJ-123</strong> becomes a clickable
              link. Use <strong>{'{ticket}'}</strong> where the ID belongs. You can also paste a full ticket URL
              on a task.
            </p>
            <input
              type="url"
              className="set-input"
              placeholder="https://yourteam.atlassian.net"
              value={jiraBase}
              onChange={(e) => setJiraBase(e.target.value)}
              aria-label="Jira base URL"
            />
            <input
              type="text"
              className="set-input"
              placeholder="browse/{ticket}"
              value={jiraTicketPath}
              onChange={(e) => setJiraTicketPath(e.target.value)}
              aria-label="Jira ticket route pattern"
            />
          </section>

          <section className="set-card">
            <h2 className="set-h">
              <Keyboard size={18} aria-hidden="true" /> Keyboard shortcuts
            </h2>
            <ul className="set-keys">
              {SHORTCUTS.map((s) => (
                <li key={s.keys}>
                  <kbd>{s.keys}</kbd>
                  <span>{s.desc}</span>
                </li>
              ))}
            </ul>
          </section>

          {msg && (
            <p className="set-msg" role="status">
              {msg}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
