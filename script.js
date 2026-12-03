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

photo.addEventListener("error", () => {
  photo.src = placeholder;
}, { once: true });

// If an icon fails to load, hide it (the name still shows)
document.querySelectorAll(".chip img").forEach((img) => {
  img.addEventListener("error", () => img.remove(), { once: true });
});
