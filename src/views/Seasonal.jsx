/**
 * Seasonal checklist: tasks tagged (or scheduled) for Spring/Summer/Fall/Winter,
 * showing whether each was completed during the latest window of that season.
 */
import { useTasks } from '../hooks.js';
import { formatDate, today } from '../lib/dates.js';
import { SEASONS, currentSeason, doneInSeason, latestSeasonWindow, seasonsForTask } from '../lib/schedule.js';
import { useToast } from '../components/Toast.jsx';
import Icon from '../components/Icons.jsx';

export default function Seasonal({ season }) {
  const store = useTasks();
  const toast = useToast();
  const now = currentSeason();
  const active = SEASONS.some((s) => s.id === season) ? season : now;
  const label = SEASONS.find((s) => s.id === active).label;
  const win = latestSeasonWindow(active);
  const canToggle = active === now;
  const items = store.tasks
    .filter((t) => seasonsForTask(t).includes(active))
    .sort((a, b) => a.name.localeCompare(b.name));
  const doneCount = items.filter((t) => doneInSeason(t, active)).length;

  const toggle = async (t, isDone) => {
    if (isDone) {
      await store.undoDone(t.id);
      toast(`Unticked “${t.name}”.`);
    } else {
      const u = await store.markDone(t.id, today(), 'Seasonal checklist');
      toast(`“${t.name}” done. Next due ${formatDate(u.nextDue)}.`, { label: 'Undo', onClick: () => store.undoDone(t.id) });
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Seasonal checklist</h1>
          <p className="page-date">The jobs that belong to each time of year</p>
        </div>
      </div>
      <nav aria-label="Seasons">
        <ul className="tabs">
          {SEASONS.map((s) => (
            <li key={s.id}>
              <a href={`#/seasonal/${s.id}`} aria-current={s.id === active ? 'page' : undefined}>
                {s.label}{s.id === now && <span className="now">now</span>}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="sheet">
        <h2 className="ledger-heading">
          <Icon name="seasons" size={22} className="icon season-glyph" />
          {canToggle ? `This ${label.toLowerCase()}` : `Last ${label.toLowerCase()}`}
          <span className="count">{formatDate(win.start)} – {formatDate(win.end)}</span>
        </h2>
        {items.length > 0 && (
          <p className="progress-line" aria-live="polite">{doneCount} of {items.length} done{doneCount === items.length ? '. All finished for the season.' : '.'}</p>
        )}
        {!canToggle && items.length > 0 && (
          <p className="muted">This is a look back, so it can’t be ticked here. To log a past date, open the task.</p>
        )}

        {items.length === 0 ? (
          <p className="empty-note">
            Nothing for {label.toLowerCase()} yet. Fixed-date tasks appear here by month on their own; give a regular task a season from its Edit page.
          </p>
        ) : (
          <ul className="checklist">
            {items.map((t) => {
              const isDone = doneInSeason(t, active);
              return (
                <li key={t.id} className={isDone ? 'checked' : ''}>
                  <label>
                    <input type="checkbox" checked={isDone} disabled={!canToggle} onChange={() => toggle(t, isDone)} />
                    <span>{t.name}</span>
                  </label>
                  <a href={`#/task/${t.id}`} className="muted small">next due {formatDate(t.nextDue)}</a>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
}
