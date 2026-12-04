/* smooth-scroll.js — inertia scrolling for mouse wheel, keys and #links.
   Runs on requestAnimationFrame, so it matches your screen: 60 / 120 / 144 fps.
   Time-based easing = same feel on every refresh rate.
   Interruptible: every new wheel tick re-aims from the CURRENT position. */
(() => {
  "use strict";
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const root = document.documentElement;
  const SMOOTH = 9; // higher = snappier, lower = floatier
  const KEY_STEP = 80; // arrow key distance (px)

  let current = scrollY; // position we draw (float)
  let target = scrollY; // position we are moving to
  let ticking = false;
  let last = 0;
  let lastSet = scrollY;

  const maxY = () => Math.max(0, root.scrollHeight - innerHeight);
  const clamp = (v) => Math.min(Math.max(v, 0), maxY());

  root.style.scrollBehavior = "auto"; // CSS smooth would fight this script

  function loop(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    current += (target - current) * (1 - Math.exp(-SMOOTH * dt));
    if (Math.abs(target - current) < 0.05) {
      current = target;
      ticking = false;
    }
    lastSet = current;
    scrollTo({ top: current, behavior: "instant" });
    if (ticking) requestAnimationFrame(loop);
  }

  function go(y) {
    if (!ticking) {
      current = scrollY;
      ticking = true;
      last = performance.now();
      requestAnimationFrame(loop);
    }
    target = clamp(y);
  }

  // someone else moved the page (scrollbar drag, touch, find-in-page) → follow it
  addEventListener(
    "scroll",
    () => {
      if (Math.abs(scrollY - lastSet) > 2) {
        current = target = lastSet = scrollY;
        ticking = false;
      }
    },
    { passive: true },
  );

  addEventListener(
    "wheel",
    (e) => {
      if (e.ctrlKey || e.defaultPrevented) return; // pinch-zoom
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; // sideways scroll
      const ta = e.target.closest && e.target.closest("textarea");
      if (ta && ta.scrollHeight > ta.clientHeight) return; // let the textarea scroll
      let dy = e.deltaY;
      if (e.deltaMode === 1) dy *= 16;
      else if (e.deltaMode === 2) dy *= innerHeight;
      e.preventDefault();
      if (!ticking) target = scrollY;
      go(target + dy);
    },
    { passive: false },
  );

  addEventListener("keydown", (e) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    if (
      e.target.closest &&
      e.target.closest("input,textarea,select,button,a,[contenteditable]")
    )
      return;
    const base = ticking ? target : scrollY;
    const page = innerHeight * 0.9;
    const map = {
      ArrowDown: base + KEY_STEP,
      ArrowUp: base - KEY_STEP,
      PageDown: base + page,
      PageUp: base - page,
      Home: 0,
      End: maxY(),
      " ": base + (e.shiftKey ? -page : page),
    };
    if (!(e.key in map)) return;
    e.preventDefault();
    go(map[e.key]);
  });

  // #anchor links
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (
      !a ||
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey
    )
      return;
    const id = a.getAttribute("href").slice(1);
    if (!id) return; // placeholder href="#"
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    go(el.getBoundingClientRect().top + scrollY);
    history.pushState(null, "", "#" + id);
  });

  addEventListener(
    "resize",
    () => {
      target = clamp(target);
    },
    { passive: true },
  );

  window.smoothScroll = { to: go };
})();
