"""Turn a filmed shot into its drawings, so that no phone can refuse to play it.

    python3 tools/hd-art/cinema/flipbook.py <film> <name> [width] [quality]

An iPhone saving its battery does not start a video by itself. Anime is drawn on twos and threes, so a
film is only some twelve different pictures a second: those go into v2/assets/cinema/film/<name>.book
and v2/cinema/flipbook.js plays them on the clock of the scene. The file: four bytes with the length of
the JSON that follows ({width, height, seconds, at: [second, …], size: [bytes, …]}), then the pictures (WebP).
"""
import io, json, struct, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image
film, name = sys.argv[1], sys.argv[2]; W = int(sys.argv[3]) if len(sys.argv) > 3 else 1280; Q = int(sys.argv[4]) if len(sys.argv) > 4 else 80; H = W * 9 // 16
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", film, "-vf", f"crop='min(iw,ih*16/9)':'min(ih,iw*9/16)',scale={W}:{H}:flags=lanczos", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
a = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3); small = a[:, ::4, ::4].astype(np.float32).mean(3)
new = [0] + [i for i in range(1, len(a)) if np.abs(small[i] - small[i - 1]).mean() > 6.2]
pictures = []
for i, start in enumerate(new):  # the middle of a held drawing is the cleanest copy of it
    end = new[i + 1] if i + 1 < len(new) else len(a); b = io.BytesIO(); Image.fromarray(a[min(end - 1, start + 1)]).save(b, "WEBP", quality=Q, method=6); pictures.append(b.getvalue())
head = json.dumps({"width": W, "height": H, "seconds": round(len(a) / 24, 3), "at": [round(i / 24, 4) for i in new], "size": [len(p) for p in pictures]}).encode()
out = Path(__file__).resolve().parents[3] / f"v2/assets/cinema/film/{name}.book"; out.write_bytes(struct.pack("<I", len(head)) + head + b"".join(pictures)); print(len(new), "drawings,", out.stat().st_size // 1024, "KB")
