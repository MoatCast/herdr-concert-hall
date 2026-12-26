// Who plays what, how big, and in which words: plain functions, tested by tools/test.mjs.

export const CANVAS = { w: 56, h: 66 }; // one musician, in art pixels
export const LEDGE = 3;
export const STRIP = 31; // two lines of name
const WIDEST = 170;

// Largest first, each with the narrowest place it can have. Other sizes would blur the pixels.
const SIZES = [{ scale: 2, place: 106 }, { scale: 1.5, place: 82 }, { scale: 1, place: 64 }];

/** The largest size at which `count` musicians fit, in as few columns as possible. The smallest size scrolls. */
export function plan(count, width, height) {
  let best;
  for (const { scale, place } of SIZES) {
    const row = Math.ceil(CANVAS.h * scale) + LEDGE + STRIP;
    const fit = Math.floor(height / row);
    const most = Math.max(1, Math.floor(width / place));
    for (let columns = Math.min(2, most); columns <= most; columns++) {
      const needed = Math.max(1, Math.ceil(count / columns));
      const fits = needed <= fit;
      const rows = Math.max(needed, fit);
      best = { scale, columns, rows, row: fits ? height / rows : row, width: Math.min(WIDEST, width / columns) };
      if (fits) return best;
    }
  }
  return best;
}

/** Splits a name over two lines, between words. Herdr shortens a line that is still too long. */
export function twoLines(name, letters) {
  if (name.length <= letters) return [name];
  const last = name.lastIndexOf(" ", letters);
  const space = last > 0 ? last : name.indexOf(" ");
  return space > 0 ? [name.slice(0, space), name.slice(space + 1)] : [name];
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
