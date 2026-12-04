/* hero-ascii.js — ASCII "decode" effect for the HERO text only, on page open.
   Unresolved letters are dim random ASCII; resolved letters turn bright.
   Order: role → name → tagline → intro. Skipped if prefers-reduced-motion. */
(() => {
  "use strict";
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!document.querySelector("#home")) return;

  const NOISE = "#@$%&*+=<>[]{}/\\|0123456789";
  const SETTLE = "+=-:."; // light glyphs just before a letter resolves
  const TICK = 50; // ms between glyph changes

  // [selector, start delay ms]
  const STEPS = [
    ["#home .hero__role", 0],
    ["#home .hero__title", 200],
    ["#home .hero__tagline", 500],
    ["#home .hero__intro", 800],
  ];

  const css = document.createElement("style");
  css.textContent = `
    .ha-c { opacity: .4; transition: opacity .15s linear; font-variant-ligatures: none; }
    .ha-c.on { opacity: 1; }`;
  document.head.appendChild(css);

  const pick = (s) => s[(Math.random() * s.length) | 0];

  function prepare(el) {
    const r = el.getBoundingClientRect();
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) =>
        n.nodeValue.trim() && !(n.parentElement && n.parentElement.closest("a"))
          ? NodeFilter.FILTER_ACCEPT
          : NodeFilter.FILTER_REJECT,
    });
    const nodes = [];
    let n;
    while ((n = walker.nextNode())) nodes.push(n);

    const chars = [],
      groups = [];
    nodes.forEach((node) => {
      const spans = [];
      const frag = document.createDocumentFragment();
      for (const ch of node.nodeValue) {
        const s = document.createElement("span");
        s.className = "ha-c";
        s.textContent = ch;
        frag.appendChild(s);
        spans.push(s);
        chars.push({ s, ch, ws: /\s/.test(ch), at: 0, on: false });
      }
      node.parentNode.replaceChild(frag, node);
      groups.push({ orig: node, spans });
    });

    const total = chars.length;
    chars.forEach((c, i) => {
      c.at = (i / total) * 0.7 + Math.random() * 0.3;
    });

    // lock size so the page does not jump while glyph widths change
    el.style.minHeight = r.height + "px";
    el.style.minWidth = r.width + "px";

    const item = {
      el,
      chars,
      groups,
      t0: 0,
      last: 0,
      duration: Math.min(900 + total * 8, 1800),
    };
    render(item, 0);
    return item;
  }

  function render(item, p) {
    for (const c of item.chars) {
      if (c.ws) continue;
      if (p >= c.at) {
        if (!c.on) {
          c.on = true;
          c.s.textContent = c.ch;
          c.s.classList.add("on");
        }
      } else {
        c.s.textContent = p >= c.at - 0.08 ? pick(SETTLE) : pick(NOISE);
      }
    }
  }

  function finish(item) {
    item.groups.forEach(({ orig, spans }) => {
      // put the original text back (clean DOM)
      spans[0].replaceWith(orig);
      for (let i = 1; i < spans.length; i++) spans[i].remove();
    });
    item.el.style.minHeight = "";
    item.el.style.minWidth = "";
  }

  const running = new Set();
  let raf = 0;

  function frame(now) {
    for (const item of running) {
      const p = Math.min((now - item.t0) / item.duration, 1);
      if (p >= 1) {
        running.delete(item);
        finish(item);
      } else if (now - item.last >= TICK) {
        item.last = now;
        render(item, p);
      }
    }
    raf = running.size ? requestAnimationFrame(frame) : 0;
  }

  STEPS.forEach(([sel, delay]) => {
    const el = document.querySelector(sel);
    if (!el) return;
    const item = prepare(el); // runs now → no flash of normal text
    setTimeout(() => {
      item.t0 = performance.now();
      running.add(item);
      if (!raf) raf = requestAnimationFrame(frame);
    }, delay);
  });
})();
