// Who plays what, and how big: plain functions, tested by tools/test.mjs.

export const CANVAS = { w: 56, h: 66 }; // one musician, in art pixels
const PLATE = 28; // the name under a musician

// Largest first. A musician is drawn at 2, 1.5 or 1 times its size: other sizes blur the pixels.
const SIZES = [{ scale: 2, columns: 2 }, { scale: 2, columns: 3 }, { scale: 1.5, columns: 4 }, { scale: 1, columns: 5 }];

/** The largest size at which `count` musicians fit in `height`, and how many rows fill it. The smallest size scrolls. */
export function plan(count, height) {
  for (const size of SIZES) {
    const row = Math.ceil(CANVAS.h * size.scale) + PLATE;
    const fit = Math.floor(height / row);
    const needed = Math.max(1, Math.ceil(count / size.columns));
    const last = size === SIZES[SIZES.length - 1];
    if (needed <= fit || last) {
      const rows = Math.max(needed, fit);
      return { ...size, rows, row: needed <= fit ? height / rows : row };
    }
  }
}

/** Gives each agent without a seat the instrument that the fewest others play. Returns `seats` itself when nobody is new. */
export function seat(seats, addresses, instruments) {
  const known = (a) => instruments.includes(seats[a]);
  if (addresses.every(known)) return seats;
  // Agents that are gone keep their seat (a machine can be away for a while) until the list gets long.
  const next = Object.keys(seats).length > 200 ? Object.fromEntries(addresses.filter(known).map((a) => [a, seats[a]])) : { ...seats };
  const players = (id) => addresses.filter((a) => next[a] === id).length;
  for (const a of addresses) {
    if (known(a)) continue;
    delete next[a];
    next[a] = instruments.reduce((best, id) => (players(id) < players(best) ? id : best));
  }
  return next;
}

/** The agent that has needed the person the longest. From one of those in front, the next longest. */
export function nextBlocked(agents) {
  const start = (a) => a.since ?? Number.MAX_SAFE_INTEGER;
  const blocked = agents.filter((a) => a.status === "blocked").sort((a, b) => start(a) - start(b));
  return blocked[(blocked.findIndex((a) => a.focused) + 1) % blocked.length] ?? null;
}

/** How long an agent has been in its state, in whole minutes or hours. Empty under a minute or when unknown. */
export function waited(since, now) {
  const minutes = since == null ? 0 : Math.floor((now - since) / 60000);
  return minutes < 1 ? "" : minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h`;
}
