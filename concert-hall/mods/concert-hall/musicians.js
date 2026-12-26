// The musicians: the beat they share, their poses, their names and their rows. Concert Hall and Orchestra use the same
// copy of this file. It runs no programs, reads no files and makes no network requests.

import { View, div, image, svg } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { nextCommand, run, setAgentOrder, setShared, settings, shared, spaces, window } from "herdr";
import { CAST, MOD } from "./cast.js";
import { CANVAS, LEDGE, STRIP, plan, seat, twoLines, waited } from "./seats.js";

export const ART = `mods/${MOD}/art`;
const BEAT_MS = 300;
const WAIT_MS = 20000; // with the movement stopped, only the waiting times change
const HAND = [0, 1, 2, 2, 1, 0]; // the "!" bubble rises and settles
const WOOD = "#6e4526";
const POSES = ["play-0", "play-1", "play-2", "play-3", "play-4", "play-5", "hand-0", "hand-1", "hand-2", "done", "idle"];

export const STATES = {
  working: { word: "playing", pose: "play", color: "working" },
  blocked: { word: "needs you", pose: "hand", color: "blocked" },
  done: { word: "finished", pose: "done", color: "done" },
  idle: { word: "resting", pose: "idle", color: "idle" },
};
export const stateOf = (a) => STATES[a.status] ?? STATES.idle;
const byId = Object.fromEntries(CAST.map((c) => [c.id, c]));

// One beat for every copy of the mod, so the orchestra keeps time and Herdr draws each beat once.
// The copy with the rows keeps the timer; the others wait for the same promise.
export const beat = { frame: 0, promise: null, resolve: null };
const nextBeat = () => (beat.promise ??= new Promise((resolve) => { beat.resolve = resolve; }));
function strike() {
  if (!still()) beat.frame = (beat.frame + 1) % 6;
  const { resolve } = beat;
  beat.promise = beat.resolve = null;
  resolve?.();
}

export const still = () => Boolean(shared(`${MOD}.still`));
const seats = () => shared(`${MOD}.seats`) ?? {};
export const musician = (address) => byId[seats()[address]] ?? CAST[0];
export const moving = (a) => !still() && (a.status === "working" || a.status === "blocked");
export const waitOf = (a) => (a?.status === "blocked" ? waited(a.since, Date.now()) : "");

export function picture(a, who) {
  const { pose } = stateOf(a);
  const frame = moving(a) ? beat.frame : 0;
  const file = pose === "play" ? `play-${frame}` : pose === "hand" ? `hand-${HAND[frame]}` : pose;
  return `${ART}/${who.id}/${file}.png`;
}

const clean = (title) => (title ?? "").replace(/^[^\p{L}\p{N}\p{Ps}\p{Pi}]+/u, "").trim();

/** The name someone gave the pane or the tab, else what the agent says it is doing, else the program. */
export function nameOf(a) {
  if (a.pane_name) return a.pane_name;
  const tab = spaces().find((s) => s.id === a.space)?.tabs.find((t) => t.id === a.tab);
  if (tab?.named) return tab.name;
  const title = clean(a.app === "codex" ? a.title?.replace(/ \| [^|]*$/, "") : a.title); // Codex adds " | folder"
  return title && title !== a.address ? title : a.program.name;
}

const stop = (_e, cx) => cx.stop_propagation();
export const iconButton = (t, id, icon, label, action) => div().id(id).size(26).flex_none().flex().items_center().justify_center().rounded(6)
  .text_color(t.muted).cursor_pointer().hover((s) => s.bg(t.hover).text_color(t.foreground)).tooltip(label)
  .on_mouse_down("left", stop).on_click((_e, cx) => { cx.stop_propagation(); action(); }).child(svg(icon).size(14));

/** Switches between animated and still musicians. The choice is kept, and the palette entry changes the same one. */
export const stillButton = (t) => iconButton(t, "still", `mods/${MOD}/${still() ? "play" : "pause"}.svg`,
  still() ? "Animate the musicians" : "Keep the musicians still", () => setShared(`${MOD}.still`, !still()));

/** A view that shows musicians. `look` in players() holds the colours: `rows`, `strip` and `ink` (text on red). */
export class Musicians extends View {
  init(_props, cx) {
    this.size = { width: 332, height: 700 };
    this.timer = null;
    this.pace = 0;
    this.live = false; // whether this copy shows movement or a waiting time
    this.arrived = {};
    cx.spawn(async (cx) => {
      for (;;) {
        await nextBeat();
        if (this.live) cx.notify();
      }
    });
  }

  /** Listens for the palette entry that stops and starts the movement. One copy does this. */
  listen(cx) {
    cx.spawn(async (cx) => {
      for (;;) {
        if ((await nextCommand()) === "still") setShared(`${MOD}.still`, !still());
        cx.notify();
      }
    });
  }

  measure(size, cx) {
    const { zoom } = settings();
    this.size = { width: size.width / zoom, height: size.height / zoom };
    cx.notify();
  }

  onBeat() {}

  // The beat runs only while a picture moves or an agent waits, and only while the window can be seen.
  keepTime(cx, list, moves = false) {
    moves ||= list.some(moving);
    this.live = moves || list.some((a) => a.status === "blocked");
    const pace = window()?.visible !== true ? 0 : moves ? BEAT_MS : this.live ? WAIT_MS : 0;
    if (pace === this.pace) return;
    this.timer?.cancel();
    this.pace = pace;
    this.timer = !pace ? null : cx.timer.every(pace, () => {
      if (window()?.visible) {
        this.onBeat();
        return strike();
      }
      this.timer?.cancel();
      this.timer = null;
      this.pace = 0;
    });
  }

  seat(list) {
    const addresses = list.map((a) => a.address);
    setAgentOrder(addresses);
    const now = seats();
    const next = seat(now, addresses, CAST.map((c) => c.id));
    if (next !== now) setShared(`${MOD}.seats`, next);
    return next;
  }

  /** The rows of musicians, filling `width` and `height`. */
  players(t, look, list, seated, width, height) {
    const p = plan(list.length, width, height);
    const rows = Array.from({ length: p.rows }, (_, r) => list.slice(r * p.columns, (r + 1) * p.columns));
    return v_flex().id("risers").flex_1().min_h(0).overflow_y_scroll()
      .children(rows.map((row, r) => this.riser(t, look, row, r, p, seated, list.length > 0)))
      .when(!list.length, (el) => el.child(v_flex().absolute().left(0).right(0).top(0).h(p.row - LEDGE - STRIP).px(16).justify_center().items_center().gap(4)
        .text_size(13).text_center().text_color(t.muted)
        .child("The orchestra is waiting.").child("Start an agent to seat a musician.")));
  }

  riser(t, look, row, r, p, seated, playing) {
    const empty = playing || r > 0 ? p.columns - row.length : 0; // the first row holds the text when no one plays
    return v_flex().relative().w_full().h(p.row).flex_none().bg(look.rows[Math.min(r, look.rows.length - 1)])
      .child(div().absolute().left(0).right(0).bottom(STRIP).h(LEDGE).bg(WOOD))
      .child(div().absolute().left(0).right(0).bottom(0).h(STRIP).bg(look.strip))
      .child(div().flex_1())
      .child(h_flex().w_full().items_end().justify_center().children(row.map((a) => this.chair(t, look, a, p, byId[seated[a.address]] ?? CAST[0])))
        .children(Array.from({ length: empty }, () => h_flex().w(p.width).h(CANVAS.h * p.scale + LEDGE + STRIP).flex_none().justify_center().items_end().pb(LEDGE + STRIP).opacity(0.45)
          .child(image(`${ART}/chair.png`).size(48 * p.scale).mb(-6 * p.scale)))));
  }

  chair(t, look, a, p, who) {
    const state = stateOf(a);
    const name = nameOf(a);
    const blocked = a.status === "blocked";
    const wait = waitOf(a);
    const dot = !blocked && p.scale === 2; // small plates keep the room for the name; the pose shows the state
    const lines = twoLines(name, Math.floor((p.width - (dot ? 29 : 14)) / 5.4));
    const short = wait.replace(/ (\w).*/, "$1");
    if (wait && lines.length === 1) lines.push(wait);
    return v_flex().id(`chair-${a.address}`).w(p.width).flex_none().items_center().cursor_pointer()
      .tooltip(`${name}: ${state.word}${wait && ` for ${wait}`}. ${who.name}, ${a.program.name}, ${a.space_name}`)
      .hover((s) => s.bg("#ffffff0d"))
      .on_click(() => run("agent.focus", { terminal: a.address }))
      .child(image(picture(a, who)).w(CANVAS.w * p.scale).h(CANVAS.h * p.scale))
      .child(h_flex().h(STRIP).mt(LEDGE).w_full().px(2).items_center().justify_center()
        .child(h_flex().max_w_full().min_w(0).px(dot ? 6 : 4).py(1).gap(5).items_center().rounded(4).text_size(11).line_height("13px")
          .font_medium().text_color(blocked ? look.ink : a.status === "idle" ? t.muted : t.foreground)
          .when(blocked, (el) => el.bg(t.blocked))
          .when(!blocked && a.focused, (el) => el.bg(t.selected))
          .when(dot, (el) => el.child(div().size(6).flex_none().rounded(3).bg(t[state.color])))
          .child(v_flex().min_w(0).items_center()
            .child(div().max_w_full().truncate().child(lines[0]))
            .when(lines.length > 1, (el) => el.child(h_flex().max_w_full().min_w(0).gap(4)
              .child(div().min_w(0).truncate().child(lines[1]))
              .when(Boolean(wait) && lines[1] !== wait, (el) => el.child(div().flex_none().font_bold().child(short))))))));
  }

  // A picture takes a moment to load the first time. The poses of a new musician, and the pictures in `more`, are drawn
  // unseen for three seconds, so that none of them vanishes when it changes.
  warmUp(list, seated, more = []) {
    const now = Date.now();
    const fresh = [...new Set(["more", ...list.map((a) => seated[a.address])])].filter((id) => now - (this.arrived[id] ??= now) < 3000);
    const files = fresh.flatMap((id) => (id === "more" ? more : POSES.map((f) => `${id}/${f}`)));
    return div().absolute().left(0).top(0).size(1).overflow_hidden().opacity(0)
      .children(files.map((f) => image(`${ART}/${f}.png`).absolute().left(0).top(0).size(1)));
  }
}
