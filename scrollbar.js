/* scrollbar.js — custom scrollbar: one thin white line + one white dot.
   Dot = scroll position. Drag the dot, or click the line to jump.
   Mouse devices only (phones keep their normal overlay scrollbar). */
(() => {
  "use strict";
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  const PAD = 28; // gap at top and bottom (px)

  const css = document.createElement("style");
  css.textContent = `
    html { scrollbar-width: none; }
    ::-webkit-scrollbar { display: none; width: 0; height: 0; }

    .sb {
      position: fixed;
      top: ${PAD}px;
      bottom: ${PAD}px;
      right: max(8px, env(safe-area-inset-right));
      width: 24px;
      z-index: 9998;
      cursor: pointer;
      transition: opacity .3s ease;
    }
    .sb::before {                       /* the line */
      content: "";
      position: absolute;
      left: 50%;
      top: 0;
      bottom: 0;
      width: 1px;
      background: rgba(255, 255, 255, .45);
      transform: translateX(-50%);
    }
    .sb__dot {                          /* the dot */
      position: absolute;
      left: 50%;
      top: 0;
      width: 10px;
      height: 10px;
      margin: -5px 0 0 -5px;
      border-radius: 50%;
      background: #fff;
      scale: 1;
      transition: scale .2s cubic-bezier(.2,.8,.2,1);
      touch-action: none;
      will-change: transform;
    }
    .sb:hover .sb__dot { scale: 1.4; }
    .sb--drag .sb__dot { scale: 1.8; }
    .sb--off { opacity: 0; pointer-events: none; }
    @media (max-width: 600px) { .sb { display: none; } }
    @media (prefers-reduced-motion: reduce) { .sb__dot { transition: none; } }
  `;
  document.head.appendChild(css);

  const sb = document.createElement("div");
  const dot = document.createElement("div");
  sb.className = "sb";
  dot.className = "sb__dot";
  sb.setAttribute("aria-hidden", "true");
  sb.appendChild(dot);
  document.body.appendChild(sb);

  const root = document.documentElement;
  const clamp = (v) => Math.min(Math.max(v, 0), 1);
  let raf = 0,
    dragging = false;

  function update() {
    raf = 0;
    const max = Math.max(0, root.scrollHeight - innerHeight);
    sb.classList.toggle("sb--off", max <= 0);
    const p = max ? clamp(scrollY / max) : 0;
    dot.style.transform = `translate3d(0, ${p * sb.clientHeight}px, 0)`;
  }
  const req = () => {
    if (!raf) raf = requestAnimationFrame(update);
  };

  const maxScroll = () => Math.max(0, root.scrollHeight - innerHeight);
  const progressFrom = (clientY) => {
    const r = sb.getBoundingClientRect();
    return clamp((clientY - r.top) / r.height);
  };

  // drag the dot (1:1 with the pointer)
  dot.addEventListener("pointerdown", (e) => {
    dragging = true;
    dot.setPointerCapture(e.pointerId);
    sb.classList.add("sb--drag");
    e.preventDefault();
  });
  dot.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    scrollTo({
      top: progressFrom(e.clientY) * maxScroll(),
      behavior: "instant",
    });
  });
  const end = () => {
    dragging = false;
    sb.classList.remove("sb--drag");
  };
  dot.addEventListener("pointerup", end);
  dot.addEventListener("pointercancel", end);

  // click the line → jump there
  sb.addEventListener("pointerdown", (e) => {
    if (e.target === dot) return;
    const y = progressFrom(e.clientY) * maxScroll();
    if (window.smoothScroll) window.smoothScroll.to(y);
    else scrollTo({ top: y, behavior: "smooth" });
  });

  addEventListener("scroll", req, { passive: true });
  addEventListener("resize", req, { passive: true });
  addEventListener("load", req);
  update();
})();
