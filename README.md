# Concert Hall

Your coding agents as a pixel art orchestra, for the [Herdr desktop app](https://herdr.dev). Each agent is a musician who
plays while it works and puts a hand up when it needs you.

![Agents arrive, one needs an answer, and another finishes](concert-hall/concert-hall.gif)

| Agent | Musician |
| --- | --- |
| Working | Plays the instrument |
| Needs you | Puts a hand up, with a red mark, a red name plate and the waiting time |
| Finished | Rests under a green tick |
| Idle | Sits with the instrument put away, in darker colours |

There are two versions. You can install one or both.

- **[Concert Hall](#concert-hall-the-full-layout)** is a full layout with a stage, a conductor and its own colours.
- **[Orchestra](#orchestra-for-your-own-layout)** adds only the musicians to the layout you already use.

In both:

- **Click a musician** to open that agent's terminal.
- **Click the pause button** to keep the musicians still, and the play button to animate them again.
- Up to 12 agents each play a different instrument. An agent keeps its instrument.
- Musicians get smaller when there are many, so that they fit.

You need the Herdr desktop app. Both were made and tested on version 0.1.21 for macOS. Start with:

```bash
git clone https://github.com/MoatCast/herdr-concert-hall
```

## Concert Hall: the full layout

- **Click the conductor** to go to the agent that has needed you the longest. Click again for the next one.
- The curtains open when the first agent starts, and the stage light is on while an agent works.
- Every terminal shows its musician, task, instrument and state at the top.

```bash
cp -R herdr-concert-hall/concert-hall/mods/concert-hall ~/.config/herdr-app/mods/
cp herdr-concert-hall/concert-hall/layouts/concert-hall.* ~/.config/herdr-app/layouts/
herdr-app check ~/.config/herdr-app/mods/concert-hall
herdr-app do layout.switch '{"name":"concert-hall"}'
```

Your own layout stays as it was. Press Cmd+Shift+L (Ctrl+Shift+L on Windows and Linux) to switch between layouts. To
remove Concert Hall, switch to another layout and delete `mods/concert-hall` and the two `layouts/concert-hall` files.

## Orchestra: for your own layout

![The musicians in a column beside the terminals](orchestra/preview.png)

Orchestra takes its colours from your theme, light or dark, and fits itself to a column or a strip.

Herdr adds a new mod only to a personal layout. If you use Herdr's main layout, make your own copy of it first:

```bash
herdr-app do layout.clone '{"name":"main"}'
```

With your personal layout open, copy the mod. Herdr then adds it on the right side of the window:

```bash
cp -R herdr-concert-hall/orchestra/mods/orchestra ~/.config/herdr-app/mods/
herdr-app check ~/.config/herdr-app/mods/orchestra
```

To give it another place or size, move the block with `"mod": "orchestra"` in your layout file. A strip along the bottom
needs 172 px. To remove Orchestra, delete that block and `mods/orchestra`.

## Movement and processor use

The musicians move only while an agent works or needs you, and only while the window can be seen. The pause button keeps
them still. The command palette has the same choice: **stop or start the movement**. Herdr remembers it.

Measured on one Mac with Herdr 0.1.21 and 6 agents, as a share of one processor core:

| | Animated | Still |
| --- | --- | --- |
| Concert Hall | 3.9% | 0.8% |
| Herdr's main layout with Orchestra | 6.7% | 3.9% |
| Herdr's main layout | 4.4% | |

With 19 agents, Concert Hall takes 9.4% and Herdr's main layout 5.0%.

## Privacy

The mods run no programs, read no files outside their folders and make no network requests. In Concert Hall, the text at
the bottom right opens https://assieme.dev in your browser when you click it.

## Change it

- `concert-hall/mods/concert-hall/main.js` draws the hall, the terminal headers and the status bar.
- `concert-hall/mods/concert-hall/musicians.js` and `seats.js` draw and seat the musicians. Orchestra has a copy of both.
- `concert-hall/layouts/concert-hall.json` holds the colours and the arrangement of the window.
- `node tools/test.mjs` tests the seating, the sizes and the names, and that the copies are the same.
- `tools/sample-agent.sh` reports a state to Herdr without running an agent, to try a change.
- `tools/art.py` updates the copies in Orchestra, and makes the pictures from the originals in the [Assieme repository](https://github.com/MoatCast/assieme).
- The recipes of [Concert Hall](concert-hall/RECIPE.md) and [Orchestra](orchestra/RECIPE.md) describe each one in full, for
  building it again.

## Credits

The musicians come from [Assieme](https://assieme.dev), a Mac app that runs teams of Claude Code and Codex agents. They
were made with [PixelLab](https://pixellab.ai).

Concert Hall is an independent project. It is not affiliated with or endorsed by Herdr.

[Apache License 2.0](LICENSE)
