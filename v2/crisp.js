// Sharp small pictures. A browser shrinking a big drawing in one jump skips most of
// its pixels, which looks jagged on a phone. Each drawing is halved until it is close
// to the size it is shown at, and kept, so the last step is always a small one.
const halves = new WeakMap();
export function crisp(image, shown) {
  const width = image?.naturalWidth || image?.width, height = image?.naturalHeight || image?.height;
  if (!width || !height || !(shown > 0) || height < shown * 1.9 || !globalThis.document?.createElement) return image;
  let steps = halves.get(image); if (!steps) halves.set(image, steps = []);
  let from = image, w = width, h = height;
  for (let n = 0; h >= shown * 1.9; n++) {
    w = Math.max(1, Math.round(w / 2)); h = Math.max(1, Math.round(h / 2));
    if (!steps[n]) {
      const canvas = document.createElement("canvas"); canvas.width = w; canvas.height = h;
      const c = canvas.getContext("2d"); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high";
      c.drawImage(from, 0, 0, w, h); steps[n] = canvas;
    }
    from = steps[n];
  }
  return from;
}
// How many real screen pixels one unit of this canvas covers right now.
export const pixelsPerUnit = ctx => { const m = ctx.getTransform?.(); return m ? Math.hypot(m.b, m.d) : 1; };
