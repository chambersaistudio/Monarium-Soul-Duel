// Opaque-body stroke only: transparent aura and soft shadows stay soft.
// Generated once during frame decoding and disposed with the existing clip LRU.
export function outlineCel(image) {
  const width = image.naturalWidth || image.width, height = image.naturalHeight || image.height;
  if (!width || !height || !globalThis.document?.createElement) return image;
  const mask = document.createElement("canvas");
  mask.width = width; mask.height = height;
  const m = mask.getContext("2d", { willReadFrequently: true });
  m.drawImage(image, 0, 0);
  const pixels = m.getImageData(0, 0, width, height);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const alpha = pixels.data[i + 3];
    pixels.data[i] = 12; pixels.data[i + 1] = 13; pixels.data[i + 2] = 18;
    pixels.data[i + 3] = alpha >= 220 ? 255 : 0;
  }
  m.putImageData(pixels, 0, 0);
  const result = document.createElement("canvas");
  result.width = width; result.height = height;
  const c = result.getContext("2d");
  // Three source pixels = a thin animation line at battle display size.
  for (let n = 0; n < 12; n++) {
    const angle = n * Math.PI / 6;
    c.drawImage(mask, Math.cos(angle) * 3, Math.sin(angle) * 3);
  }
  c.drawImage(image, 0, 0);
  mask.width = mask.height = 0;
  return result;
}
