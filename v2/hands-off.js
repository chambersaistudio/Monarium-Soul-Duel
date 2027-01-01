// The phone's own gestures have no place in a game: pinching, double tap zoom, text
// selection and the long-press magnifier. What belongs to the system (the swipe home,
// Siri on the home bar) can't be switched off by a web page; the controls keep a little
// distance from it instead (.battle-deck in style.css).
const typing = target => Boolean(target?.closest?.("input,textarea,select,[contenteditable],.can-copy"));
export function keepStill(doc = document, win = window) {
  const stop = e => { if (e.cancelable) e.preventDefault(); }, opts = { passive: false, capture: true };
  for (const type of ["gesturestart", "gesturechange", "gestureend"]) doc.addEventListener(type, stop, opts);
  // Two thumbs on two buttons are fine: they still press. They just never become a pinch.
  doc.addEventListener("touchmove", e => { if (e.touches.length > 1 || e.scale && e.scale !== 1) stop(e); }, opts);
  doc.addEventListener("dblclick", e => { if (!typing(e.target)) stop(e); }, opts);
  doc.addEventListener("selectstart", e => { if (!typing(e.target.nodeType === 1 ? e.target : e.target.parentElement)) stop(e); }, opts);
  doc.addEventListener("dragstart", stop, opts);
  doc.addEventListener("selectionchange", () => { const s = doc.getSelection?.(), at = s?.anchorNode; if (!s || s.isCollapsed || typing(doc.activeElement) || typing(at?.nodeType === 1 ? at : at?.parentElement)) return; s.removeAllRanges(); });
  // Zoomed in anyway (an old tab, the keyboard): back to the whole picture.
  const view = win.visualViewport, meta = doc.querySelector('meta[name="viewport"]'); let busy = 0;
  const level = () => {
    if (!view || !meta || view.scale < 1.02 || busy || typing(doc.activeElement)) return;
    const was = meta.content; busy = 1; meta.content = was.replace(/,?(minimum|maximum)-scale=[\d.]+/g, "") + ",minimum-scale=1,maximum-scale=1.001";
    win.setTimeout(() => { meta.content = was; win.scrollTo(0, 0); win.setTimeout(() => { busy = 0; }, 250); }, 60);
  };
  view?.addEventListener("resize", level); doc.addEventListener("touchend", () => win.setTimeout(level, 80), { passive: true });
}
