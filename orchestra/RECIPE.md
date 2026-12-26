# Orchestra

A column of pixel art musicians beside the terminals, one for each coding agent. A musician plays while its agent works and
puts a hand up when the agent needs the person. It takes its colours from the person's theme and works in any layout.

![Orchestra](preview.png)

## What you see

One block, 248 px wide on the right side by default. It also works as a strip along the bottom, 172 px high.

- Musicians in rows that share the height. Each row ends in a 3 px `#6e4526` ledge and a 31 px strip with the name plates
  (11 px type, up to two lines). The background is the theme's `chrome` colour.
- Free places hold an empty chair at 45% opacity.
- A 26 px pause or play button in the top right corner.

## How it behaves

| Status | Musician | Name plate |
| --- | --- | --- |
| working | plays, 6 pictures | dot in the theme's working colour |
| blocked | hand up, a red "!" bubble rises and settles | solid in the theme's blocked colour, with the waiting time after one minute |
| done | rests, green tick bubble | dot in the theme's done colour |
| idle | instrument put away, darker | grey dot, softer text |

- Clicking a musician opens its terminal, in any space. The plate of the agent in front has the theme's `selected` colour.
- Resting the pointer on a musician shows its full name, state, instrument, program and space.
- The pause button freezes every picture, and the play button starts the movement again. The command palette entry
  "Orchestra: stop or start the movement" does the same. Herdr keeps the choice.
- A name that does not fit on one line continues on the second, between words. A line that is still too long is shortened.
- A new agent gets the instrument that the fewest others play, and keeps it. There are 12 instruments.
- Musicians are drawn at 2×, 1.5× or 1×: the largest size at which all of them fit, in as few columns as possible. A place
  is at least 106, 82 or 64 px wide. After that the rows scroll.
- One 300 ms beat moves all musicians together. It runs only while an agent is working or blocked and the window is visible.
- With no agents: "The orchestra is waiting. Start an agent to seat a musician."

## Built from

- `mods/orchestra/main.js`: the block. It has no props.
- `mods/orchestra/musicians.js`: the shared beat, the poses, the names, the rows and the pause button.
- `mods/orchestra/seats.js`: plain functions for the size, the seating, the two lines of a name and the waiting time.
- `mods/orchestra/cast.js` and `art/`: 12 musicians with 11 pictures each (56 × 66 art pixels) and a chair (48 × 48). Every
  file is stored at four times its art size.
- From `herdr`: `agents`, `spaces`, `run`, `theme`, `window`, `settings`, `shared`, `setShared`, `setAgentOrder`,
  `nextCommand`. Shared values: `orchestra.seats` and `orchestra.still`.
- Commands: `agent.focus`.
- It runs no programs and makes no network requests.

## Watch out

- Herdr adds a new mod only to a personal layout. On a shipped layout, run `layout.clone` first.
- Herdr adds it only once, when the folder is new. After that, place the block by hand in the layout file.
- Enlarged pictures are smoothed. Store pixel art at 4× and draw it at 2×, 1.5× or 1×.
- A picture is blank for about 20 ms the first time it is drawn. Draw every pose once, unseen, when a musician arrives.
- Codex adds " | folder" to its title. Remove it from the name.
- Keep the timer off while `window().visible` is false.
- Divide the size from `on_size_change` by `settings().zoom`.
- In a column narrower than 128 px the musicians sit in a single column.
- Tested on macOS only.

## Done when

- `herdr-app check mods/orchestra` passes and `herdr-app status` lists no errors.
- Copied into a personal layout for the first time, it appears on the right side.
- One agent in each status gives four musicians that differ in pose, bubble and name plate.
- 20 agents fit in a column of 248 × 821 px, and 6 agents fit in one row of a strip 172 px high.
- Clicking a musician in another space opens that space and terminal.
- After a click on the pause button, no picture changes. After a click on the play button, they change again.
- Names and plates are readable in a light and a dark theme.
