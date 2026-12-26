# Concert Hall

A layout for the [Herdr desktop app](https://herdr.dev) that shows your coding agents as a pixel art orchestra. Each
agent is a musician who plays while it works and puts a hand up when it needs you.

![Agents arrive, one needs an answer, and another finishes](concert-hall.gif)

| Agent | Musician |
| --- | --- |
| Working | Plays the instrument |
| Needs you | Puts a hand up, with a red mark, a red name plate and the waiting time |
| Finished | Rests under a green tick |
| Idle | Sits with the instrument put away, in darker colours |

- **Click a musician** to open that agent's terminal.
- **Click the conductor** to go to the agent that has needed you the longest. Click again for the next one.
- The curtains open when the first agent starts, and the stage light is on while an agent works.
- Every terminal shows its musician, task, instrument and state at the top.
- Up to 12 agents each play a different instrument. An agent keeps its instrument.
- Musicians get smaller when there are many, so that they fit.

## Install

You need the Herdr desktop app. Concert Hall was made and tested on version 0.1.21 for macOS.

```bash
git clone https://github.com/MoatCast/herdr-concert-hall
cp -R herdr-concert-hall/mods/concert-hall ~/.config/herdr-app/mods/
cp herdr-concert-hall/layouts/concert-hall.* ~/.config/herdr-app/layouts/
herdr-app check ~/.config/herdr-app/mods/concert-hall
herdr-app do layout.switch '{"name":"concert-hall"}'
```

Your own layout stays as it was. Press Cmd+Shift+L (Ctrl+Shift+L on Windows and Linux) to switch between layouts. To remove Concert Hall, switch to another
layout and delete `mods/concert-hall` and the two `layouts/concert-hall` files.

## Movement and processor use

The orchestra moves only while an agent works or needs you, and only while the window can be seen. To stop all movement,
open the command palette and choose **Concert Hall: stop or start the movement**. Herdr remembers the choice.

Measured on one Mac with Herdr 0.1.21, as a share of one processor core:

| | Concert Hall | Herdr's main layout |
| --- | --- | --- |
| 6 agents, 5 musicians moving | 3.6% | 0.9% |
| 19 agents | 9.4% | 5.0% |

With the movement stopped, the window minimised or all agents idle, 6 agents take less than 0.5%.

## Privacy

The mod runs no programs, reads no files outside its folder and makes no network requests. The text at the bottom right
opens https://assieme.dev in your browser when you click it.

## Change it

- `mods/concert-hall/main.js` draws the hall, the terminal headers and the status bar.
- `layouts/concert-hall.json` holds the colours and the arrangement of the window.
- `node tools/test.mjs` tests the seating and the sizes.
- `tools/sample-agent.sh` reports a state to Herdr without running an agent, to try a change.
- `tools/art.py` makes the pictures from the originals in the [Assieme repository](https://github.com/MoatCast/assieme).
- [RECIPE.md](RECIPE.md) describes the layout in full, for building it again.

## Credits

The musicians come from [Assieme](https://assieme.dev), a Mac app that runs teams of Claude Code and Codex agents. They
were made with [PixelLab](https://pixellab.ai).

Concert Hall is an independent project. It is not affiliated with or endorsed by Herdr.

[Apache License 2.0](LICENSE)
