/* ==========================================================================
   NPDev's Cosmos — Flagship Homepage Controller
   Renders calm starfield canvas + accessible Quiz Portal populated from
   quiz/registry.js (single source of truth for all tracks).
   ========================================================================== */
(function () {
  const prefs = window.CosmosPrefs;
  const reg = window.QUIZ_REGISTRY;

  // Wire corner theme toggle
  const themeBtn = document.getElementById("cosmosThemeBtn");
  if (themeBtn && prefs) {
    prefs.applyTheme(prefs.getTheme());
    themeBtn.addEventListener("click", () => prefs.toggleTheme());
  }

  // Build portal cards dynamically from registry
  const portalGrid = document.getElementById("portalGrid");
  const closeBtn = document.getElementById("portalCloseBtn");
  if (closeBtn && prefs) closeBtn.innerHTML = prefs.ICONS.close;

  if (portalGrid && reg && reg.tracks) {
    portalGrid.innerHTML = "";
    Object.values(reg.tracks).forEach(t => {
      const card = document.createElement("a");
      card.className = "portal-card" + (t.status === "soon" ? " is-soon" : "");
      card.href = `quiz/play.html?track=${encodeURIComponent(t.id)}`;

      const badge = document.createElement("span");
      badge.className = "portal-badge";
      badge.textContent = t.status === "soon" ? `${t.badge} \u00b7 Soon` : t.badge;

      const title = document.createElement("h3");
      title.textContent = t.shortTitle || t.title;

      const desc = document.createElement("p");
      desc.textContent = t.description || "";

      const go = document.createElement("span");
      go.className = "portal-go";
      go.textContent = t.status === "soon" ? "Preview \u2192" : "Enter \u2192";

      card.append(badge, title, desc, go);
      portalGrid.appendChild(card);
    });
  }

  // Portal modal open / close with focus trap, inert background, and Esc support
  const openBtn = document.getElementById("openPortalBtn");
  const backdrop = document.getElementById("portalBackdrop");
  const stage = document.querySelector(".cosmos-stage");
  const controls = document.querySelector(".cosmos-controls");
  let lastFocused = null;

  function getFocusable() {
    if (!backdrop) return [];
    return Array.from(
      backdrop.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
    ).filter(el => el.offsetParent !== null);
  }

  function setBackgroundInert(on) {
    [stage, controls].forEach(el => {
      if (!el) return;
      if (on) {
        el.setAttribute("aria-hidden", "true");
        if ("inert" in el) el.inert = true;
      } else {
        el.removeAttribute("aria-hidden");
        if ("inert" in el) el.inert = false;
      }
    });
  }

  function openPortal() {
    if (!backdrop) return;
    lastFocused = document.activeElement;
    setBackgroundInert(true);
    backdrop.classList.add("open");
    backdrop.setAttribute("aria-hidden", "false");
    const firstCard = backdrop.querySelector(".portal-card") || closeBtn;
    if (firstCard) setTimeout(() => firstCard.focus(), 60);
  }

  function closePortal() {
    if (!backdrop) return;
    backdrop.classList.remove("open");
    backdrop.setAttribute("aria-hidden", "true");
    setBackgroundInert(false);
    if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
  }

  if (openBtn) openBtn.addEventListener("click", openPortal);
  if (closeBtn) closeBtn.addEventListener("click", closePortal);
  if (backdrop) {
    backdrop.addEventListener("click", e => {
      if (e.target === backdrop) closePortal();
    });
  }
  document.addEventListener("keydown", e => {
    if (!backdrop || !backdrop.classList.contains("open")) return;
    if (e.key === "Escape") {
      closePortal();
    } else if (e.key === "Tab") {
      const focusable = getFocusable();
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  // Subtle ambient starfield canvas (respects prefers-reduced-motion)
  const canvas = document.getElementById("cosmosCanvas");
  if (!canvas || !canvas.getContext) return;

  const ctx = canvas.getContext("2d");
  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let width = 0;
  let height = 0;
  let stars = [];
  let rafId = null;

  function getStarPalette() {
    const cs = getComputedStyle(document.documentElement);
    return {
      rgb: cs.getPropertyValue("--star-rgb").trim() || "218, 228, 255",
      maxAlpha: parseFloat(cs.getPropertyValue("--star-alpha-max")) || 0.72
    };
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const targetCount = Math.min(85, Math.max(36, Math.floor((width * height) / 14000)));
    stars = Array.from({ length: targetCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.6 + Math.random() * 1.45,
      base: 0.28 + Math.random() * 0.72,
      speed: 0.004 + Math.random() * 0.011,
      driftX: (Math.random() - 0.5) * 0.08,
      driftY: (Math.random() - 0.5) * 0.05,
      phase: Math.random() * Math.PI * 2
    }));
  }

  function drawFrame() {
    ctx.clearRect(0, 0, width, height);
    const { rgb, maxAlpha } = getStarPalette();

    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      if (!reducedMotion) {
        s.phase += s.speed;
        s.x += s.driftX;
        s.y += s.driftY;
        if (s.x < -4) s.x = width + 4;
        if (s.x > width + 4) s.x = -4;
        if (s.y < -4) s.y = height + 4;
        if (s.y > height + 4) s.y = -4;
      }
      const twinkle = reducedMotion ? 1 : 0.62 + 0.38 * Math.sin(s.phase);
      const alpha = (s.base * twinkle * maxAlpha).toFixed(3);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${rgb}, ${alpha})`;
      ctx.fill();
    }

    if (!reducedMotion) rafId = requestAnimationFrame(drawFrame);
  }

  resize();
  drawFrame();

  // Redraw stars on theme flip even when prefers-reduced-motion stops the loop
  if (reducedMotion && window.MutationObserver) {
    new MutationObserver(() => drawFrame()).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"]
    });
  }

  let resizeTimer = null;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (rafId) cancelAnimationFrame(rafId);
      resize();
      drawFrame();
    }, 150);
  });

  document.addEventListener("visibilitychange", () => {
    if (reducedMotion) return;
    if (document.hidden && rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    } else if (!document.hidden && !rafId) {
      drawFrame();
    }
  });
})();
