/* ==========================================================================
   NPDev's Cosmos — Shared Quiz Wing Shell
   Locks identical header height, nav pills (auto-built from registry),
   sound/theme toggles, and footer across every page inside /quiz/.
   ========================================================================== */
(function () {
  const prefs = window.CosmosPrefs;
  const reg = window.QUIZ_REGISTRY || { brand: "NPDev's Cosmos", wingTitle: "Quiz Wing", tracks: {} };
  const params = new URLSearchParams(window.location.search);
  const currentTrack = params.get("track") || "";
  const isPlay = window.location.pathname.endsWith("play.html");

  const trackLinks = Object.values(reg.tracks || {})
    .map(t => {
      const active = isPlay && (currentTrack === t.id || (!currentTrack && t.id === reg.defaultTrack));
      return `<a href="play.html?track=${encodeURIComponent(t.id)}" class="nav-pill ${active ? "active" : ""}">${t.shortTitle || t.title}</a>`;
    })
    .join("");

  const header = document.createElement("header");
  header.className = "site-header";
  header.innerHTML = `
    <div class="header-inner">
      <a href="../index.html" class="brand-link" title="Back to ${reg.brand}">
        <span class="brand-mark">${prefs ? prefs.ICONS.orbit : ""}</span>
        <span class="brand-text">
          <span class="brand-title">
            <span class="brand-full">${reg.brand}</span>
            <span class="brand-short" aria-hidden="true">NPDev's</span>
          </span>
          <span class="brand-sub">${reg.wingTitle}</span>
        </span>
      </a>
      <div class="header-right">
        <nav class="header-nav" aria-label="Quiz navigation">
          <a href="index.html" class="nav-pill nav-hub ${!isPlay ? "active" : ""}">Hub</a>
          ${trackLinks}
        </nav>
        <button class="icon-btn" type="button" data-sound-toggle aria-pressed="true"></button>
        <button class="icon-btn" type="button" data-theme-toggle></button>
      </div>
    </div>
  `;

  const footer = document.createElement("footer");
  footer.className = "site-footer";
  footer.innerHTML = `Part of <a href="../index.html">${reg.brand}</a> &middot; <a href="index.html">Quiz Hub</a>`;

  document.body.prepend(header);
  document.body.append(footer);

  if (prefs) {
    prefs.applyTheme(prefs.getTheme());
    prefs.applySoundUI();
    header.querySelectorAll("[data-theme-toggle]").forEach(btn =>
      btn.addEventListener("click", () => prefs.toggleTheme())
    );
    header.querySelectorAll("[data-sound-toggle]").forEach(btn =>
      btn.addEventListener("click", () => prefs.toggleSound())
    );
  }
})();
