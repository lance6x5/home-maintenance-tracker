/**
 * Task detail: info, mark-done with date/note, put off for a while,
 * completion history, calendar export, edit and delete.
 */
import { useState } from 'react';
import { navigate, useTasks } from '../hooks.js';
import { formatDate, relativeLabel, today } from '../lib/dates.js';
import { describeSchedule, seasonsForTask, statusOf, SEASONS } from '../lib/schedule.js';
import { roomLabel, roomOf } from '../lib/rooms.js';
import { buildICS, icsFilename } from '../lib/ics.js';
import { downloadText } from '../lib/download.js';
import ConfirmButton from '../components/ConfirmButton.jsx';
import { useToast } from '../components/Toast.jsx';
import Icon from '../components/Icons.jsx';

const LATER = [
  { days: 7, label: '1 week' },
  { days: 14, label: '2 weeks' },
  { days: 30, label: '1 month' }
];

export default function TaskDetail({ id }) {
  const store = useTasks();
  const toast = useToast();
  const task = store.find(id);
  const [date, setDate] = useState(today());
  const [note, setNote] = useState('');

  if (!task) {
    return (
      <section className="sheet">
        <h1>Task not found</h1>
        <p>It may have been deleted. <a href="#/">Back to the ledger</a></p>
      </section>
    );
  }

  const status = statusOf(task);
  const room = roomOf(task);
  const seasons = seasonsForTask(task).map((s) => SEASONS.find((x) => x.id === s).label);

  const done = async (e) => {
    e.preventDefault();
    if (!date || date > today()) return;
    const updated = await store.markDone(task.id, date, note.trim());
    setNote('');
    setDate(today());
    toast(`Logged. Next due ${formatDate(updated.nextDue)}.`, { label: 'Undo', onClick: () => store.undoDone(task.id) });
  };

  const later = async (days) => {
    const prev = task.nextDue;
    const updated = await store.postpone(task.id, days);
    toast(`Put off to ${formatDate(updated.nextDue)}.`, { label: 'Undo', onClick: () => store.setNextDue(task.id, prev) });
  };

  const exportICS = () => {
    downloadText(icsFilename(task.name), buildICS([task]), 'text/calendar');
    toast('Calendar file downloaded. Open it to add the repeating event.');
  };

  return (
    <>
      <a className="back-link" href="#/"><Icon name="back" size={18} /> Back to the ledger</a>
      <article className="sheet">
        <h1>{task.name}</h1>
        <div className="detail-head">
          <span className="chip"><Icon name={room} size={18} /> {roomLabel(room)}</span>
          <p className={`due-line ${status}`}>
            {status !== 'ok' && <Icon name="bell" size={22} />}
            <span><strong>{relativeLabel(task.nextDue)}</strong> · <time dateTime={task.nextDue}>{formatDate(task.nextDue)}</time></span>
          </p>
        </div>
        <dl className="facts">
          <dt>Repeats</dt><dd>{describeSchedule(task.schedule)}</dd>
          {task.supplies && (<><dt>Supplies</dt><dd>{task.supplies}</dd></>)}
          {seasons.length > 0 && (<><dt>Seasons</dt><dd>{seasons.join(', ')}</dd></>)}
          {task.notes && (<><dt>Notes</dt><dd className="pre">{task.notes}</dd></>)}
        </dl>
      </article>

      <div className="detail-grid">
        <div>
          <section aria-labelledby="done-h" className="panel">
            <h2 id="done-h"><Icon name="check" size={22} /> Mark done</h2>
            <form onSubmit={done} className="inline-form">
              <div className="field">
                <label htmlFor="d-date">Date done</label>
                <input id="d-date" type="date" value={date} max={today()} required onChange={(e) => setDate(e.target.value)} />
              </div>
              <div className="field grow">
                <label htmlFor="d-note">Note (optional)</label>
                <input id="d-note" value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Used a MERV 11 filter" />
              </div>
              <button type="submit" className="btn btn-primary"><Icon name="check" size={18} /> Mark done</button>
            </form>
          </section>

          <section aria-labelledby="later-h" className="panel group">
            <h2 id="later-h"><Icon name="later" size={22} /> Can’t get to it yet?</h2>
            <p className="muted">Put it off without logging it as done. {status === 'overdue' ? 'Counted from today.' : 'Counted from its due date.'}</p>
            <div className="later-row">
              {LATER.map((l) => (
                <button key={l.days} type="button" className="btn btn-small" onClick={() => later(l.days)}>
                  {l.label}
                </button>
              ))}
            </div>
          </section>
        </div>

        <section aria-labelledby="hist-h" className="panel">
          <h2 id="hist-h"><Icon name="ledger" size={22} /> History <span className="count">({task.history.length})</span></h2>
          {task.history.length === 0 ? (
            <p className="muted">Not done yet. Each time you mark it done, the date and your note are kept here.</p>
          ) : (
            <>
              <ol className="history">
                {task.history.map((h, i) => (
                  <li key={`${h.date}-${i}`}>
                    <time dateTime={h.date}>{formatDate(h.date)}</time>
                    <span className="muted">{h.note || 'Done'}</span>
                  </li>
                ))}
              </ol>
              <button type="button" className="btn btn-small btn-quiet" onClick={() => { store.undoDone(task.id); toast('Removed the latest entry.'); }}>
                <Icon name="undo" size={18} /> Undo latest entry
              </button>
            </>
          )}
        </section>
      </div>

      <section aria-labelledby="act-h" className="group">
        <h2 id="act-h" className="visually-hidden">More actions</h2>
        <div className="btn-row">
          <a className="btn" href={`#/edit/${task.id}`}><Icon name="edit" size={18} /> Edit</a>
          <button type="button" className="btn" onClick={exportICS}><Icon name="calendar" size={18} /> Add to calendar (.ics)</button>
        </div>
        <p className="hint">The calendar file holds a repeating event, so your calendar app can remind you even when Hearthkeep is closed.</p>
        <ConfirmButton
          label={<><Icon name="trash" size={18} /> Delete task</>}
          prompt={`Delete “${task.name}” and its history?`}
          confirmLabel="Yes, delete"
          onConfirm={async () => {
            await store.remove(task.id);
            toast('Task deleted.');
            navigate('');
          }}
        />
      </section>
    </>
  );
}
