// Shared behaviour for the Mistral-inspired design.
(function () {
  // Tones for the pixel panels: each is a set of close shades
  const TONES = {
    yellow: ["#ffaf01", "#fec63a", "#ffdd73", "#ffc21f"],
    tangerine: ["#ff8204", "#ff9932", "#ffb060", "#ff8f1c"],
    orange: ["#fa500f", "#ff6529", "#ff8e61", "#ff5a1c"],
    red: ["#e51300", "#ff6660", "#f66c60", "#ee3a2a"],
    cream: ["#ebe9e0", "#e4e2d6", "#f2f1e8", "#dedcd0"],
  };
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  // Pixel panels: a grid of tiles in the panel's tone, a few repaint slowly
  document.querySelectorAll(".pixel-panel").forEach((panel) => {
    const tone = TONES[panel.dataset.tone] || TONES.orange;
    const cols = 12;
    const rows = 9;
    const tiles = document.createElement("div");
    tiles.className = "tiles";
    tiles.setAttribute("aria-hidden", "true");
    tiles.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    tiles.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
    const cells = [];
    for (let i = 0; i < cols * rows; i++) {
      const t = document.createElement("i");
      t.style.background = pick(tone);
      tiles.appendChild(t);
      cells.push(t);
    }
    panel.prepend(tiles);
    if (!reduceMotion) {
      setInterval(() => {
        for (let k = 0; k < 4; k++) pick(cells).style.background = pick(tone);
      }, 700);
    }
  });

  // Side menu: highlight the row currently in view
  document.querySelectorAll(".side-menu").forEach((menu) => {
    const links = [...menu.querySelectorAll('a[href^="#"]')];
    const targets = links.map((a) => document.querySelector(a.getAttribute("href")));
    const update = () => {
      let current = links[0];
      targets.forEach((t, i) => {
        if (t && t.getBoundingClientRect().top <= innerHeight * 0.45) current = links[i];
      });
      links.forEach((a) => a.classList.toggle("active", a === current));
    };
    addEventListener("scroll", update, { passive: true });
    update();
  });
})();
