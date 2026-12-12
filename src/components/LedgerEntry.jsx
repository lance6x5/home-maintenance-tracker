/**
 * One line in the house ledger: what, where, when, and a quick "Done".
 * Due entries carry a bell and a "put off a week" button.
 */
import { useState } from 'react';
import { formatDate, relativeLabel, today } from '../lib/dates.js';
import { describeSchedule, statusOf } from '../lib/schedule.js';
import { roomLabel, roomOf } from '../lib/rooms.js';
import { useTasks } from '../hooks.js';
import { useToast } from './Toast.jsx';
import Icon from './Icons.jsx';

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export default function LedgerEntry({ task }) {
  const store = useTasks();
  const toast = useToast();
  const [inking, setInking] = useState(false);
  const status = statusOf(task);
  const due = status !== 'ok';
  const room = roomOf(task);

  const done = async () => {
    if (inking) return;
    // Draw a line of ink through the entry before it moves to its next date.
    if (!reducedMotion()) {
      setInking(true);
      await wait(320);
    }
    const updated = await store.markDone(task.id, today(), '');
    toast(`“${task.name}” done. Next due ${formatDate(updated.nextDue)}.`, {
      label: 'Undo',
      onClick: () => store.undoDone(task.id)
    });
  };

  const later = async () => {
    const prev = task.nextDue;
    const updated = await store.postpone(task.id, 7);
    toast(`“${task.name}” put off to ${formatDate(updated.nextDue)}.`, {
      label: 'Undo',
      onClick: () => store.setNextDue(task.id, prev)
    });
  };

  return (
    <li className={`entry is-${status}${inking ? ' inking' : ''}`}>
      <span className="entry-mark">
        {due ? (
          <Icon name="bell" size={22} label={status === 'overdue' ? 'Overdue' : 'Due soon'} />
        ) : (
          <Icon name={room} size={20} />
        )}
      </span>
      <div className="entry-body">
        <h3 className="entry-name">
          <a href={`#/task/${task.id}`}>{task.name}</a>
        </h3>
        <p className="entry-meta">
          {roomLabel(room)}
          <span className="sep" aria-hidden="true">·</span>
          {describeSchedule(task.schedule)}
          {task.supplies && (
            <>
              <span className="sep" aria-hidden="true">·</span>
              {task.supplies}
            </>
          )}
        </p>
      </div>
      <p className="entry-due">
        <strong>{relativeLabel(task.nextDue)}</strong>{' '}
        <time dateTime={task.nextDue}>{formatDate(task.nextDue)}</time>
      </p>
      <div className="entry-actions">
        <button
          type="button"
          className={`btn btn-small ${due ? 'btn-primary' : ''}`}
          onClick={done}
          aria-label={`Mark “${task.name}” done today`}
        >
          <Icon name="check" size={18} /> Done
        </button>
        {due && (
          <button
            type="button"
            className="btn btn-small btn-quiet"
            onClick={later}
            aria-label={`Put “${task.name}” off for a week`}
            title="Put off for a week"
          >
            <Icon name="later" size={18} /> Later
          </button>
        )}
      </div>
    </li>
  );
}
