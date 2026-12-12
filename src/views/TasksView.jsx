/**
 * Tasks view: every task room by room, plus the pattern book of built-in
 * templates that haven't been added yet.
 */
import { useTasks } from '../hooks.js';
import { TEMPLATES } from '../lib/templates.js';
import { describeSchedule, statusOf } from '../lib/schedule.js';
import { formatDate, relativeLabel } from '../lib/dates.js';
import { ROOMS, roomOf } from '../lib/rooms.js';
import { useToast } from '../components/Toast.jsx';
import Icon from '../components/Icons.jsx';

const STATUS_WORD = { overdue: 'Overdue', soon: 'Due soon', ok: 'On track' };

export default function TasksView() {
  const store = useTasks();
  const toast = useToast();
  const enabled = new Set(store.tasks.map((t) => t.templateId).filter(Boolean));
  const available = TEMPLATES.filter((t) => !enabled.has(t.templateId));
  const byName = (a, b) => a.name.localeCompare(b.name);

  const addTemplate = async (tpl) => {
    const task = await store.add(tpl);
    toast(`Added “${task.name}”. First due ${formatDate(task.nextDue)}.`, {
      label: 'Undo',
      onClick: () => store.remove(task.id)
    });
  };

  const addAll = async () => {
    const created = await store.addMany(available);
    toast(`Added ${created.length} tasks to the ledger.`);
  };

  const roomsWithTasks = ROOMS.map((r) => ({ ...r, tasks: store.tasks.filter((t) => roomOf(t) === r.id).sort(byName) }))
    .filter((r) => r.tasks.length);

  return (
    <>
      <div className="title-row">
        <div>
          <h1>All tasks</h1>
          <p className="page-date">{store.tasks.length === 0 ? 'Nothing written down yet' : `${store.tasks.length} task${store.tasks.length === 1 ? '' : 's'}, room by room`}</p>
        </div>
        <a className="btn btn-primary" href="#/new"><Icon name="plus" size={18} /> Write a new task</a>
      </div>

      <div className="sheet">
        {roomsWithTasks.length === 0 ? (
          <p className="empty-note">No tasks yet. Add some from the pattern book below, or write your own.</p>
        ) : (
          roomsWithTasks.map((r) => (
            <section key={r.id} className="room-group" aria-labelledby={`room-${r.id}`}>
              <h2 id={`room-${r.id}`}>
                <Icon name={r.id} size={22} /> {r.label}
                <span className="count">{r.tasks.length}</span>
              </h2>
              <ul className="row-list">
                {r.tasks.map((t) => {
                  const st = statusOf(t);
                  return (
                    <li key={t.id} className="row">
                      <div className="row-main">
                        <div className="row-title"><a href={`#/task/${t.id}`}>{t.name}</a></div>
                        <div className="muted">{describeSchedule(t.schedule)} · next {formatDate(t.nextDue)}</div>
                      </div>
                      <span className={`status-word ${st}`} title={relativeLabel(t.nextDue)}>{STATUS_WORD[st]}</span>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))
        )}
      </div>

      <section aria-labelledby="tpl-h" className="group panel">
        <h2 id="tpl-h"><Icon name="ledger" size={22} /> The pattern book</h2>
        {available.length === 0 ? (
          <p className="muted">Every built-in task is already in your ledger.</p>
        ) : (
          <>
            <p className="muted">
              Common jobs, ready to add. Regular ones start due today (change the date if you did it recently);
              fixed-date ones start on their next date.
            </p>
            <ul className="row-list">
              {available.map((tpl) => (
                <li key={tpl.templateId} className="row">
                  <div className="row-main">
                    <div className="row-title">{tpl.name}</div>
                    <div className="muted">{ROOMS.find((r) => r.id === tpl.room)?.label} · {describeSchedule(tpl.schedule)}</div>
                  </div>
                  <button type="button" className="btn btn-small" onClick={() => addTemplate(tpl)} aria-label={`Add ${tpl.name}`}>
                    <Icon name="plus" size={18} /> Add
                  </button>
                </li>
              ))}
            </ul>
            {available.length > 1 && (
              <div className="btn-row">
                <button type="button" className="btn" onClick={addAll}>Add all {available.length}</button>
              </div>
            )}
          </>
        )}
      </section>
    </>
  );
}
