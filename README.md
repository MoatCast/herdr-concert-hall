<p align="center">From the makers of the <a href="https://assieme.dev"><b>Assieme app</b></a>, which runs Claude Code and Codex agents as a team on your Mac.</p>

<h1 align="center"><img src="pictures/logo.png" alt="Concert Hall" width="633"></h1>

<p align="center">
  A <a href="https://herdr.dev">Herdr</a> layout where your coding agents are a pixel art orchestra.<br>
  They play while they work, and put a hand up when they need you.
</p>

<p align="center">
  <img src="concert-hall.gif" alt="The curtains open, agents take their seats and play, one puts a hand up for an answer, and another finishes" width="100%">
</p>

<p align="center">
  <a href="#install"><b>Install</b></a> ·
  <a href="#what-you-get">What you get</a> ·
  <a href="#the-orchestra">The orchestra</a> ·
  <a href="https://github.com/MoatCast/herdr-concert-hall/releases/latest">Latest release</a>
</p>

## What you get

- **A stage in your sidebar.** A gold arch, red curtains and a conductor. The curtains open when your first agent starts,
  and the stage light is on while an agent works.
- **A musician for every agent.** Each one sits in the hall with its task on a name plate. When more agents join, the
  musicians get smaller so that they fit.
- **A raised hand when an agent needs you.** The musician gets a red mark and a red name plate that shows how long it has
  waited.
- **One click to the right terminal.** Click a musician to open its agent, in any space.
- **A conductor who knows who is next.** Click the conductor to go to the agent that has waited the longest. Click again
  for the next one.
- **A musician on every terminal.** The header shows the musician, the task, the instrument, the program, the space and
  the state.
- **A status bar for the whole orchestra.** It counts who is playing, waiting for you, finished and resting.
- **A pause button.** Keep the musicians still, or animate them again. Herdr remembers your choice.

<p align="center">
  <img src="preview.png" alt="Concert Hall with six agents: the stage and the musicians on the left, and four terminals with a musician on each header" width="900"><br>
  <sub>Six sample agents in the Herdr app: three playing, one waiting for an answer, one finished and one resting.</sub>
</p>

## The orchestra

Twelve instruments. A new agent gets one that the fewest others play, and keeps it.

<table align="center">
  <tr>
    <td align="center"><img src="pictures/violin.gif" width="112" alt="Violinist playing"><br><b>Violin</b></td>
    <td align="center"><img src="pictures/timpani.gif" width="112" alt="Timpanist playing"><br><b>Timpani</b></td>
    <td align="center"><img src="pictures/pianist.gif" width="112" alt="Pianist playing"><br><b>Piano</b></td>
    <td align="center"><img src="pictures/flute.gif" width="112" alt="Flautist playing"><br><b>Flute</b></td>
  </tr>
  <tr>
    <td align="center"><img src="pictures/cello.gif" width="112" alt="Cellist playing"><br><b>Cello</b></td>
    <td align="center"><img src="pictures/horn.gif" width="112" alt="Horn player playing"><br><b>Horn</b></td>
    <td align="center"><img src="pictures/trumpet.gif" width="112" alt="Trumpeter playing"><br><b>Trumpet</b></td>
    <td align="center"><img src="pictures/harp.gif" width="112" alt="Harpist playing"><br><b>Harp</b></td>
  </tr>
  <tr>
    <td align="center"><img src="pictures/clarinet.gif" width="112" alt="Clarinettist playing"><br><b>Clarinet</b></td>
    <td align="center"><img src="pictures/tuba.gif" width="112" alt="Tuba player playing"><br><b>Tuba</b></td>
    <td align="center"><img src="pictures/bass.gif" width="112" alt="Double bass player playing"><br><b>Double bass</b></td>
    <td align="center"><img src="pictures/reviewer.gif" width="112" alt="Musician reading the score"><br><b>Score</b></td>
  </tr>
</table>

You can see the state of an agent by its musician:

<table align="center">
  <tr>
    <td align="center"><img src="pictures/timpani.gif" width="112" alt="Timpanist playing"><br><b>Working</b><br><sub>plays</sub></td>
    <td align="center"><img src="pictures/needs-you.gif" width="112" alt="Timpanist with a hand up and a red mark"><br><b>Needs you</b><br><sub>puts a hand up</sub></td>
    <td align="center"><img src="mods/concert-hall/art/timpani/done.png" width="112" alt="Timpanist resting under a green tick"><br><b>Finished</b><br><sub>rests under a green tick</sub></td>
    <td align="center"><img src="mods/concert-hall/art/timpani/idle.png" width="112" alt="Timpanist sitting out, in darker colours"><br><b>Idle</b><br><sub>sits out, in darker colours</sub></td>
  </tr>
</table>

## Install

You need the [Herdr desktop app](https://herdr.dev). Concert Hall was made and tested on version 0.1.21 for macOS.

Ask your agent:

> Read ~/.config/herdr-app/AGENTS.md, then add this layout: https://github.com/MoatCast/herdr-concert-hall

Or do it yourself. This downloads the latest release and opens the layout:

```bash
curl -fL -o concert-hall.zip https://github.com/MoatCast/herdr-concert-hall/releases/latest/download/concert-hall.zip
unzip -o concert-hall.zip -d ~/.config/herdr-app
herdr-app do layout.switch '{"name":"concert-hall"}'
```

Your own layout stays as it was. Press Cmd+Shift+L (Ctrl+Shift+L on Windows and Linux) to switch between layouts.

**Update:** run the same commands again. They replace the files of Concert Hall and leave your other layouts and mods as
they are.

**Remove:** switch to another layout, then delete `mods/concert-hall` and the two `layouts/concert-hall` files from
`~/.config/herdr-app`.

## Processor use

The musicians move only while an agent works or needs you, and only while the window can be seen. Measured on one Mac with
6 agents, as a share of one processor core:

| | Animated | Still |
| --- | --- | --- |
| Concert Hall | 3.9% | 0.8% |
| Herdr's main layout | 4.4% | |

With 19 agents, Concert Hall takes 9.4% and Herdr's main layout 5.0%.

## Privacy

Concert Hall runs no programs, reads no files outside its own folder and makes no network requests. The text at the bottom
right of the window opens https://assieme.dev in your browser when you click it.

## Change it

- `mods/concert-hall/main.js` draws the hall, the terminal headers and the status bar.
- `mods/concert-hall/musicians.js` and `seats.js` draw and seat the musicians.
- `layouts/concert-hall.json` holds the colours and the arrangement of the window.
- `node tools/test.mjs` tests the seating, the sizes and the names.
- `tools/sample-agent.sh` reports a state to Herdr without running an agent, to try a change.
- `tools/art.py` makes the pictures from the originals in the [Assieme repository](https://github.com/MoatCast/assieme).
- [RECIPE.md](RECIPE.md) describes the layout in full, for building it again.

## Credits

The musicians come from [Assieme](https://assieme.dev). They and the logo were made with [PixelLab](https://pixellab.ai).
Concert Hall is an independent project. It is not affiliated with or endorsed by Herdr.

[Apache License 2.0](LICENSE)
