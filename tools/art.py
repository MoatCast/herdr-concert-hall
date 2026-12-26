"""Builds art/ and cast.js of the mod, and the README's moving pictures, from the pixel art in the Assieme repository.

    uv run --with pillow python tools/art.py <path to a MoatCast/assieme checkout>

Every sprite is enlarged 4 times without smoothing. Herdr smooths pictures that it enlarges,
so the files hold more pixels than the window shows.
"""
import json
import sys
from pathlib import Path

from PIL import Image

SRC = Path(sys.argv[1])
ROOT = Path(__file__).parent.parent
OUT = ROOT / "mods/concert-hall"
MUSICIANS = SRC / "app/src/assets/musicians"
BAND = SRC / "art/band"
SCALE = 4
CANVAS = (56, 66)  # the size of the needs-you sprites; the 40 x 52 poses sit at (8, 14) in it
SIDEBAR = 166  # art pixels: the sidebar is 332 px wide and shows the stage at twice its size
CORAL_TO_GREEN = {"#f2785a": "#549f4b", "#ffb59e": "#9fd08a", "#d9533a": "#3c7f3a", "#a63a28": "#2a5f2e"}

NAMES = {"violin": "Violin", "timpani": "Timpani", "pianist": "Piano", "flute": "Flute", "cello": "Cello", "horn": "Horn",
         "trumpet": "Trumpet", "harp": "Harp", "clarinet": "Clarinet", "tuba": "Tuba", "bass": "Double bass", "reviewer": "Score"}


def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def load(path):
    return Image.open(path).convert("RGBA")


def seated(im):
    if im.size == CANVAS:
        return im
    out = Image.new("RGBA", CANVAS)
    out.paste(im, (8, 14))
    return out


def save(im, name):
    path = OUT / "art" / f"{name}.png"
    path.parent.mkdir(parents=True, exist_ok=True)
    im.resize((im.width * SCALE, im.height * SCALE), Image.NEAREST).quantize(256, method=Image.Quantize.FASTOCTREE).save(path, optimize=True)


def moving(frames, name):
    """A moving picture for the README, at the pace of the mod."""
    path = ROOT / "pictures" / f"{name}.gif"
    path.parent.mkdir(exist_ok=True)
    big = [im.resize((im.width * 3, im.height * 3), Image.NEAREST) for im in frames]
    big[0].save(path, save_all=True, append_images=big[1:], duration=300, loop=0, disposal=2)


def bubble(hand):
    """The "!" bubble of a needs-you sprite: its coral pixels and all they enclose."""
    coral = {rgb(c) for c in CORAL_TO_GREEN}
    px = hand.load()
    # The bubble is the connected coral group with the most pixels.
    todo = {(x, y) for x in range(hand.width) for y in range(30) if px[x, y][3] and px[x, y][:3] in coral}
    best = set()
    while todo:
        group, edge = set(), [todo.pop()]
        while edge:
            x, y = edge.pop()
            group.add((x, y))
            for n in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if n in todo:
                    todo.remove(n)
                    edge.append(n)
        best = max(best, group, key=len)
    return best


def tick(hand):
    """The same bubble in green, with a tick in place of the "!"."""
    group = bubble(hand)
    x0, x1 = min(x for x, _ in group), max(x for x, _ in group)
    y0 = min(y for _, y in group)
    out = Image.new("RGBA", hand.size)
    src, dst = hand.load(), out.load()
    green = {rgb(k): rgb(v) for k, v in CORAL_TO_GREEN.items()}
    fill = rgb("#549f4b")
    for y in sorted({y for _, y in group}):
        row = [x for x, yy in group if yy == y]
        for x in range(min(row), max(row) + 1):
            dst[x, y] = (*green.get(src[x, y][:3], fill), 255)
    cx, cy = (x0 + x1) // 2, y0 + 4
    for dx, dy in ((-3, 0), (-2, 1), (-1, 2), (0, 1), (1, 0), (2, -1)):
        for t in (0, 1):
            dst[cx + dx, cy + dy + t] = (255, 255, 255, 255)
    return out


def top(im):
    return im.getbbox()[1]


cast = []
for name, label in NAMES.items():
    folder = MUSICIANS / name
    play = [seated(load(folder / f"playing-{i}.png")) for i in range(6)]
    hands = [load(folder / f) for f in ("needs-you.png", "needs-you-1.png", "needs-you-2.png")]
    idle = seated(load(folder / "stopped.png"))
    done = seated(load(folder / "resting.png"))
    done.alpha_composite(tick(hands[0]))
    for i, im in enumerate(play):
        save(im, f"{name}/play-{i}")
    for i, im in enumerate(hands):
        save(im, f"{name}/hand-{i}")
    moving(play, name)
    if name == "timpani":
        moving([hands[i] for i in (0, 1, 2, 2, 1, 0)], "needs-you")
    save(idle, f"{name}/idle")
    save(done, f"{name}/done")
    # Where the picture starts, so a terminal header can show the head and not the feet.
    cast.append({"id": name, "name": label, "top": {"play": min(map(top, play)), "hand": min(map(top, hands)), "done": top(done), "idle": top(idle)}})

for i in range(6):
    save(load(BAND / f"states/final/conductor/playing-{i}.png"), f"conductor/beat-{i}")
save(load(BAND / "states/final/conductor/resting.png"), "conductor/still")

# The stage: the gold arch, cut narrower (its two sides, joined) and shorter (the plain middle rows left out).
stage = load(BAND / "stage/stage-a.png")
half, upper, lower = SIDEBAR // 2, 62, 58
arch = Image.new("RGBA", (SIDEBAR, upper + lower))
for x, src_x in ((0, 0), (half, stage.width - half)):
    arch.paste(stage.crop((src_x, 0, src_x + half, upper)), (x, 0))
    arch.paste(stage.crop((src_x, 150, src_x + half, 150 + lower)), (x, upper))

OPENING, TOP, FLOOR, HEM = (30, 136), 22, 75, 102  # inside the arch: its columns, first row, floor line and curtain hem


def is_gold(p):
    return p[0] > 120 and p[0] > p[2] * 3


ARCH_ENDS = {x: max([TOP] + [y + 1 for y in range(upper) if is_gold(arch.getpixel((x, y)))]) for x in range(*OPENING)}


def inside(x, y):
    """Whether a pixel shows what stands in the arch, and not the arch itself."""
    return OPENING[0] <= x < OPENING[1] and y >= ARCH_ENDS[x]


def plank(x, y):
    return stage.getpixel((70 + (x - 66) % 30, 150 + y - upper))


def scene(light, curtain):
    """The stage with the wall from `light`, and each curtain `curtain` pixels wide."""
    out = arch.copy()
    # The setup screen's wall at half its size: its beam (centre 461, floor line 275) then fits in the arch.
    wall = load(SRC / f"app/src/assets/setup-stage/stage-{light}-team.png").crop((461 - 106, 275 - 2 * (FLOOR - TOP), 461 + 106, 275)).resize((106, FLOOR - TOP), Image.NEAREST)
    for y in range(TOP, upper + lower):
        for x in range(OPENING[0], OPENING[1]):
            if not inside(x, y):
                continue
            from_edge = min(x - OPENING[0], OPENING[1] - 1 - x)
            if from_edge < curtain and y < HEM:
                p = stage.getpixel((64 - (curtain - 1 - from_edge) % 20, y if y < upper else 150 + y - upper))
                out.putpixel((x, y), rgb("#2e0f14") + (255,) if is_gold(p) or p[0] < 40 else p)
            elif y < FLOOR:
                out.putpixel((x, y), wall.getpixel((x - OPENING[0], y - TOP)))
            else:
                p = plank(x, y)
                d = ((x - 82.5) / 48) ** 2 + ((y - 103) / 15) ** 2  # the pool of light on the floor
                glow = (0 if d > 1 else 1 if d > .7 else 2 if d > .4 else 3) * (.16 if light == "full" else .07)
                if curtain == 53:
                    glow = 0
                out.putpixel((x, y), tuple(round(c + (w - c) * glow) for c, w in zip(p, (255, 236, 176))) + (255,))
    return out


save(scene("full", 20), "stage/lit")
for i, width in enumerate((20, 31, 42, 53)):  # from open to closed
    save(scene("half", width), f"stage/curtain-{i}")
save(load(SRC / "art/setup-stage/props/chair.png"), "chair")

(OUT / "cast.js").write_text('// Written by tools/art.py. `top` is the first art pixel row that is drawn in each pose.\nexport const MOD = "concert-hall";\n'
                            "export const CAST = [\n" + "".join(f"  {json.dumps(c)},\n" for c in cast) + "];\n")
