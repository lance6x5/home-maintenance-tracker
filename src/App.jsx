/**
 * App shell: header, navigation and hash-based view switching.
 */
import { useEffect, useRef, useState } from 'react';
import { useHashRoute, useTasks } from './hooks.js';
import { checkAndNotify } from './lib/notify.js';
import { buildIssueUrl } from './lib/feedback.js';
import { getVisitCount, formatVisits } from './lib/visits.js';
import Ledger from './views/Ledger.jsx';
import Seasonal from './views/Seasonal.jsx';
import TasksView from './views/TasksView.jsx';
import TaskForm from './views/TaskForm.jsx';
import TaskDetail from './views/TaskDetail.jsx';
import Settings from './views/Settings.jsx';
import Icon from './components/Icons.jsx';

/* global __APP_VERSION__ */
// Injected at build time by vite.config.js (define).
const APP_VERSION = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'dev';

const UA = typeof navigator !== 'undefined' ? navigator.userAgent : '';
const bugUrl = buildIssueUrl('bug', { version: APP_VERSION, userAgent: UA });
const featureUrl = buildIssueUrl('feature', { version: APP_VERSION });

const NAV = [
  { path: '', label: 'Ledger', icon: 'ledger' },
  { path: 'seasonal', label: 'Seasons', icon: 'seasons' },
  { path: 'tasks', label: 'Tasks', icon: 'tasks' },
  { path: 'settings', label: 'Settings', icon: 'settings' }
];

function View({ parts }) {
  const [view, id] = parts;
  switch (view) {
    case undefined: return <Ledger />;
    case 'room': return <Ledger room={id} />;
    case 'seasonal': return <Seasonal season={id} />;
    case 'tasks': return <TasksView />;
    case 'new': return <TaskForm />;
    case 'edit': return <TaskForm id={id} />;
    case 'task': return <TaskDetail id={id} />;
    case 'settings': return <Settings />;
    default:
      return (
        <section className="sheet">
          <h1>Page not found</h1>
          <p>This page isn’t in the ledger. <a href="#/">Back to the ledger</a></p>
        </section>
      );
  }
}

function HearthMark() {
  // A cottage with a hearth fire, drawn in the same line as the icons.
  return (
    <svg className="brand-mark" width="38" height="38" viewBox="0 0 40 40" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M5 18.5 20 6l15 12.5" />
      <path d="M8.5 15.8V34h23V15.8" />
      <path d="M26.5 10.4V5.5h3.6v8" />
      <path d="M14.5 34v-8.2a5.5 5.5 0 0 1 11 0V34" />
      <path d="M20 32.4c-1.9 0-3-1.2-3-2.7 0-1.8 1.5-2.6 2.1-4.3 1.4 1.1 3.9 2.6 3.9 4.4 0 1.5-1.1 2.6-3 2.6z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export default function App() {
  const parts = useHashRoute();
  const store = useTasks();
  const mainRef = useRef(null);
  const checked = useRef(false);
  const [visits, setVisits] = useState(null);
  const active = ['new', 'edit', 'task'].includes(parts[0]) ? 'tasks' : parts[0] === 'room' ? '' : parts[0] || '';

  // On app open, remind about due tasks (only if the user already granted permission).
  useEffect(() => {
    if (store.loaded && !checked.current) {
      checked.current = true;
      checkAndNotify(store.tasks);
    }
  }, [store.loaded, store.tasks]);

  // Anonymous visit count (fails silently; never blocks the app).
  useEffect(() => {
    let alive = true;
    getVisitCount().then((v) => { if (alive && v !== null) setVisits(v); });
    return () => { alive = false; };
  }, []);

  return (
    <>
      <a className="skip-link" href="#main" onClick={(e) => { e.preventDefault(); mainRef.current?.focus(); }}>
        Skip to content
      </a>
      <header className="app-header">
        <div className="header-inner">
          <a className="brand" href="#/">
            <HearthMark />
            <span className="brand-text">
              <span className="brand-name">Hearthkeep</span>
              <span className="brand-tagline">Home care, season by season</span>
            </span>
          </a>
          <nav aria-label="Main">
            <ul className="nav">
              {NAV.map((n) => (
                <li key={n.path}>
                  <a href={`#/${n.path}`} aria-current={active === n.path ? 'page' : undefined}>
                    <Icon name={n.icon} size={20} />
                    <span className="nav-label">{n.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>
      <main id="main" ref={mainRef} tabIndex={-1}>
        {store.error && (
          <div className="alert" role="alert">
            <span>{store.error}</span>
            <button type="button" className="btn btn-small" onClick={store.clearError}>Dismiss</button>
          </div>
        )}
        {store.loaded ? (
          <View parts={parts} />
        ) : (
          <div className="sheet loading-sheet" aria-busy="true">
            <span className="visually-hidden">Opening your ledger…</span>
            <div className="loading-line" style={{ width: '40%' }} />
            <div className="loading-line" />
            <div className="loading-line" style={{ width: '85%' }} />
          </div>
        )}
      </main>
      <footer className="app-footer">
        <div className="footer-inner">
          <p>Your task data stays in this browser; the only outside request is an anonymous visit count. Use Settings to download a backup.</p>
          <p className="footer-meta">
            <span>Hearthkeep <span className="version">v{APP_VERSION}</span></span>
            <span aria-hidden="true">·</span>
            <a href="https://github.com/lance6x5/home-maintenance-tracker/blob/main/CHANGELOG.md">Changelog</a>
            <span className="visits" aria-live="polite" hidden={visits === null}>
              {visits !== null ? <><span aria-hidden="true">· </span>{formatVisits(visits)}</> : ''}
            </span>
          </p>
          <nav className="feedback" aria-labelledby="feedback-heading">
            <h2 id="feedback-heading" className="feedback-heading">Feedback</h2>
            <ul className="feedback-actions">
              <li>
                <a className="btn btn-small" href={bugUrl} target="_blank" rel="noopener noreferrer">
                  Report a bug<span className="visually-hidden"> (opens GitHub in a new tab)</span>
                </a>
              </li>
              <li>
                <a className="btn btn-small" href={featureUrl} target="_blank" rel="noopener noreferrer">
                  Request a feature<span className="visually-hidden"> (opens GitHub in a new tab)</span>
                </a>
              </li>
            </ul>
            <p className="feedback-note">Opens GitHub, where a free account is required. Please don’t include personal data.</p>
          </nav>
          <p className="studio-credit">
            <img src="silverlight-mark.svg" alt="" width="16" height="16" />
            <span>A Silverlight DevTech project</span>
            <span aria-hidden="true">·</span>
            <span>© 2026 Silverlight DevTech</span>
            <span aria-hidden="true">·</span>
            <a href="https://github.com/lance6x5/home-maintenance-tracker/blob/main/LICENSE.md">Noncommercial license</a>
            <span aria-hidden="true">·</span>
            <a href="https://lance6x5.github.io/">More apps</a>
          </p>
        </div>
      </footer>
    </>
  );
}
