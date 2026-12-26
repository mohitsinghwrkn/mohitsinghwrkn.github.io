/* ==========================================================================
   npdev's Cosmos — 10-Theme Looping Engine (5 Light + 5 Dark) & Brand SVG
   Starts on Paper Linen (Light 1/5). Clicking loops through all 10 themes.
   ========================================================================== */
(function () {
  const THEME_KEY = "npdevs_cosmos_theme_v2";

  const THEMES = [
    { id: "linen",      mode: "light", label: "Paper Linen",      slot: "Light 1/5", meta: "#f7f4ee" },
    { id: "eucalyptus", mode: "light", label: "Eucalyptus Mist",  slot: "Light 2/5", meta: "#f0f5f1" },
    { id: "sandstone",  mode: "light", label: "Peach Sandstone",  slot: "Light 3/5", meta: "#faf3ed" },
    { id: "lavender",   mode: "light", label: "Hazy Lavender",    slot: "Light 4/5", meta: "#f5f2f9" },
    { id: "oat",        mode: "light", label: "Morning Oat",      slot: "Light 5/5", meta: "#f3f2eb" },
    { id: "espresso",   mode: "dark",  label: "Espresso Dusk",    slot: "Dark 1/5",  meta: "#161210" },
    { id: "moss",       mode: "dark",  label: "Moss Observatory", slot: "Dark 2/5",  meta: "#111613" },
    { id: "plum",       mode: "dark",  label: "Velvet Plum",      slot: "Dark 3/5",  meta: "#17121b" },
    { id: "graphite",   mode: "dark",  label: "Warm Graphite",    slot: "Dark 4/5",  meta: "#141413" },
    { id: "canyon",     mode: "dark",  label: "Canyon Ember",     slot: "Dark 5/5",  meta: "#181211" }
  ];

  const BLACK_HOLE_SVG = `
    <svg viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <path d="M 33 58 C 33 27, 87 27, 87 58" stroke="var(--bh-disk)" stroke-width="5.2" stroke-linecap="round" opacity="0.58"/>
      <path d="M 38 58 C 38 33, 82 33, 82 58" stroke="var(--bh-ring)" stroke-width="2.1" stroke-linecap="round" opacity="0.88"/>
      <path d="M 42 68 C 44 86, 76 86, 78 68" stroke="var(--bh-disk)" stroke-width="3.2" stroke-linecap="round" opacity="0.48"/>
      <ellipse cx="60" cy="61" rx="53" ry="12.5" transform="rotate(-10 60 61)" stroke="var(--bh-disk)" stroke-width="1.4" opacity="0.32"/>
      <circle cx="60" cy="60" r="22.5" fill="var(--bh-core)"/>
      <circle cx="60" cy="60" r="23.2" stroke="var(--bh-ring)" stroke-width="1.8" opacity="0.92"/>
      <path d="M 10 69 C 24 77, 96 66, 110 52" stroke="var(--bh-disk)" stroke-width="6.2" stroke-linecap="round" opacity="0.95"/>
      <path d="M 16 68 C 30 74, 90 65, 104 53" stroke="var(--bh-ring)" stroke-width="2.2" stroke-linecap="round" opacity="0.95"/>
    </svg>`;

  const ICONS = {
    blackHole: BLACK_HOLE_SVG,
    close: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`
  };

  function findTheme(id) {
    return THEMES.find(t => t.id === id) || THEMES[0];
  }

  function getTheme() {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved && THEMES.some(t => t.id === saved)) return findTheme(saved);
    } catch (e) {}
    return THEMES[0];
  }

  let toastTimer = null;

  function showToast(theme) {
    let el = document.getElementById("themeToast");
    if (!el) {
      el = document.createElement("div");
      el.id = "themeToast";
      el.className = "theme-toast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.innerHTML = `<span class="swatch-dot" aria-hidden="true"></span><span></span>`;
    el.querySelectorAll("span")[1].textContent = `${theme.label} \u00b7 ${theme.slot}`;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 1600);
  }

  function applyTheme(themeObj) {
    const t = typeof themeObj === "string" ? findTheme(themeObj) : (themeObj || THEMES[0]);
    document.documentElement.setAttribute("data-theme", t.id);
    document.documentElement.setAttribute("data-mode", t.mode);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", t.meta);
    document.querySelectorAll("[data-theme-toggle]").forEach(btn => {
      const nextIdx = (THEMES.indexOf(t) + 1) % THEMES.length;
      const nxt = THEMES[nextIdx];
      btn.setAttribute("aria-label", `Theme: ${t.label} (${t.slot}). Switch to ${nxt.label}`);
      btn.setAttribute("title", `${t.label} (${t.slot}) \u2014 click for next theme`);
      const num = THEMES.indexOf(t) + 1;
      btn.innerHTML = `<span class="swatch-dot" aria-hidden="true"></span><span class="theme-label">${num}/10</span>`;
    });
    return t;
  }

  function cycleTheme() {
    const current = getTheme();
    const nextIdx = (THEMES.indexOf(current) + 1) % THEMES.length;
    const next = THEMES[nextIdx];
    try { localStorage.setItem(THEME_KEY, next.id); } catch (e) {}
    applyTheme(next);
    showToast(next);
    return next;
  }

  window.CosmosPrefs = {
    THEMES,
    ICONS,
    getTheme,
    applyTheme,
    cycleTheme
  };
})();
