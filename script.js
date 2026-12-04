"use strict";

// ---------- Config ----------
const API_URL = "https://portfolio-t7b6x.vercel.app/api/contact";

// Enables the CSS that depends on JavaScript being available
document.documentElement.classList.add("js");

// ---------- Scroll reveal ----------
const revealElements = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 },
  );
  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

// ---------- Hero photo fallback ----------
// If images/me.png is missing, show a simple placeholder silhouette
const photo = document.getElementById("heroPhoto");

const placeholder =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 420">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#2b3a5a"/>
        <stop offset="1" stop-color="#16203a"/>
      </linearGradient>
    </defs>
    <circle cx="200" cy="140" r="78" fill="url(#g)"/>
    <path d="M40 420c0-98 70-160 160-160s160 62 160 160z" fill="url(#g)"/>
  </svg>`);

if (photo) {
  photo.addEventListener(
    "error",
    () => {
      photo.src = placeholder;
    },
    { once: true },
  );
}

// ---------- Tech stack icons ----------
// If an icon fails to load, remove it (the name still shows)
document.querySelectorAll(".chip img").forEach((img) => {
  img.addEventListener("error", () => img.remove(), { once: true });
});

// ---------- Contact form (Node.js backend) ----------
const form = document.getElementById("contactForm");
const statusEl = document.getElementById("formStatus");

function setStatus(text) {
  if (statusEl) statusEl.textContent = text;
}

if (form) {
  const sendBtn = form.querySelector('button[type="submit"]');

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const data = new FormData(form);
    const payload = {
      name: String(data.get("name") ?? "").trim(),
      email: String(data.get("email") ?? "").trim(),
      message: String(data.get("message") ?? "").trim(),
    };

    if (!payload.name || !payload.email || !payload.message) {
      setStatus("Please fill all fields");
      return;
    }

    setStatus("Sending message...");
    if (sendBtn) sendBtn.disabled = true;

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      // The server always replies with JSON, but guard against anything else
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.message || "Something went wrong!");
      }

      setStatus(result.message || "Message sent successfully!");
      form.reset();
    } catch (error) {
      const serverUnreachable = error instanceof TypeError;
      setStatus(
        serverUnreachable
          ? "Could not reach the server. Please try again later."
          : error.message || "Something went wrong!",
      );
    } finally {
      if (sendBtn) sendBtn.disabled = false;
    }
  });
}

// ---------- Footer year ----------
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();
