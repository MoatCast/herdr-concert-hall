// Concert Hall: your coding agents as an orchestra. https://github.com/MoatCast/herdr-concert-hall
// One mod draws four parts of the layout, picked by props().role: the hall (none), "top", "pane" and "status".
// It runs no programs, reads no files and makes no network requests.

import { div, image, svg } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { agents, home, panes, props, run, theme, window } from "herdr";
import { ART, Musicians, STATES, beat, iconButton, moving, musician, nameOf, picture, stateOf, still, stillButton, waitOf } from "./musicians.js";
import { CANVAS, nextBlocked } from "./seats.js";

const CLOSED = 3; // the curtain pictures go from 0 (open) to 3
const STAGE_H = 240;
const HEADER_ROWS = 27; // art pixel rows of a musician that a terminal header shows
const STAGE_FILES = ["stage/lit", "stage/curtain-0", "stage/curtain-1", "stage/curtain-2", "stage/curtain-3", "conductor/still",
  "conductor/beat-0", "conductor/beat-1", "conductor/beat-2", "conductor/beat-3", "conductor/beat-4", "conductor/beat-5"];
const LOOK = { rows: ["#2a1b13", "#322017", "#3a251a"], strip: "#1d130d", ink: "#17130F" };

const folder = (cwd) => (cwd === home() ? "~" : (cwd ?? "").split(/[\\/]/).pop());

export default class ConcertHall extends Musicians {
  init(_props, cx) {
    super.init(_props, cx);
    this.role = props()?.role ?? "hall";
    this.hovered = false;
    this.curtain = CLOSED;
    if (this.role === "hall") this.listen(cx);
  }

  onBeat() {
    if (this.curtain !== this.drawTo) this.curtain += Math.sign(this.drawTo - this.curtain);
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
      .child(stillButton(t))
      .child(iconButton(t, "search", "mods/workspace-chrome/search.svg", "Search", () => run("mod.open", { name: "picker" })))
      .child(iconButton(t, "machine", "mods/workspace-chrome/server.svg", "Add machine", () => run("mod.open", { name: "machine-add" })))
      .child(iconButton(t, "settings", "mods/workspace-chrome/settings.svg", "Settings", () => run("app.settings")));
  }

  hall(cx) {
    const t = theme();
    const list = agents();
    const seated = this.seat(list);
    this.drawTo = list.length ? 0 : CLOSED;
    if (still() || window()?.visible === false) this.curtain = this.drawTo;
    this.keepTime(cx, list, this.curtain !== this.drawTo);

    const showStage = this.size.height >= STAGE_H + 170; // a short window keeps the musicians, not the stage
    return v_flex().id("hall").size_full().bg(LOOK.rows[0]).overflow_hidden()
      .on_size_change((size, cx) => this.measure(size, cx))
      .when(showStage, (el) => el.child(this.stage(list)))
      .child(this.players(t, LOOK, list, seated, this.size.width, this.size.height - (showStage ? STAGE_H : 0)))
      .child(this.warmUp(list, seated, STAGE_FILES));
  }

  stage(list) {
    const works = list.some((a) => a.status === "working");
    const conducts = !still() && works;
    const blocked = nextBlocked(list);
    const count = list.filter((a) => a.status === "blocked").length;
    return div().id("stage").relative().w_full().h(STAGE_H).flex_none().overflow_hidden()
      .child(image(`${ART}/stage/${works && this.curtain === 0 ? "lit" : `curtain-${this.curtain}`}.png`).absolute().left(0).top(0).w(332).h(STAGE_H))
      .when(this.curtain < 2, (el) => el.child(div().id("conductor").absolute().left(128).bottom(10).w(76).h(106)
        .tooltip(blocked ? `Go to ${nameOf(blocked)}${count > 1 ? ` (${count} agents need you)` : ""}` : "No agent needs you")
        .when(Boolean(blocked), (el) => el.cursor_pointer().on_click(() => run("agent.focus", { terminal: blocked.address })))
        .child(image(`${ART}/conductor/${conducts ? `beat-${beat.frame}` : "still"}.png`).w(76).h(106))));
  }

  pane() {
    const t = theme();
    const { pane } = props();
    const all = panes();
    const p = all.find((x) => x.pane === pane);
    if (!p) return div();
    const a = agents().find((x) => x.pane === pane);
    this.live = Boolean(a && (moving(a) || a.status === "blocked"));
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
          .text_size(12).font_semibold().text_color(t[state.color]).child([state.word, waitOf(a)].filter(Boolean).join(" · "))));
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
    const longest = waitOf(nextBlocked(list.map((a) => ({ ...a, focused: false }))));
    this.live = Boolean(blocked);
    return h_flex().size_full().px(16).gap(20).items_center().bg(t.chrome).border_t(1).border_color(t.border).text_size(12.5).text_color(t.muted)
      .children(counts.filter((c) => c.n).map((c) => h_flex().id(`count-${c.status}`).gap(7).items_center()
        .when(c.status === "blocked", (el) => el.text_color(t.blocked).cursor_pointer().on_click(() => run("agent.focus", { terminal: blocked.address })))
        .child(div().size(7).rounded(4).bg(t[c.color])).child(`${c.n} ${c.status === "blocked" && c.n > 1 ? "need you" : c.word}${c.status === "blocked" && longest ? ` · ${longest}` : ""}`)))
      .when(!list.length, (el) => el.child("No agents"))
      .child(div().flex_1())
      .child(div().id("assieme").cursor_pointer().hover((s) => s.text_color(t.foreground)).tooltip("Open assieme.dev")
        .on_click((_e, cx) => cx.open_url("https://assieme.dev")).child("Musicians from Assieme"));
  }
}
