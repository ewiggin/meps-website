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

  // Falling pixel stacks in the hero gutters: every few seconds the bottom
  // piece of one column drops out, the rest fall one cell and a new piece
  // drops in from above.
  const COLORS = ["#ffaf01", "#ff8204", "#fa500f", "#e51300"];
  const CELL = 60;
  function buildField(field) {
    field.innerHTML = "";
    clearInterval(field._timer);
    const frame = Math.min(1152, innerWidth);
    const gutter = (innerWidth - frame) / 2;
    const perSide = Math.min(2, Math.floor(gutter / CELL));
    if (perSide < 1) return;
    const h = field.clientHeight;
    const floor = h * 0.78; // bottom of the stacks
    const columns = [];
    for (const side of ["left", "right"]) {
      for (let c = 0; c < perSide; c++) {
        const x = side === "left" ? c * CELL : innerWidth - (c + 1) * CELL;
        columns.push({ x, pieces: [], max: 2 + Math.floor(Math.random() * 3) });
      }
    }
    const place = (col, el, row) => {
      el.style.transform = `translate3d(${col.x}px, ${floor - (row + 1) * CELL}px, 0)`;
    };
    const makePiece = (col, row, fromAbove) => {
      const el = document.createElement("i");
      const color = pick(COLORS);
      el.className = "pc" + (Math.random() < 0.2 ? " diamond" : "");
      el.style.cssText = `width:${CELL}px;height:${CELL}px;background:${color};--c:${color}`;
      if (fromAbove) {
        place(col, el, row + 6);
        el.style.opacity = "0";
        field.appendChild(el);
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            el.style.opacity = "1";
            place(col, el, row);
          }),
        );
      } else {
        place(col, el, row);
        field.appendChild(el);
      }
      return el;
    };
    columns.forEach((col) => {
      // Columns closest to the content stay shorter
      const n = Math.max(1, col.max - (Math.random() < 0.4 ? 1 : 0));
      for (let r = 0; r < n; r++) col.pieces.push(makePiece(col, r, false));
    });
    if (reduceMotion) return;
    field._timer = setInterval(() => {
      const col = pick(columns);
      const out = col.pieces.shift();
      if (out) {
        out.style.opacity = "0";
        const t = out.style.transform.match(/,\s*([-\d.]+)px/);
        out.style.transform = `translate3d(${col.x}px, ${(t ? +t[1] : floor) + CELL}px, 0)`;
        setTimeout(() => out.remove(), 800);
      }
      col.pieces.forEach((el, r) => place(col, el, r));
      if (col.pieces.length < col.max) {
        setTimeout(() => col.pieces.push(makePiece(col, col.pieces.length, true)), 500);
      }
    }, 1500);
  }
  const fields = document.querySelectorAll(".px-field");
  fields.forEach(buildField);
  let resizeT;
  addEventListener("resize", () => {
    clearTimeout(resizeT);
    resizeT = setTimeout(() => fields.forEach(buildField), 250);
  });

  // Dots travelling down the frame rules
  if (!reduceMotion) {
    const halfFrame = "min(36rem, 50%)";
    [
      { left: `calc(50% - ${halfFrame} - 2px)`, delay: "0s" },
      { left: `calc(50% + ${halfFrame} - 3px)`, delay: "-7s" },
    ].forEach(({ left, delay }) => {
      const d = document.createElement("i");
      d.className = "frame-dot";
      d.setAttribute("aria-hidden", "true");
      d.style.left = left;
      d.style.animationDelay = delay;
      document.body.appendChild(d);
    });
  }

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

  // GoatCounter events. No cookies, nothing stored in the browser and nothing
  // personal sent: only a fixed event name. GoatCounter records the current
  // page as the event's referrer, so every event can be traced to its page.
  const track = (path, title) =>
    window.goatcounter?.count({ path, title: title || path, event: true });

  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    // Links that already carry data-goatcounter-click are counted by GoatCounter
    if (!a || a.closest("[data-goatcounter-click]")) return;
    const href = a.getAttribute("href");
    if (href.startsWith("mailto:")) return track("email-click", "Email link clicked");
    if (a.hasAttribute("hreflang")) {
      const lang = a.getAttribute("hreflang");
      return track(`lang-switch-${lang}`, `Language switched to ${lang}`);
    }
    let url;
    try {
      url = new URL(a.href);
    } catch {
      return;
    }
    if (/^https?:$/.test(url.protocol) && url.host !== location.host) {
      const target = (url.host + url.pathname).replace(/\/$/, "");
      track(`outbound-${target}`, `Outbound: ${target}`);
    }
  });

  // Contact form funnel: started (first interaction). "contact-form-sent" and
  // "contact-form-error" are counted by the form's own script.
  document
    .getElementById("contact-form")
    ?.addEventListener("focusin", () => track("contact-form-start", "Contact form started"), {
      once: true,
    });
})();
