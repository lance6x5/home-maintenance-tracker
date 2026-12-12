/**
 * First run: pick the jobs this house needs, room by room, and say whether
 * they were done lately so the ledger doesn't open with everything due today.
 */
import { useState } from 'react';
import { useTasks } from '../hooks.js';
import { TEMPLATES } from '../lib/templates.js';
import { ROOMS } from '../lib/rooms.js';
import { describeSchedule } from '../lib/schedule.js';
import { today } from '../lib/dates.js';
import { useToast } from '../components/Toast.jsx';
import Icon from '../components/Icons.jsx';

const SUGGESTED = ['furnace-filter', 'smoke-co-test', 'smoke-batteries', 'gutters', 'dryer-vent', 'fridge-coils'];

export default function Starter() {
  const store = useTasks();
  const toast = useToast();
  const [picked, setPicked] = useState(() => new Set(SUGGESTED));
  const [recent, setRecent] = useState('unsure');
  const [busy, setBusy] = useState(false);

  const toggle = (id) => {
    const next = new Set(picked);
    if (next.has(id)) next.delete(id); else next.add(id);
    setPicked(next);
  };

  const submit = async (e) => {
    e.preventDefault();
    const chosen = TEMPLATES.filter((t) => picked.has(t.templateId));
    if (chosen.length === 0) return;
    setBusy(true);
    await store.addMany(chosen, recent === 'recent' ? today() : '');
    toast(`Added ${chosen.length} task${chosen.length === 1 ? '' : 's'} to your ledger.`);
  };

  const rooms = ROOMS.filter((r) => TEMPLATES.some((t) => t.room === r.id));

  return (
    <form className="starter" onSubmit={submit}>
      <div className="sheet">
        <h1>Start your house ledger</h1>
        <p className="lede">
          Tick the jobs your home needs. Hearthkeep keeps the dates and rings a bell when each one comes round again.
          You can change any of them later, or write your own.
        </p>

        <div className="starter-rooms">
          {rooms.map((r) => (
            <fieldset key={r.id} className="starter-room">
              <legend><Icon name={r.id} size={22} /> {r.label}</legend>
              {TEMPLATES.filter((t) => t.room === r.id).map((t) => (
                <label key={t.templateId} className="pick">
                  <input type="checkbox" checked={picked.has(t.templateId)} onChange={() => toggle(t.templateId)} />
                  <span>
                    <span className="pick-name">{t.name}</span>
                    <span className="pick-when">{describeSchedule(t.schedule)}</span>
                  </span>
                </label>
              ))}
            </fieldset>
          ))}
        </div>

        <fieldset className="field">
          <legend>Have you done these lately?</legend>
          <div className="radio-row">
            <label>
              <input type="radio" name="recent" value="unsure" checked={recent === 'unsure'} onChange={() => setRecent('unsure')} />
              Not sure, so put the regular ones down as due now
            </label>
            <label>
              <input type="radio" name="recent" value="recent" checked={recent === 'recent'} onChange={() => setRecent('recent')} />
              Yes, recently, so count from today
            </label>
          </div>
        </fieldset>

        <div className="btn-row">
          <button type="submit" className="btn btn-primary" disabled={picked.size === 0 || busy}>
            <Icon name="plus" size={18} />
            {picked.size === 0 ? 'Tick at least one job' : `Add ${picked.size} task${picked.size === 1 ? '' : 's'} to the ledger`}
          </button>
          <a className="btn btn-quiet" href="#/new">Write your own task instead</a>
        </div>
        <p className="hint">Fixed-date jobs, like clearing the gutters, start on their next date either way.</p>
      </div>
    </form>
  );
}
