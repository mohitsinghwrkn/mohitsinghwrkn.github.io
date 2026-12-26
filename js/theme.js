/* ==========================================================================
   npdev's Cosmos — 10 Popular Alternating Themes (Light / Dark / Light / Dark)
   Starts cleanly on First Light (1/10). Click loops seamlessly 1 → 10 → 1.
   ========================================================================== */
(function () {
  const THEME_KEY = "npdevs_cosmos_theme_v3";

  const THEMES = [
    { id: "first-light",    mode: "light", label: "First Light",    base: "Minimal White",    meta: "#f7f8fa" },
    { id: "event-horizon",  mode: "dark",  label: "Event Horizon",  base: "Obsidian Amber",   meta: "#0a0a0c" },
    { id: "cloud-nebula",   mode: "light", label: "Cloud Nebula",   base: "Catppuccin Latte", meta: "#eff1f5" },
    { id: "mocha-nebula",   mode: "dark",  label: "Mocha Nebula",   base: "Catppuccin Mocha", meta: "#181825" },
    { id: "dawn-horizon",   mode: "light", label: "Dawn Horizon",   base: "Rosé Pine Dawn",   meta: "#faf6f2" },
    { id: "supernova-rose", mode: "dark",  label: "Supernova Rose", base: "Rosé Pine",        meta: "#191724" },
    { id: "ice-comet",      mode: "light", label: "Ice Comet",      base: "Nord Snow",        meta: "#eceff4" },
    { id: "polar-aurora",   mode: "dark",  label: "Polar Aurora",   base: "Nord Dark",        meta: "#242933" },
    { id: "solar-daylight", mode: "light", label: "Solar Daylight", base: "GitHub Light",     meta: "#f6f8fa" },
    { id: "deep-eclipse",   mode: "dark",  label: "Deep Eclipse",   base: "Dracula",          meta: "#1e1f29" }
  ];

  const ICONS = {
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
    el.querySelectorAll("span")[1].textContent = `${theme.label} \u00b7 ${theme.mode === "dark" ? "Dark" : "Light"}`;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 1650);
  }

  function applyTheme(themeObj) {
    const t = typeof themeObj === "string" ? findTheme(themeObj) : (themeObj || THEMES[0]);
    const idx = THEMES.indexOf(t);
    document.documentElement.setAttribute("data-theme", t.id);
    document.documentElement.setAttribute("data-mode", t.mode);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", t.meta);
    document.querySelectorAll("[data-theme-toggle]").forEach(btn => {
      const nxt = THEMES[(idx + 1) % THEMES.length];
      btn.setAttribute("aria-label", `Theme: ${t.label} (${t.base}). Switch to ${nxt.label}`);
      btn.setAttribute("title", `${t.label} (${t.base}) \u2014 click for ${nxt.label}`);
      btn.innerHTML = `<span class="swatch-dot" aria-hidden="true"></span><span class="theme-label">${idx + 1}/10</span>`;
    });
    return t;
  }

  function cycleTheme() {
    const current = getTheme();
    const next = THEMES[(THEMES.indexOf(current) + 1) % THEMES.length];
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
