// Orchestra: your coding agents as musicians, for any layout. https://github.com/MoatCast/herdr-concert-hall
// It takes its colours from your theme and fits itself to a column or a strip.

import { div } from "gpui-kit";
import { v_flex } from "gpui-base";
import { agents, theme } from "herdr";
import { Musicians, stillButton } from "./musicians.js";

export default class Orchestra extends Musicians {
  init(props, cx) {
    super.init(props, cx);
    this.listen(cx);
  }

  render(cx) {
    const t = theme();
    const list = agents();
    const seated = this.seat(list);
    this.keepTime(cx, list);
    return v_flex().id("orchestra").relative().size_full().bg(t.chrome).overflow_hidden()
      .on_size_change((size, cx) => this.measure(size, cx))
      .child(this.players(t, { rows: [t.chrome], strip: t.chrome, ink: t.background }, list, seated, this.size.width, this.size.height))
      .child(div().absolute().right(4).top(4).child(stillButton(t)))
      .child(this.warmUp(list, seated));
  }
}
