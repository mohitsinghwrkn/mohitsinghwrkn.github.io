/* ==========================================================================
   npdev's Cosmos — Shared Quiz Wing Shell
   Black hole medallion logo + npdev's Cosmos + Home pill + 10-theme loop.
   NO track-switcher button inside quiz pages.
   ========================================================================== */
(function () {
  const prefs = window.CosmosPrefs;
  const reg = window.QUIZ_REGISTRY || { brand: "npdev's Cosmos", wingTitle: "Quiz Wing", version: "" };
  const v = reg.version ? `?v=${encodeURIComponent(reg.version)}` : "";

  const header = document.createElement("header");
  header.className = "site-header";
  header.innerHTML = `
    <div class="header-inner">
      <a href="../index.html" class="brand-link" title="Back to ${reg.brand}">
        <span class="brand-mark"><img src="../assets/brand-bh-icon.webp${v}" alt="" /></span>
        <span class="brand-text">
          <span class="brand-title">${reg.brand}</span>
          <span class="brand-sub">${reg.wingTitle}</span>
        </span>
      </a>
      <div class="header-right">
        <a href="../index.html" class="nav-pill" title="Return to main page">&larr; Home</a>
        <button class="theme-btn" type="button" data-theme-toggle></button>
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
      btn.addEventListener("click", () => prefs.cycleTheme())
    );
  }
})();
