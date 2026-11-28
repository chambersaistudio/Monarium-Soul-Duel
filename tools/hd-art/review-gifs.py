"""Export numbered review loops directly from the cels played by the game."""
import argparse
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ART = Path(__file__).resolve().parents[2] / "v2/assets/hd"
PAPER, INK, MUTED, RULE = "#f6f0e4", "#292236", "#695873", "#d5cbbb"
FONT = "DejaVuSans.ttf"
BOLD = "DejaVuSans-Bold.ttf"


def label(draw, xy, text, size, strong=False, fill=INK, anchor="la"):
    font = ImageFont.truetype(BOLD if strong else FONT, size)
    draw.text(xy, text, font=font, fill=fill, anchor=anchor)


def cel(canvas, source, left, top, width, height):
    with Image.open(source) as image:
        image = image.convert("RGBA")
        image.thumbnail((width, height), Image.Resampling.LANCZOS)
        canvas.paste(image, (left + (width - image.width) // 2, top), image)


def save(path, frames, durations):
    # A shared palette keeps flat backgrounds and outlines steady between cels.
    samples = Image.new("RGB", (112 * 8, 85 * ((len(frames) + 7) // 8)), PAPER)
    for i, frame in enumerate(frames):
        thumb = frame.copy()
        thumb.thumbnail((112, 85))
        samples.paste(thumb, ((i % 8) * 112, (i // 8) * 85))
    palette = samples.quantize(colors=256)
    indexed = [f.quantize(palette=palette, dither=Image.Dither.FLOYDSTEINBERG) for f in frames]
    indexed[0].save(path, save_all=True, append_images=indexed[1:], duration=durations, loop=0, disposal=1)


def starter(out, id, clips):
    frames, durations = [], []
    for clip, title, interval in clips:
        for file in sorted((ART / id / clip).glob("*.webp")):
            page = Image.new("RGB", (560, 470), PAPER)
            d = ImageDraw.Draw(page)
            label(d, (24, 15), id.capitalize(), 24, True)
            label(d, (24, 50), title, 19, fill=MUTED)
            label(d, (536, 30), "Frame " + file.stem, 18, anchor="ra")
            d.line((24, 83, 536, 83), fill=RULE)
            d.line((57, 418, 503, 418), fill=RULE)
            cel(page, file, 80, 80, 400, 384)
            frames.append(page)
            durations.append(interval)
    save(out, frames, durations)


def walkers(out):
    frames = []
    for n in range(1, 7):
        page = Image.new("RGB", (760, 505), PAPER)
        d = ImageDraw.Draw(page)
        label(d, (20, 12), "Bonder walk cycles", 24, True)
        label(d, (740, 18), f"Frame {n:02d}", 18, anchor="ra")
        for col, direction in enumerate(("left", "right", "down", "up")):
            x = 100 + col * 162
            label(d, (x + 80, 52), {"down":"Front", "up":"Back"}.get(direction, direction.capitalize()),
                  18, fill=MUTED, anchor="ma")
            for row, name in enumerate(("amari", "player")):
                top = 75 + row * 210
                d.line((x, top + 186, x + 155, top + 186), fill=RULE)
                cel(page, ART / "bonders" / name / direction / f"{n:02d}.webp", x, top, 156, 196)
        label(d, (14, 152), "Amari", 19, True)
        label(d, (14, 347), "Field", 18, True)
        label(d, (14, 371), "Bonder", 18, True)
        frames.append(page)
    save(out, frames, [90] * len(frames))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path)
    out = parser.parse_args().destination
    out.mkdir(exist_ok=True, parents=True)
    starter(out / "Sproutodon.gif", "sproutodon", [
        ("idle", "Idle", 170), ("strike", "Vine Snap", 80), ("heavy", "Rootbreaker Stomp", 120),
        ("cast", "Vine Snare", 150), ("guard", "Guard", 120), ("hurt", "Hit reaction", 70),
        ("signature", "Wildwood Eruption", 260), ("walk", "Side walk", 70),
        ("walk-down", "Front walk", 70), ("walk-up", "Back walk", 70),
    ])
    starter(out / "Flarepaw-idle.gif", "flarepaw", [("idle", "Idle", 170)])
    walkers(out / "Bonder-walks.gif")
