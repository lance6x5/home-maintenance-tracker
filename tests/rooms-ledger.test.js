import { describe, it, expect } from 'vitest';
import { ROOMS, roomOf, roomLabel, countByRoom, isRoom } from '../src/lib/rooms.js';
import { ledgerSections, seasonHeading } from '../src/lib/schedule.js';
import { postpone, createTask } from '../src/lib/tasks.js';
import { sanitizeTask, parseImport, buildExport } from '../src/lib/backup.js';
import { TEMPLATES } from '../src/lib/templates.js';

const task = (name, nextDue, extra = {}) => ({
  id: name, templateId: null, name, schedule: { type: 'interval', every: 1, unit: 'years' },
  notes: '', supplies: '', seasons: [], nextDue, history: [], createdAt: '2026-01-01', ...extra
});

describe('rooms', () => {
  it('uses the stored room, then the template room, then the whole house', () => {
    expect(roomOf(task('a', '2027-01-01', { room: 'kitchen' }))).toBe('kitchen');
    expect(roomOf(task('b', '2027-01-01', { templateId: 'gutters' }))).toBe('garden');
    expect(roomOf(task('c', '2027-01-01'))).toBe('whole');
    expect(roomOf(task('d', '2027-01-01', { room: 'attic-of-doom' }))).toBe('whole');
  });

  it('labels and counts rooms', () => {
    expect(roomLabel('bath')).toBe('Bathroom');
    expect(countByRoom([task('a', '2027-01-01', { room: 'kitchen' }), task('b', '2027-01-01', { templateId: 'fridge-coils' }), task('c', '2027-01-01')]))
      .toEqual({ kitchen: 2, whole: 1 });
    expect(ROOMS.every((r) => isRoom(r.id))).toBe(true);
  });

  it('every template names a real room', () => {
    for (const t of TEMPLATES) expect(isRoom(t.room)).toBe(true);
  });

  it('keeps a valid room through sanitize, export and import, and drops an invalid one', () => {
    const kept = sanitizeTask(task('a', '2027-01-01', { room: 'bath' }));
    expect(kept.room).toBe('bath');
    expect(sanitizeTask(task('b', '2027-01-01', { room: 'moon' }))).not.toHaveProperty('room');
    const { tasks } = parseImport(JSON.stringify(buildExport([kept])));
    expect(tasks[0].room).toBe('bath');
  });

  it('still imports older backups that have no rooms', () => {
    const old = { app: 'home-maintenance-tracker', version: 1, tasks: [{ id: 'x', name: 'Old task', schedule: { type: 'interval', every: 3, unit: 'months' }, nextDue: '2027-02-01', history: [] }] };
    const { tasks, skipped } = parseImport(JSON.stringify(old));
    expect(skipped).toBe(0);
    expect(roomOf(tasks[0])).toBe('whole');
  });

  it('createTask stores the room from a template', () => {
    const t = createTask(TEMPLATES.find((x) => x.templateId === 'fridge-coils'), '', '2026-12-11');
    expect(t.room).toBe('kitchen');
  });
});

describe('ledger', () => {
  it('names seasons, with winter spanning the new year', () => {
    expect(seasonHeading('2026-12-20')).toEqual({ key: 'winter-2026', label: 'Winter 2026–27', season: 'winter' });
    expect(seasonHeading('2027-02-03').key).toBe('winter-2026');
    expect(seasonHeading('2027-04-15')).toEqual({ key: 'spring-2027', label: 'Spring 2027', season: 'spring' });
    expect(seasonHeading('2027-10-01').label).toBe('Fall 2027');
  });

  it('splits overdue, due soon and later tasks under season headings in date order', () => {
    const ref = '2026-12-11';
    const list = [
      task('late', '2026-12-07'), task('today', '2026-12-11'), task('jan', '2027-01-18'),
      task('dec', '2026-12-30'), task('apr', '2027-04-15'), task('mar', '2027-03-15')
    ];
    const { overdue, soon, seasons } = ledgerSections(list, ref);
    expect(overdue.map((t) => t.name)).toEqual(['late']);
    expect(soon.map((t) => t.name)).toEqual(['today']);
    expect(seasons.map((s) => s.label)).toEqual(['Winter 2026–27', 'Spring 2027']);
    expect(seasons[0].tasks.map((t) => t.name)).toEqual(['dec', 'jan']);
    expect(seasons[1].tasks.map((t) => t.name)).toEqual(['mar', 'apr']);
  });
});

describe('postpone', () => {
  it('moves a task that is not yet due by the given days', () => {
    expect(postpone(task('a', '2026-12-20'), 7, '2026-12-11').nextDue).toBe('2026-12-27');
  });
  it('counts from today when the task is overdue or due today', () => {
    expect(postpone(task('a', '2026-12-01'), 7, '2026-12-11').nextDue).toBe('2026-12-18');
    expect(postpone(task('a', '2026-12-11'), 14, '2026-12-11').nextDue).toBe('2026-12-25');
  });
  it('leaves history alone', () => {
    const t = task('a', '2026-12-01', { history: [{ date: '2026-06-01', note: '' }] });
    expect(postpone(t, 7, '2026-12-11').history).toEqual(t.history);
  });
});
