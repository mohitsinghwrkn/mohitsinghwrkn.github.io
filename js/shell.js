/* ==========================================================================
   npdev's Cosmos — Shared Quiz Wing Shell
   Identical header & bottom static footer (footer hidden during active quiz).
   No Hub link, no mute button — clean Junior / Senior nav + theme toggle.
   ========================================================================== */
(function () {
  const prefs = window.CosmosPrefs;
  const reg = window.QUIZ_REGISTRY || { brand: "npdev's Cosmos", wingTitle: "Quiz Wing", tracks: {} };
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
            <span class="brand-short" aria-hidden="true">npdev's</span>
          </span>
          <span class="brand-sub">${reg.wingTitle}</span>
        </span>
      </a>
      <div class="header-right">
        <nav class="header-nav" aria-label="Quiz navigation">
          ${trackLinks}
        </nav>
        <button class="icon-btn" type="button" data-theme-toggle></button>
      </div>
    </div>
  `;

  const footer = document.createElement("footer");
  footer.className = "site-footer";
  footer.innerHTML = `Part of <a href="../index.html">${reg.brand}</a> &middot; Space Science Practice`;

  document.body.prepend(header);
  document.body.append(footer);

  if (prefs) {
    prefs.applyTheme(prefs.getTheme());
    header.querySelectorAll("[data-theme-toggle]").forEach(btn =>
      btn.addEventListener("click", () => prefs.toggleTheme())
    );
  }
})();
