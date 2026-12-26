# Concert Hall

A dark, warm window with a concert hall down its left side. Under a gold arch with red curtains, a conductor stands on a
podium; below, every coding agent sits as a pixel art musician with its name on a plate. The musicians play while their
agents work and put a hand up when an agent needs the person. The terminals fill the rest of the window, each with its
musician at the top.

![Concert Hall](preview.png)

## What you see

**Left column, 332 px wide, fixed.** From top to bottom:

- A 46 px title row: "Concert Hall" at 14 px semibold, then a pause or play button, search, add
  machine and settings icons.
- Herdr's own spaces list, 130 px high. Its lower edge can be dragged.
- The stage, 332 × 240 px: gold arch, red curtains, a warm wall, a wooden floor with a pool of light. The conductor is
  76 × 106 px, 10 px above its lower edge.
- The musicians, in rows that share the remaining height. Rows are `#2a1b13`, `#322017`, then `#3a251a`. Each row ends in a
  3 px `#6e4526` ledge and a 31 px `#1d130d` strip with the name plates (11 px type, up to two lines). Free places hold
  an empty chair at 45% opacity.

**Right side.** Herdr's tabs (46 px), the terminals with 8 px between them, and a 34 px status bar.

- A terminal header is 60 px high. It shows the musician from the head to the chest, the task name (14 px semibold), a line
  "Violin · Claude Code · shop · branch" (12 px) and a state label. A plain shell shows its icon, name and folder.
- The terminal in front has a 1 px `#C9A24B` border.
- The status bar counts the agents in each state. On the right, "Musicians from Assieme" opens https://assieme.dev.

Colours: window `#17130F`, side column `#211B16`, raised `#2D251E`, borders `#3A3027`, text `#F1E7D6`, terminal `#12100E`,
working `#8CC79A`, needs you `#E8735A`, finished `#9DB8E0`, idle `#A39582`.

## How it behaves

| Status | Musician | Name plate | Header and status bar |
| --- | --- | --- | --- |
| working | plays, 6 pictures | green dot | "playing" |
| blocked | hand up, a red "!" bubble rises and settles | solid red, dark text, "4 min", or "4m" after a long name | "needs you · 4 min", header tinted `#3A211A` with a red lower line |
| done | rests, green tick bubble | blue dot | "finished" |
| idle | instrument put away, darker | grey dot, softer text | "resting" |

- The conductor conducts and the stage light is on while an agent works. Otherwise the conductor stands still and the light is low.
- With no agents the curtains are closed. They open in three steps of 300 ms when the first agent starts.
- Clicking a musician opens its terminal, in any space. Clicking the conductor, or the red count in the status bar, opens
  the agent that has needed the person the longest. From that one, it opens the next longest.
- Resting the pointer on a musician shows its full name, state, instrument, program and space. Resting it on a terminal
  header replaces the state label with split right, split down, zoom and close.
- The waiting time appears after one minute, in minutes and then hours.
- A name that does not fit on one line continues on the second, between words. A line that is still too long is shortened.
- The name is the pane's name, else the tab's name, else the agent's live title, else the program.
- A new agent gets the instrument that the fewest others play, and keeps it. There are 12 instruments.
- Musicians are drawn at 2×, 1.5× or 1× in 2 to 5 columns: the largest that fits. After that the rows scroll. A window
  too short for the stage hides the stage first.
- One 300 ms beat moves all musicians together. It runs only while an agent is working or blocked, or the curtains move,
  and the window is visible.
- The pause button freezes every picture, and the play button starts the movement again. The command palette entry "Concert
  Hall: stop or start the movement" does the same. Herdr keeps the choice. Waiting times then update every 20 seconds.
- With no agents: "The orchestra is waiting. Start an agent to seat a musician."

## Built from

- `layouts/concert-hall.json`: a row of `sidebar` (column: `top`, `spaces`, `agents`) and `work` (column: `tabs`,
  `work-body`, `status`). `work-body` is a row of `main` (`{"tab": "active"}`) and a hidden `panel` for files and changes.
  The colours are in the layout, over the `graphite` theme.
- `mods/concert-hall/main.js`: one mod, four roles through `props`: none (the hall), `top`, `pane` (the terminal header)
  and `status`.
- `mods/concert-hall/musicians.js`: the shared beat, the poses, the names, the rows and the pause button.
- `mods/concert-hall/seats.js`: plain functions for the size, the seating, the two lines of a name and the waiting time.
- `mods/concert-hall/cast.js` and `art/`: 12 musicians with 11 pictures each (56 × 66 art pixels), the conductor with 7
  (38 × 53), the stage with 5 (166 × 120) and a chair (48 × 48). Every file is stored at four times its art size.
- Shipped mods: `spaces`, `tabs`, `files`, `changes`, and the icons of `workspace-chrome` and `pane`.
- From `herdr`: `agents`, `panes`, `spaces`, `props`, `run`, `theme`, `window`, `settings`, `home`, `shared`, `setShared`,
  `setAgentOrder`, `nextCommand`. Shared values: `concert-hall.seats` and `concert-hall.still`.
- Commands: `agent.focus`, `pane.focus`, `pane.split`, `pane.zoom`, `pane.close`, `mod.open`, `app.settings`.
- It runs no programs and makes no network requests.

## Watch out

- Enlarged pictures are smoothed. Store pixel art at 4× and draw it at 2×, 1.5× or 1×, which stays sharp on a display with
  two pixels per point.
- A redraw repaints the whole window. Use one timer in the hall and let the headers wait for the same promise. A timer in
  every header would repaint once per terminal.
- A picture is blank for about 20 ms the first time it is drawn. Draw every pose once, unseen, when a musician arrives.
- Codex adds " | folder" to its title. Remove it from the name.
- An animated GIF or WebP asks for a new picture at the full rate of the display. Separate PNG files on a slow timer do not.
- Keep the timer off while `window().visible` is false, and check it again on each beat.
- Write `concert-hall.seats` only when an agent is new. Writing it on every draw causes another draw.
- Divide the size from `on_size_change` by `settings().zoom`.
- A mod cannot read the system's Reduce Motion setting, so the pause button is the way to freeze the orchestra.
- The frame of a terminal has the same border in every state. The tinted header shows that an agent needs the person.
- The `tabs` mod looks for the layout ids `sidebar`, `panel` and `panel-body`.
- With five columns, a line of a name holds about nine letters. The full name shows on hover.
- Tested on macOS only.

## Done when

- `herdr-app check mods/concert-hall` passes and `herdr-app status` lists no errors.
- One agent in each status gives four musicians that differ in pose, bubble and name plate.
- Clicking a musician in another space opens that space and terminal.
- With one agent blocked, clicking the conductor opens it. With two, it opens the longest wait first.
- 20 agents fit under the stage in a window of 1280 × 821 px.
- The pictures change every 300 ms while an agent works, and stop when the window is minimised.
- With all agents closed, the curtains close.
- After a click on the pause button, no picture changes. After a click on the play button, they change again.
