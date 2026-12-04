/* cursor.js — custom cursor: instant dot + softly following ring.
   Mouse only. Touch devices keep the normal behaviour (no extra JS). */
(() => {
  "use strict";
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement;
  const make = (cls) => {
    const d = document.createElement("div");
    d.className = cls;
    d.setAttribute("aria-hidden", "true");
    document.body.appendChild(d);
    return d;
  };
  const dot = make("cursor-dot");
  const ring = make("cursor-ring");

  const HOVER =
    'a, button, [role="button"], .chip, .project, .train, label, summary';
  const TEXT = "input, textarea";

  let x = -100,
    y = -100,
    rx = -100,
    ry = -100,
    seen = false,
    last = performance.now();

  root.classList.add("has-cursor");

  addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX;
      y = e.clientY;
      dot.style.transform = `translate3d(${x}px,${y}px,0)`; // dot: zero lag
      if (!seen) {
        seen = true;
        rx = x;
        ry = y;
        root.classList.add("cursor-on");
      }
      const t = e.target.closest ? e.target : null;
      const hover = t && t.closest(HOVER);
      const text = t && t.closest(TEXT);
      root.classList.toggle("cursor-hover", !!hover && !text);
      root.classList.toggle("cursor-text", !!text);
    },
    { passive: true },
  );

  // feedback on press, not on release
  addEventListener("pointerdown", () => root.classList.add("cursor-down"));
  addEventListener("pointerup", () => root.classList.remove("cursor-down"));
  document.addEventListener("mouseleave", () =>
    root.classList.remove("cursor-on"),
  );
  document.addEventListener(
    "mouseenter",
    () => seen && root.classList.add("cursor-on"),
  );

  (function loop(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const k = reduce ? 1 : 1 - Math.exp(-16 * dt); // time-based = same on 60/120 Hz
    rx += (x - rx) * k;
    ry += (y - ry) * k;
    ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
    requestAnimationFrame(loop);
  })(last);
})();
