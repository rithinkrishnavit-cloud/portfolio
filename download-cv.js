/* download-cv.js — fixed "Download CV" button.
   At the top of the page: bottom LEFT.  After you scroll: it glides to bottom RIGHT.
   Scroll back to the top: it glides back to the left.
   Fades out when the footer is on screen so it never covers the contact form. */
(() => {
  ("use strict");

  // ✏️ change these two lines for your file
  const CV_URL = "cv/Rithin-krishnaV3.pdf"; // the real file in your folder
  const CV_NAME = "Rithin-Krishna-V-CV.pdf"; // the name the visitor sees

  const GO_RIGHT_AFTER = 60; // px scrolled before the button moves right
  const GO_LEFT_BEFORE = 20; // px: moves back left when closer to top than this

  const css = document.createElement("style");
  css.textContent = `
    .cv-btn {
      --x: 0px;
      --y: 16px;
      position: fixed;
      left: clamp(24px, 7vw, 120px);          /* lines up with page text */
      bottom: max(50px, env(safe-area-inset-bottom));
      z-index: 9990;
      display: inline-flex;
      align-items: center;
      gap: .6rem;
      min-height: 44px;                       /* touch friendly */
      padding: .7rem 1.3rem;
      border: 1px solid rgba(255,255,255,.4);
      border-radius: 14px;
      background: rgba(8,12,22,.55);
      -webkit-backdrop-filter: blur(14px) saturate(160%);
      backdrop-filter: blur(14px) saturate(160%);
      color: #f1f4fb;
      font: 500 .8rem/1 "Mona Sans", system-ui, sans-serif;
      letter-spacing: .16em;
      text-transform: uppercase;
      text-decoration: none;
      white-space: nowrap;
      opacity: 0;
      pointer-events: none;
      transform: translate3d(var(--x), var(--y), 0);
      scale: 1;
      transition:
        transform .7s cubic-bezier(.22,1,.36,1),
        opacity .5s ease,
        scale .12s ease,
        background .2s ease,
        color .2s ease;
    }
    .cv-btn.is-in { --y: 0px; opacity: 1; pointer-events: auto; }
    .cv-btn.is-right { --x: var(--dx, 0px); }
    .cv-btn.is-in.is-hidden { --y: 16px; opacity: 0; pointer-events: none; }
    .cv-btn:hover, .cv-btn:focus-visible { background: #f1f4fb; color: #080c16; outline: none; }
    .cv-btn:active { scale: .97; }
    .cv-btn__icon { display: inline-block; transition: transform .25s ease; }
    .cv-btn:hover .cv-btn__icon { transform: translateY(2px); }
    @media (max-width: 480px) { .cv-btn { left: 20px; font-size: .72rem; padding: .65rem 1.1rem; } }
    @media (prefers-reduced-motion: reduce) { .cv-btn, .cv-btn__icon { transition: opacity .2s ease; } }
  `;
  document.head.appendChild(css);

  const a = document.createElement("a");
  a.className = "cv-btn";
  a.href = CV_URL;
  a.setAttribute("download", CV_NAME);
  a.setAttribute("aria-label", "Download CV (PDF)");
  a.innerHTML =
    '<span>Download CV</span><span class="cv-btn__icon" aria-hidden="true">↓</span>';
  document.body.appendChild(a);

  // how far the button must travel to reach the right side
  function measure() {
    const w = a.offsetWidth;
    const leftPad = parseFloat(getComputedStyle(a).left) || 24;
    const pad = Math.min(Math.max(innerWidth * 0.07, 24), 120);
    // keep clear of the custom scrollbar line on desktop
    const hasBar =
      matchMedia("(hover: hover) and (pointer: fine)").matches &&
      innerWidth > 600;
    const rightPad = hasBar ? Math.max(pad, 48) : Math.min(pad, 20);
    a.style.setProperty(
      "--dx",
      Math.max(0, innerWidth - w - leftPad - rightPad) + "px",
    );
  }

  let raf = 0;
  function onScroll() {
    raf = 0;
    const y = scrollY;
    if (y > GO_RIGHT_AFTER) a.classList.add("is-right");
    else if (y < GO_LEFT_BEFORE) a.classList.remove("is-right");
  }
  addEventListener(
    "scroll",
    () => {
      if (!raf) raf = requestAnimationFrame(onScroll);
    },
    { passive: true },
  );
  addEventListener("resize", measure, { passive: true });

  measure();
  onScroll();

  // show after the hero text has started loading
  setTimeout(() => {
    measure();
    a.classList.add("is-in");
  }, 1200);

  // hide while the footer is visible
  const footer = document.querySelector(".footer");
  if (footer && "IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => {
      a.classList.toggle("is-hidden", e.isIntersecting);
    }).observe(footer);
  }
})();
