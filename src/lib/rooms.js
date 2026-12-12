/**
 * Rooms of the house. A task may name its room; older tasks (and tasks added
 * from a template before rooms existed) fall back to the template's room, and
 * anything else belongs to the whole house.
 */
export const ROOMS = [
  { id: 'kitchen', label: 'Kitchen', short: 'Kitchen' },
  { id: 'bath', label: 'Bathroom', short: 'Bathroom' },
  { id: 'living', label: 'Living room', short: 'Living' },
  { id: 'bedroom', label: 'Bedrooms', short: 'Bedrooms' },
  { id: 'utility', label: 'Utility room', short: 'Utility' },
  { id: 'garden', label: 'Garden & exterior', short: 'Garden' },
  { id: 'whole', label: 'Whole house', short: 'Whole house' }
];

export const ROOM_IDS = ROOMS.map((r) => r.id);
export const DEFAULT_ROOM = 'whole';

/** Rooms for the built-in templates, so existing tasks land somewhere sensible. */
export const TEMPLATE_ROOMS = {
  'furnace-filter': 'utility',
  'smoke-co-test': 'whole',
  'smoke-batteries': 'whole',
  gutters: 'garden',
  'water-heater': 'utility',
  'dryer-vent': 'utility',
  'hvac-service': 'utility',
  weatherstripping: 'whole',
  'faucet-winterize': 'garden',
  'sump-pump': 'utility',
  'fridge-coils': 'kitchen'
};

export function isRoom(id) {
  return ROOM_IDS.includes(id);
}

/** The room a task belongs to. */
export function roomOf(task) {
  if (task && isRoom(task.room)) return task.room;
  const fromTemplate = task && TEMPLATE_ROOMS[task.templateId];
  return fromTemplate || DEFAULT_ROOM;
}

export function roomLabel(id) {
  return ROOMS.find((r) => r.id === id)?.label ?? 'Whole house';
}

/** Count tasks per room, e.g. { kitchen: 2, utility: 4 }. */
export function countByRoom(tasks) {
  const counts = {};
  for (const t of tasks) {
    const r = roomOf(t);
    counts[r] = (counts[r] || 0) + 1;
  }
  return counts;
}
