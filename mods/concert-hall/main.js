// Concert Hall: your coding agents as an orchestra. https://github.com/MoatCast/herdr-concert-hall
// One mod draws four parts of the layout, picked by props().role: the hall (none), "top", "pane" and "status".
// It runs no programs, reads no files and makes no network requests.

import { View, div, image, svg } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { agents, home, nextCommand, panes, props, run, setAgentOrder, setShared, settings, shared, spaces, theme, window } from "herdr";
import { CAST } from "./cast.js";
import { CANVAS, nextBlocked, plan, seat } from "./seats.js";

const ART = "mods/concert-hall/art";
const BEAT_MS = 300;
const STAGE_H = 240;
const HEADER_ROWS = 27; // art pixel rows of a musician that a terminal header shows
const HAND = [0, 1, 2, 2, 1, 0]; // the "!" bubble rises and settles
const RISERS = ["#2a1b13", "#322017", "#3a251a"];

const STATES = {
  working: { word: "playing", pose: "play", color: "working" },
  blocked: { word: "needs you", pose: "hand", color: "blocked" },
  done: { word: "finished", pose: "done", color: "done" },
  idle: { word: "resting", pose: "idle", color: "idle" },
};
const stateOf = (a) => STATES[a.status] ?? STATES.idle;
const byId = Object.fromEntries(CAST.map((c) => [c.id, c]));

// One beat for every copy of the mod, so the orchestra keeps time and Herdr draws each beat once.
// The hall keeps the timer; the terminal headers wait for the same promise.
const beat = { frame: 0, promise: null, resolve: null };
const nextBeat = () => (beat.promise ??= new Promise((resolve) => { beat.resolve = resolve; }));
function strike() {
  beat.frame = (beat.frame + 1) % 6;
  const { resolve } = beat;
  beat.promise = beat.resolve = null;
  resolve?.();
}

const still = () => Boolean(shared("concert-hall.still"));
const seats = () => shared("concert-hall.seats") ?? {};
const musician = (address) => byId[seats()[address]] ?? CAST[0];
const moving = (a) => !still() && (a.status === "working" || a.status === "blocked");

function picture(a, who) {
  const { pose } = stateOf(a);
  const frame = moving(a) ? beat.frame : 0;
  const file = pose === "play" ? `play-${frame}` : pose === "hand" ? `hand-${HAND[frame]}` : pose;
  return `${ART}/${who.id}/${file}.png`;
}

const clean = (title) => (title ?? "").replace(/^[^\p{L}\p{N}\p{Ps}\p{Pi}]+/u, "").trim();

/** The name someone gave the pane or the tab, else what the agent says it is doing, else the program. */
function nameOf(a) {
  if (a.pane_name) return a.pane_name;
  const tab = spaces().find((s) => s.id === a.space)?.tabs.find((t) => t.id === a.tab);
  if (tab?.named) return tab.name;
  const title = clean(a.title);
  return title && title !== a.address ? title : a.program.name;
}

const folder = (cwd) => (cwd === home() ? "~" : (cwd ?? "").split(/[\\/]/).pop());

const stop = (_e, cx) => cx.stop_propagation();
const iconButton = (t, id, icon, label, action) => div().id(id).size(26).flex_none().flex().items_center().justify_center().rounded(6)
  .text_color(t.muted).cursor_pointer().hover((s) => s.bg(t.hover).text_color(t.foreground)).tooltip(label)
  .on_mouse_down("left", stop).on_click((_e, cx) => { cx.stop_propagation(); action(); }).child(svg(icon).size(14));

export default class ConcertHall extends View {
  init(_props, cx) {
    this.role = props()?.role ?? "hall";
    this.size = { width: 332, height: 700 };
    this.hovered = false;
    this.timer = null;
    if (this.role === "hall" || this.role === "pane") {
      cx.spawn(async (cx) => {
        for (;;) {
          await nextBeat();
          if (this.moves) cx.notify();
        }
      });
    }
    if (this.role === "hall") {
      cx.spawn(async (cx) => {
        for (;;) {
          if ((await nextCommand()) === "still") setShared("concert-hall.still", !still());
          cx.notify();
        }
      });
    }
  }

  // The beat runs only while someone plays or has a hand up, and only while the window can be seen.
  keepTime(cx) {
    const on = this.moves && window()?.visible === true;
    if (on && !this.timer) {
      this.timer = cx.timer.every(BEAT_MS, () => {
        if (window()?.visible) return strike();
        this.timer?.cancel();
        this.timer = null;
      });
    } else if (!on && this.timer) {
      this.timer.cancel();
      this.timer = null;
    }
  }

  render(cx) {
    if (this.role === "top") return this.top();
    if (this.role === "status") return this.status();
    if (this.role === "pane") return this.pane();
    return this.hall(cx);
  }

  top() {
    const t = theme();
    const lights = window()?.platform === "macos" && !window()?.fullscreen;
    return h_flex().size_full().pl(lights ? 82 : 14).pr(8).gap(2).items_center().bg(t.chrome)
      .child(div().flex_1().truncate().text_size(14).font_semibold().text_color(t.foreground).child("Concert Hall"))
      .child(iconButton(t, "search", "mods/workspace-chrome/search.svg", "Search", () => run("mod.open", { name: "picker" })))
      .child(iconButton(t, "machine", "mods/workspace-chrome/server.svg", "Add machine", () => run("mod.open", { name: "machine-add" })))
      .child(iconButton(t, "settings", "mods/workspace-chrome/settings.svg", "Settings", () => run("app.settings")));
  }

  hall(cx) {
    const t = theme();
    const list = agents();
    const addresses = list.map((a) => a.address);
    setAgentOrder(addresses);
    const now = seats();
    const next = seat(now, addresses, CAST.map((c) => c.id));
    if (next !== now) setShared("concert-hall.seats", next);
    this.moves = list.some(moving);
    this.keepTime(cx);

    const showStage = this.size.height >= STAGE_H + 170; // a short window keeps the musicians, not the stage
    const p = plan(list.length, this.size.height - (showStage ? STAGE_H : 0));
    const rows = Array.from({ length: p.rows }, (_, r) => list.slice(r * p.columns, (r + 1) * p.columns));
    return v_flex().id("hall").size_full().bg(RISERS[0]).overflow_hidden()
      .on_size_change((size, cx) => {
        const { zoom } = settings();
        this.size = { width: size.width / zoom, height: size.height / zoom };
        cx.notify();
      })
      .when(showStage, (el) => el.child(this.stage(list)))
      .child(v_flex().id("risers").flex_1().min_h(0).overflow_y_scroll()
        .children(rows.map((row, r) => this.riser(t, row, r, p, next)))
        .when(!list.length, (el) => el.child(v_flex().absolute().left(0).right(0).top(0).h(p.row - 28).px(30).justify_center().items_center().gap(4)
          .text_size(13).text_color(t.muted)
          .child("The orchestra is waiting.").child("Start an agent to seat a musician."))));
  }

  stage(list) {
    const conducts = !still() && list.some((a) => a.status === "working");
    const blocked = nextBlocked(list);
    const count = list.filter((a) => a.status === "blocked").length;
    return div().id("stage").relative().w_full().h(STAGE_H).flex_none().overflow_hidden()
      .child(image(`${ART}/stage.png`).absolute().left(0).top(0).w(332).h(STAGE_H))
      .child(div().id("conductor").absolute().left(128).bottom(10).w(76).h(106)
        .tooltip(blocked ? `Go to ${nameOf(blocked)}${count > 1 ? ` (${count} agents need you)` : ""}` : "No agent needs you")
        .when(Boolean(blocked), (el) => el.cursor_pointer().on_click(() => run("agent.focus", { terminal: blocked.address })))
        .child(image(`${ART}/conductor/${conducts ? `beat-${beat.frame}` : "still"}.png`).w(76).h(106)));
  }

  riser(t, row, r, p, seated) {
    return v_flex().w_full().h(p.row).flex_none().bg(RISERS[Math.min(r, RISERS.length - 1)])
      .child(div().flex_1())
      .child(h_flex().w_full().justify_center().children(row.map((a) => this.chair(t, a, p, byId[seated[a.address]] ?? CAST[0]))))
      .when(!row.length, (el) => el.child(div().h(3).w_full().bg("#6e4526")).child(div().h(25).w_full().bg("#1d130d")));
  }

  chair(t, a, p, who) {
    const state = stateOf(a);
    const name = nameOf(a);
    const blocked = a.status === "blocked";
    const width = 332 / p.columns;
    return v_flex().id(`chair-${a.address}`).w(width).flex_none().items_center().cursor_pointer()
      .tooltip(`${name}: ${state.word}. ${who.name}, ${a.program.name}, ${a.space_name}`)
      .hover((s) => s.bg("#ffffff0d"))
      .on_click(() => run("agent.focus", { terminal: a.address }))
      .child(image(picture(a, who)).w(CANVAS.w * p.scale).h(CANVAS.h * p.scale))
      .child(div().h(3).w_full().bg("#6e4526"))
      .child(h_flex().h(25).w_full().px(3).items_center().justify_center().bg("#1d130d")
        .child(h_flex().max_w_full().min_w(0).h(19).px(6).gap(5).items_center().rounded(4).text_size(p.scale === 2 && p.columns === 2 ? 12.5 : 11)
          .font_medium().text_color(blocked ? "#17130F" : a.status === "idle" ? t.muted : t.foreground)
          .when(blocked, (el) => el.bg(t.blocked))
          .when(!blocked && a.focused, (el) => el.bg(t.selected))
          .when(!blocked, (el) => el.child(div().size(6).flex_none().rounded(3).bg(t[state.color])))
          .child(div().min_w(0).truncate().child(name))));
  }

  pane() {
    const t = theme();
    const { pane } = props();
    const all = panes();
    const p = all.find((x) => x.pane === pane);
    if (!p) return div();
    const a = agents().find((x) => x.pane === pane);
    this.moves = Boolean(a && moving(a));
    const head = h_flex().id(`head-${pane}`).size_full().pl(10).pr(12).gap(10).items_center()
      .bg(a?.status === "blocked" ? "#3A211A" : t.surface).border_b(1).border_color(a?.status === "blocked" ? t.blocked : t.border)
      .on_hover((hovered, cx) => { this.hovered = hovered; cx.notify(); })
      .on_click(() => run("pane.focus", { pane }));
    const button = (icon, label, command, args) => iconButton(t, `${icon}-${pane}`, `mods/pane/${icon}.svg`, label, () => run(command, args));
    const place = p.branch ? `${folder(p.cwd)} · ${p.branch}` : folder(p.cwd);
    const icon = p.program?.icon && (p.program.tint ? svg(p.program.icon).text_color(t.muted) : image(p.program.icon)).size(15).flex_none();
    if (a) {
      const who = musician(a.address);
      const state = stateOf(a);
      head.child(div().relative().flex_none().self_end().w(CANVAS.w * 2 - 28).h(HEADER_ROWS * 2).overflow_hidden()
        .child(image(picture(a, who)).absolute().left(-14).top(-who.top[state.pose] * 2).w(CANVAS.w * 2).h(CANVAS.h * 2)))
        .child(v_flex().flex_1().min_w(0).gap(1)
          .child(div().truncate().text_size(14).font_semibold().text_color(t.foreground).child(nameOf(a)))
          .child(div().truncate().text_size(12).text_color(t.muted).child([who.name, a.program.name, place].filter(Boolean).join(" · "))))
        .when(!this.hovered, (el) => el.child(h_flex().flex_none().h(24).px(10).rounded(12).items_center().bg(`${t[state.color]}26`)
          .text_size(12).font_semibold().text_color(t[state.color]).child(state.word)));
    } else {
      head.when(Boolean(icon), (el) => el.child(icon))
        .child(div().flex_none().max_w(260).truncate().text_size(13).font_medium().text_color(t.foreground).child(p.name || p.program?.name || p.title || "Terminal"))
        .child(div().flex_1().min_w(0).truncate().text_size(12).text_color(t.muted).child(place));
    }
    return head.when(this.hovered || p.zoomed, (el) => el.child(h_flex().flex_none().gap(2)
      .child(button("split-right", "Split right", "pane.split", { direction: "right", pane }))
      .child(button("split-down", "Split down", "pane.split", { direction: "down", pane }))
      .child(button(p.zoomed ? "unzoom" : "zoom", p.zoomed ? "Show all panes" : "Zoom", "pane.zoom", { pane }))
      .child(button("close", "Close", "pane.close", { pane }))));
  }

  status() {
    const t = theme();
    const list = agents();
    const counts = Object.entries(STATES).map(([status, s]) => ({ ...s, status, n: list.filter((a) => (STATES[a.status] ? a.status : "idle") === status).length }));
    const blocked = nextBlocked(list);
    return h_flex().size_full().px(16).gap(20).items_center().bg(t.chrome).border_t(1).border_color(t.border).text_size(12.5).text_color(t.muted)
      .children(counts.filter((c) => c.n).map((c) => h_flex().id(`count-${c.status}`).gap(7).items_center()
        .when(c.status === "blocked", (el) => el.text_color(t.blocked).cursor_pointer().on_click(() => run("agent.focus", { terminal: blocked.address })))
        .child(div().size(7).rounded(4).bg(t[c.color])).child(`${c.n} ${c.status === "blocked" && c.n > 1 ? "need you" : c.word}`)))
      .when(!list.length, (el) => el.child("No agents"))
      .child(div().flex_1())
      .child(div().id("assieme").cursor_pointer().hover((s) => s.text_color(t.foreground)).tooltip("Open assieme.dev")
        .on_click((_e, cx) => cx.open_url("https://assieme.dev")).child("Musicians from Assieme"));
  }
}
