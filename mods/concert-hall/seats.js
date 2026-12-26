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

/** The next agent that needs the person, after the one in front. */
export function nextBlocked(agents) {
  const from = agents.findIndex((a) => a.focused) + 1;
  return [...agents.slice(from), ...agents.slice(0, from)].find((a) => a.status === "blocked") ?? null;
}
