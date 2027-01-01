/** A small, honest scheduler for the roster demo. Not the production module. */

export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const SLOTS = 3; // opening, middle, closing
export const CREW = 8;

export type Shift = { id: number; day: number; slot: number; crew: number };

const random = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

/** Staffing needs for a week: busier at weekends, assigned to crew without checking. */
export function draft(seed: number): Shift[] {
  const next = random(seed);
  const shifts: Shift[] = [];
  for (let day = 0; day < 7; day++)
    for (let slot = 0; slot < SLOTS; slot++) {
      const needed = day > 3 && slot > 0 ? 3 : day < 2 && slot === 1 ? 1 : 2;
      for (let n = 0; n < needed; n++) {
        // Squaring favours the first few people, which is how lopsided weeks happen.
        shifts.push({ id: shifts.length, day, slot, crew: Math.floor(next() ** 1.7 * CREW) });
      }
    }
  return shifts;
}

/** Shifts that clash with an earlier one: the same person twice in one day. */
export function clashes(shifts: Shift[]): Set<number> {
  const taken = new Set<string>();
  const bad = new Set<number>();
  for (const shift of shifts) {
    const key = `${shift.crew}:${shift.day}`;
    if (taken.has(key)) bad.add(shift.id);
    taken.add(key);
  }
  return bad;
}

/** Gives each shift to whoever is free that day and has worked least so far. */
export function solve(shifts: Shift[]): Shift[] {
  const load = new Array<number>(CREW).fill(0);
  const busy = new Set<string>();
  return shifts.map((shift) => {
    const free = load.map((n, crew) => ({ n, crew })).filter(({ crew }) => !busy.has(`${crew}:${shift.day}`));
    // Keep the original person when they are as good a choice as anyone.
    free.sort((a, b) => a.n - b.n || Number(b.crew === shift.crew) - Number(a.crew === shift.crew) || a.crew - b.crew);
    const { crew } = free[0];
    load[crew]++;
    busy.add(`${crew}:${shift.day}`);
    return { ...shift, crew };
  });
}
