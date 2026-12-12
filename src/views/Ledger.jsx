/**
 * The house ledger (start page): what is ringing now, then everything else
 * under season headings. Room tabs narrow it to one part of the house.
 */
import { useTasks } from '../hooks.js';
import { ledgerSections } from '../lib/schedule.js';
import { ROOMS, countByRoom, isRoom, roomLabel, roomOf } from '../lib/rooms.js';
import { formatDate, relativeLabel } from '../lib/dates.js';
import LedgerEntry from '../components/LedgerEntry.jsx';
import Icon from '../components/Icons.jsx';
import Starter from './Starter.jsx';

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

function summarize(overdue, soon) {
  if (overdue === 0 && soon === 0) return 'Nothing needs doing this week.';
  if (overdue && soon) return `${plural(overdue, 'task is', 'tasks are')} overdue and ${soon} ${soon === 1 ? 'is' : 'are'} due this week.`;
  if (overdue) return `${plural(overdue, 'task is', 'tasks are')} overdue.`;
  return `${plural(soon, 'task is', 'tasks are')} due this week.`;
}

function longToday() {
  return new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
}

export default function Ledger({ room }) {
  const { tasks } = useTasks();
  if (tasks.length === 0) return <Starter />;

  const active = isRoom(room) ? room : null;
  const counts = countByRoom(tasks);
  const shown = active ? tasks.filter((t) => roomOf(t) === active) : tasks;
  const { overdue, soon, seasons } = ledgerSections(shown);
  const ringing = [...overdue, ...soon];
  const next = seasons[0]?.tasks[0];

  return (
    <>
      <header className="page-head">
        <div>
          <h1>{active ? roomLabel(active) : 'The house ledger'}</h1>
          <p className="page-date">{longToday()}</p>
        </div>
        <div className="head-actions">
          <a className="btn btn-primary" href="#/new"><Icon name="plus" size={18} /> Add a task</a>
          <button type="button" className="btn" onClick={() => window.print()}>
            <Icon name="print" size={18} /> Print
          </button>
        </div>
      </header>

      <nav className="room-tabs" aria-label="Rooms">
        <ul>
          <li>
            <a href="#/" aria-current={active ? undefined : 'page'}>
              <Icon name="all" size={22} /> All rooms <span className="n">{tasks.length}</span>
            </a>
          </li>
          {ROOMS.filter((r) => counts[r.id]).map((r) => (
            <li key={r.id}>
              <a href={`#/room/${r.id}`} aria-current={active === r.id ? 'page' : undefined}>
                <Icon name={r.id} size={22} /> <span title={r.label}>{r.short}</span> <span className="n">{counts[r.id]}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="sheet">
        <p className="ledger-summary">
          <span>
            {summarize(overdue.length, soon.length)}
            {ringing.length === 0 && next && <> Next up: {next.name}, {relativeLabel(next.nextDue).toLowerCase()} ({formatDate(next.nextDue)}).</>}
          </span>
        </p>

        {shown.length === 0 && (
          <p className="empty-note">No tasks in this room yet. <a href="#/new">Add one</a> or pick from the <a href="#/tasks">pattern book</a>.</p>
        )}

        {ringing.length > 0 && (
          <section className="ledger-section" aria-labelledby="sec-now">
            <h2 className="ledger-heading" id="sec-now">
              <Icon name="bell" size={26} className="icon ring" /> Ringing now
              <span className="count">{plural(ringing.length, 'task', 'tasks')}</span>
            </h2>
            <ol className="ledger-list">
              {ringing.map((t) => <LedgerEntry key={t.id} task={t} />)}
            </ol>
          </section>
        )}

        {seasons.map((s) => (
          <section className="ledger-section" key={s.key} aria-labelledby={`sec-${s.key}`}>
            <h2 className="ledger-heading" id={`sec-${s.key}`}>
              <Icon name="seasons" size={22} className="icon season-glyph" /> {s.label}
              <span className="count">{plural(s.tasks.length, 'task', 'tasks')}</span>
            </h2>
            <ol className="ledger-list">
              {s.tasks.map((t) => <LedgerEntry key={t.id} task={t} />)}
            </ol>
          </section>
        ))}
      </div>
    </>
  );
}
