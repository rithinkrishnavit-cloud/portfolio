// If images/me.png is missing, show a simple placeholder silhouette
document.documentElement.classList.add("js");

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

// If an icon fails to load, hide it (the name still shows)
document.querySelectorAll(".chip img").forEach((img) => {
  img.addEventListener("error", () => img.remove(), { once: true });
});


// ---------- Contact form (Node.js backend) ----------

const form = document.getElementById("contactForm");
const statusEl = document.getElementById("formStatus");

if (form) {
  const sendBtn = form.querySelector('button[type="submit"]');
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    // Get form data
    const data = new FormData(form);

    const name = data.get("name").trim();
    const email = data.get("email").trim();
    const message = data.get("message").trim();

    try {
      // Send data to Node.js backend
      statusEl.textContent = "Sending message...";
      sendBtn.disabled = true;

      const response = await fetch(
        "http://localhost:5000/api/contact",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            name,
            email,
            message
          })
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message);
      }

      // Success
      statusEl.textContent = result.message;
      form.reset();

    } catch (error) {
      statusEl.textContent = error.message || "Something went wrong!";
    } finally {
      sendBtn.disabled = false;
    }
  });
}


// Footer year
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();
