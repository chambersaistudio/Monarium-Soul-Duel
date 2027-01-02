// A film as its drawings (tools/hd-art/cinema/flipbook.py), played on the clock of the scene it is in.
// A phone that saves its battery does not start a video by itself; this always plays, and it can't
// run away from the sound or the talk that follows.
export async function loadBook(url) {
  const answer = await fetch(url); if (!answer.ok) throw new Error("No film at " + url);
  const all = await answer.arrayBuffer(), length = new DataView(all).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(all, 4, length)));
  let from = 4 + length; const pictures = head.size.map(size => { const image = new Image(); image.src = URL.createObjectURL(new Blob([all.slice(from, from += size)], { type: "image/webp" })); return image; });
  await Promise.all(pictures.slice(0, 16).map(p => p.decode())); return new FlipBook(head, pictures);
}
export class FlipBook {
  constructor({ width, height, seconds, at }, pictures) { Object.assign(this, { width, height, seconds, at, pictures, t: 0 }); }
  // The drawing for this moment; the ones after it are made ready meanwhile.
  show(t) { this.t = t; let i = 0; while (i < this.at.length - 1 && this.at[i + 1] <= t + 1e-6) i++; if (this.shown !== i) { this.shown = i; for (let k = 1; k < 9; k++) this.pictures[i + k]?.decode?.().catch(() => {}); } while (i > 0 && !this.pictures[i].complete) i--; return this.pictures[i]; }
  close() { for (const p of this.pictures) URL.revokeObjectURL(p.src); }
}
