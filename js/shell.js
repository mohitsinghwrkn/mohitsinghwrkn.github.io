/* ==========================================================================
   npdev's Cosmos — Shared Quiz Wing Shell
   Black hole logo + npdev's Cosmos + Home pill + 10-theme loop button.
   NO Junior/Senior switch button inside quiz pages.
   ========================================================================== */
(function () {
  const prefs = window.CosmosPrefs;
  const reg = window.QUIZ_REGISTRY || { brand: "npdev's Cosmos", wingTitle: "Quiz Wing" };

  const header = document.createElement("header");
  header.className = "site-header";
  header.innerHTML = `
    <div class="header-inner">
      <a href="../index.html" class="brand-link" title="Back to ${reg.brand}">
        <span class="brand-mark">${prefs ? prefs.ICONS.blackHole : ""}</span>
        <span class="brand-text">
          <span class="brand-title">${reg.brand}</span>
          <span class="brand-sub">${reg.wingTitle}</span>
        </span>
      </a>
      <div class="header-right">
        <a href="../index.html" class="nav-pill" title="Return to main page to switch quiz track">&larr; Home</a>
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
