/* ==========================================================================
   npdev's Cosmos — Universal Quiz Engine (Final v8)
   - Separates Core Practice from optional Bonus & Advanced enrichment
   - Clean Learned progress count & bar (removed misleading Best % badge)
   - Visual ID image/video support with next-card preload
   - Balanced Web Audio chimes (controlled by device volume keys)
   ========================================================================== */
(function () {
  const reg = window.QUIZ_REGISTRY;
  const params = new URLSearchParams(window.location.search);
  const requested = params.get("track") || (reg && reg.defaultTrack) || "junior";
  const trackMeta = reg && reg.tracks && reg.tracks[requested];
  const verQuery = (reg && reg.version) ? `?v=${encodeURIComponent(reg.version)}` : "";

  let audioCtx = null;
  let audioOut = null;

  function ensureAudio() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!audioCtx) {
        audioCtx = new AC();
        const comp = audioCtx.createDynamicsCompressor();
        comp.threshold.value = -14;
        comp.knee.value = 18;
        comp.ratio.value = 4;
        comp.attack.value = 0.005;
        comp.release.value = 0.12;
        const master = audioCtx.createGain();
        master.gain.value = 0.72;
        master.connect(comp);
        comp.connect(audioCtx.destination);
        audioOut = master;
      }
      if (audioCtx.state === "suspended") audioCtx.resume();
      return audioCtx;
    } catch (e) {
      return null;
    }
  }

  document.addEventListener("pointerdown", () => { ensureAudio(); }, { once: true, passive: true });

  function playTone(ctx, freq, startOffset, duration, type, peakGain) {
    if (!audioOut) return;
    const t0 = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(peakGain, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain);
    gain.connect(audioOut);
    osc.start(t0);
    osc.stop(t0 + duration + 0.03);
  }

  function playSound(kind) {
    const ctx = ensureAudio();
    if (!ctx) return;
    if (kind === "correct") {
      playTone(ctx, 523.25, 0.0, 0.24, "sine", 0.34);
      playTone(ctx, 659.25, 0.075, 0.26, "sine", 0.32);
      playTone(ctx, 783.99, 0.15, 0.36, "triangle", 0.22);
    } else if (kind === "wrong") {
      playTone(ctx, 329.63, 0.0, 0.20, "triangle", 0.22);
      playTone(ctx, 261.63, 0.12, 0.28, "sine", 0.28);
    } else if (kind === "finish") {
      playTone(ctx, 523.25, 0.0, 0.28, "sine", 0.28);
      playTone(ctx, 659.25, 0.09, 0.28, "sine", 0.26);
      playTone(ctx, 783.99, 0.18, 0.32, "sine", 0.24);
      playTone(ctx, 1046.5, 0.27, 0.50, "triangle", 0.24);
    }
  }

  function burstSparkles(anchorEl) {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = anchorEl.getBoundingClientRect();
    const cx = rect.left + Math.min(rect.width * 0.5, 220);
    const cy = rect.top + rect.height / 2;
    const cs = getComputedStyle(document.documentElement);
    const colors = [
      cs.getPropertyValue("--ok").trim() || "#166534",
      cs.getPropertyValue("--accent").trim() || "#f2a65a",
      cs.getPropertyValue("--bonus").trim() || "#9a5b13"
    ];

    const layer = document.createElement("div");
    layer.className = "sparkle-layer";
    for (let i = 0; i < 10; i++) {
      const dot = document.createElement("span");
      dot.className = "sparkle-dot";
      const angle = (Math.PI * 2 * i) / 10 + (Math.random() - 0.5) * 0.35;
      const dist = 34 + Math.random() * 32;
      dot.style.left = `${cx}px`;
      dot.style.top = `${cy}px`;
      dot.style.background = colors[i % colors.length];
      dot.style.setProperty("--dx", `${(Math.cos(angle) * dist).toFixed(1)}px`);
      dot.style.setProperty("--dy", `${(Math.sin(angle) * dist - 12).toFixed(1)}px`);
      layer.appendChild(dot);
    }
    document.body.appendChild(layer);
    setTimeout(() => layer.remove(), 700);
  }

  function mediaUrl(src) {
    if (!src) return "";
    if (/^(https?:|data:|\/)/i.test(src)) return src;
    return `${src}${verQuery}`;
  }

  function preloadNextMedia(nextItem) {
    if (!nextItem || !nextItem.media || nextItem.media.type !== "image") return;
    const img = new Image();
    img.src = mediaUrl(nextItem.media.src);
  }

  const emptyScreen = document.getElementById("emptyScreen");
  const homeScreen = document.getElementById("homeScreen");
  const quizScreen = document.getElementById("quizScreen");
  const summaryScreen = document.getElementById("summaryScreen");

  const trackBadge = document.getElementById("trackBadge");
  const trackTitle = document.getElementById("trackTitle");
  const topicList = document.getElementById("topicList");
  const bonusSection = document.getElementById("bonusSection");
  const bonusList = document.getElementById("bonusList");
  const startBtn = document.getElementById("startBtn");
  const resumeBtn = document.getElementById("resumeBtn");
  const retryMissedHome = document.getElementById("retryMissedHome");
  const statsText = document.getElementById("statsText");
  const learnedFill = document.getElementById("learnedFill");
  const resetBtn = document.getElementById("resetBtn");

  const quitBtn = document.getElementById("quitBtn");
  const progressText = document.getElementById("progressText");
  const liveScore = document.getElementById("liveScore");
  const progressFill = document.getElementById("progressFill");
  const questionCard = document.getElementById("questionCard");
  const questionTopic = document.getElementById("questionTopic");
  const questionText = document.getElementById("questionText");
  const mediaWrap = document.getElementById("mediaWrap");
  const optionsList = document.getElementById("optionsList");
  const explainBox = document.getElementById("explainBox");
  const nextWrap = document.getElementById("nextWrap");
  const nextBtn = document.getElementById("nextBtn");

  const summaryScore = document.getElementById("summaryScore");
  const summaryPct = document.getElementById("summaryPct");
  const summaryMsg = document.getElementById("summaryMsg");
  const retrySessionMissedBtn = document.getElementById("retrySessionMissedBtn");
  const playAgainBtn = document.getElementById("playAgainBtn");
  const goHomeBtn = document.getElementById("goHomeBtn");
  const reviewWrap = document.getElementById("reviewWrap");
  const reviewList = document.getElementById("reviewList");

  function showScreen(name) {
    emptyScreen.classList.toggle("hidden", name !== "empty");
    homeScreen.classList.toggle("hidden", name !== "home");
    quizScreen.classList.toggle("hidden", name !== "quiz");
    summaryScreen.classList.toggle("hidden", name !== "summary");
    document.body.classList.toggle("in-quiz", name === "quiz");
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function showEmpty(title, text) {
    document.getElementById("emptyTitle").textContent = title;
    document.getElementById("emptyText").textContent = text;
    showScreen("empty");
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function renderMedia(mediaObj) {
    if (!mediaWrap) return;
    mediaWrap.innerHTML = "";
    if (!mediaObj || !mediaObj.src) {
      mediaWrap.classList.add("hidden");
      return;
    }
    if (mediaObj.type === "video") {
      const vid = document.createElement("video");
      vid.src = mediaUrl(mediaObj.src);
      vid.autoplay = true;
      vid.loop = true;
      vid.muted = true;
      vid.playsInline = true;
      vid.setAttribute("playsinline", "");
      if (mediaObj.poster) vid.poster = mediaUrl(mediaObj.poster);
      vid.onerror = () => {
        mediaWrap.innerHTML = `<div class="media-fallback">Clip could not load right now.</div>`;
      };
      mediaWrap.appendChild(vid);
    } else {
      const img = document.createElement("img");
      img.src = mediaUrl(mediaObj.src);
      img.alt = mediaObj.alt || "Quiz image";
      img.decoding = "async";
      img.onerror = () => {
        mediaWrap.innerHTML = `<div class="media-fallback">Image could not load right now. Please check your connection.</div>`;
      };
      mediaWrap.appendChild(img);
    }
    mediaWrap.classList.remove("hidden");
  }

  function initQuiz(data) {
    if (!data || !Array.isArray(data.questions) || data.questions.length === 0) {
      const title = (data && data.title) || (trackMeta && trackMeta.title) || "Quiz";
      showEmpty(`${title} — Coming Soon`, "Practice questions for this group are being prepared right now.");
      return;
    }

    const bank = data.questions;
    const coreBank = bank.filter(i => i.topic !== "bonus");
    const bonusBank = bank.filter(i => i.topic === "bonus");
    const labels = data.topicLabels || { all: "All Core" };
    const storeKey = data.storageKey || (trackMeta && trackMeta.storageKey) || `space_explorers_${requested}_v1`;

    document.title = `${data.title} — ${reg.brand}`;
    trackBadge.textContent = data.badge || (trackMeta && trackMeta.badge) || requested.toUpperCase();
    trackTitle.textContent = data.title || "Space Quiz";

    function loadState() {
      try {
        const raw = localStorage.getItem(storeKey);
        if (raw) {
          const p = JSON.parse(raw);
          return {
            mastered: Array.isArray(p.mastered) ? p.mastered : [],
            missed: Array.isArray(p.missed) ? p.missed : [],
            resume: p.resume && Array.isArray(p.resume.order) ? p.resume : null
          };
        }
      } catch (e) {}
      return { mastered: [], missed: [], resume: null };
    }

    function saveState() {
      try { localStorage.setItem(storeKey, JSON.stringify(state)); } catch (e) {}
    }

    let state = loadState();
    let selectedTopic = "all";
    let session = [];
    let sessionTopic = "all";
    let currentIndex = 0;
    let score = 0;
    let answered = false;
    let sessionMissed = [];
    let currentShuffledOpts = [];

    function makeChip(key, labelText, countVal, extraClass) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip" + (extraClass ? " " + extraClass : "") + (selectedTopic === key ? " active" : "");
      const nameSpan = document.createElement("span");
      nameSpan.textContent = labelText;
      const countSpan = document.createElement("span");
      countSpan.className = "count";
      countSpan.textContent = String(countVal);
      btn.append(nameSpan, countSpan);
      btn.addEventListener("click", () => {
        selectedTopic = key;
        renderHome();
      });
      return btn;
    }

    function renderHome() {
      const counts = { all: coreBank.length };
      Object.keys(labels).forEach(k => {
        if (k !== "all") counts[k] = bank.filter(i => i.topic === k).length;
      });

      // Core topics row (All Core excludes bonus so extras stay cleanly separated)
      topicList.innerHTML = "";
      Object.keys(labels).forEach(key => {
        if (key === "bonus") return;
        if (key !== "all" && !counts[key]) return;
        topicList.appendChild(makeChip(key, labels[key], counts[key], ""));
      });

      // Optional Extras row (Bonus & Advanced)
      if (bonusBank.length > 0 && bonusSection && bonusList) {
        bonusList.innerHTML = "";
        bonusList.appendChild(makeChip("bonus", labels.bonus || "Bonus & Advanced", bonusBank.length, "chip-bonus"));
        bonusSection.classList.remove("hidden");
      } else if (bonusSection) {
        bonusSection.classList.add("hidden");
      }

      const activeCount = selectedTopic === "all" ? coreBank.length : (counts[selectedTopic] || 0);
      startBtn.textContent = selectedTopic === "all"
        ? `Start Practice (${activeCount})`
        : `Start ${labels[selectedTopic]} (${activeCount})`;

      if (state.resume && state.resume.index < state.resume.order.length) {
        const lbl = labels[state.resume.topic] || "Quiz";
        resumeBtn.classList.remove("hidden");
        resumeBtn.textContent = `Continue ${lbl} (${state.resume.index + 1} / ${state.resume.order.length})`;
      } else {
        resumeBtn.classList.add("hidden");
      }

      const missedValid = state.missed.filter(qt => bank.some(i => i.q === qt));
      if (missedValid.length > 0) {
        retryMissedHome.classList.remove("hidden");
        retryMissedHome.textContent = `Practice Missed (${missedValid.length})`;
      } else {
        retryMissedHome.classList.add("hidden");
      }

      // Clean honest progress metric — NO misleading Best: 100%
      if (selectedTopic === "bonus") {
        const bMastered = state.mastered.filter(qt => bonusBank.some(i => i.q === qt)).length;
        const pct = bonusBank.length ? Math.round((bMastered / bonusBank.length) * 100) : 0;
        statsText.textContent = `Bonus learned: ${bMastered} / ${bonusBank.length}`;
        if (learnedFill) learnedFill.style.width = `${pct}%`;
      } else {
        const cMastered = state.mastered.filter(qt => coreBank.some(i => i.q === qt)).length;
        const pct = coreBank.length ? Math.round((cMastered / coreBank.length) * 100) : 0;
        statsText.textContent = `Learned: ${cMastered} / ${coreBank.length}`;
        if (learnedFill) learnedFill.style.width = `${pct}%`;
      }
    }

    function persistResume(nextIdx) {
      if (sessionTopic === "__missed__" || nextIdx >= session.length) {
        state.resume = null;
      } else {
        state.resume = {
          topic: sessionTopic,
          order: session.map(i => i.q),
          index: nextIdx,
          score,
          missed: sessionMissed.map(i => i.q)
        };
      }
    }

    function animateCard() {
      questionCard.classList.remove("card-enter");
      void questionCard.offsetWidth;
      questionCard.classList.add("card-enter");
    }

    function startQuiz(questions, topicKey) {
      if (!questions.length) return;
      ensureAudio();
      session = shuffle(questions);
      sessionTopic = topicKey;
      currentIndex = 0;
      score = 0;
      sessionMissed = [];
      persistResume(0);
      saveState();
      showScreen("quiz");
      renderQuestion();
    }

    function renderQuestion() {
      answered = false;
      const item = session[currentIndex];
      const total = session.length;

      progressText.textContent = `${currentIndex + 1} / ${total}`;
      liveScore.textContent = `Score: ${score}`;
      progressFill.style.width = `${(currentIndex / total) * 100}%`;
      questionTopic.textContent = labels[item.topic] || "Space";
      questionTopic.classList.toggle("is-bonus", item.topic === "bonus");
      questionText.textContent = item.q;
      renderMedia(item.media);

      explainBox.className = "explain-box hidden";
      explainBox.innerHTML = "";
      nextWrap.classList.add("hidden");
      nextBtn.textContent = currentIndex === total - 1 ? "See Score" : "Next \u2192";

      currentShuffledOpts = shuffle(
        item.options.map((text, idx) => ({ text, isCorrect: idx === item.answer }))
      );

      optionsList.innerHTML = "";
      const letters = ["A", "B", "C", "D"];
      currentShuffledOpts.forEach((opt, i) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "opt-btn";
        const badge = document.createElement("span");
        badge.className = "opt-letter";
        badge.textContent = letters[i];
        const label = document.createElement("span");
        label.textContent = opt.text;
        btn.append(badge, label);
        btn.addEventListener("click", () => selectOption(i));
        optionsList.appendChild(btn);
      });

      animateCard();
      if (currentIndex + 1 < total) preloadNextMedia(session[currentIndex + 1]);
    }

    function selectOption(chosenIdx) {
      if (answered) return;
      answered = true;

      const item = session[currentIndex];
      const btns = Array.from(optionsList.querySelectorAll(".opt-btn"));
      const correctIdx = currentShuffledOpts.findIndex(o => o.isCorrect);
      const isRight = chosenIdx === correctIdx;

      btns.forEach((b, i) => {
        b.disabled = true;
        if (i === correctIdx) b.classList.add("correct");
        else if (i === chosenIdx && !isRight) b.classList.add("wrong");
      });

      const titleEl = document.createElement("strong");
      const bodyEl = document.createElement("span");
      bodyEl.textContent = item.explain;

      if (isRight) {
        score++;
        if (!state.mastered.includes(item.q)) state.mastered.push(item.q);
        state.missed = state.missed.filter(qt => qt !== item.q);
        btns[correctIdx].classList.add("pop-correct");
        burstSparkles(btns[correctIdx]);
        playSound("correct");
        explainBox.className = "explain-box ok";
        titleEl.textContent = "Nice! Correct answer.";
      } else {
        sessionMissed.push(item);
        if (!state.missed.includes(item.q)) state.missed.push(item.q);
        btns[chosenIdx].classList.add("nudge-wrong");
        playSound("wrong");
        explainBox.className = "explain-box bad";
        titleEl.textContent = `Good try! Right answer: ${currentShuffledOpts[correctIdx].text}`;
      }

      explainBox.innerHTML = "";
      explainBox.append(titleEl, bodyEl);
      liveScore.textContent = `Score: ${score}`;
      persistResume(currentIndex + 1);
      saveState();

      progressFill.style.width = `${((currentIndex + 1) / session.length) * 100}%`;
      nextWrap.classList.remove("hidden");

      setTimeout(() => {
        const bottomGap = nextWrap.getBoundingClientRect().bottom - (window.innerHeight - 18);
        if (bottomGap > 0) {
          window.scrollBy({ top: bottomGap, behavior: "smooth" });
        }
      }, 60);
    }

    function showSummary() {
      const total = session.length;
      const pct = Math.round((score / total) * 100);
      state.resume = null;
      saveState();

      playSound("finish");

      summaryScore.textContent = `${score} / ${total}`;
      summaryPct.textContent = `${pct}%`;
      summaryMsg.textContent =
        pct >= 90
          ? "Awesome work, space explorer! You know this really well."
          : pct >= 70
          ? "Great job! Review the missed ones below to get even stronger."
          : pct >= 50
          ? "Nice start! Read the short explanations and give it another go."
          : "Keep exploring! Every round helps your brain remember more.";

      if (sessionMissed.length > 0) {
        retrySessionMissedBtn.classList.remove("hidden");
        retrySessionMissedBtn.textContent = `Practice Missed (${sessionMissed.length})`;
        reviewWrap.classList.remove("hidden");
        reviewList.innerHTML = "";
        sessionMissed.forEach(item => {
          const div = document.createElement("div");
          div.className = "review-item";
          if (item.media && item.media.type === "image") {
            const thumb = document.createElement("img");
            thumb.className = "review-thumb";
            thumb.src = mediaUrl(item.media.src);
            thumb.alt = item.media.alt || "Quiz image";
            thumb.loading = "lazy";
            div.appendChild(thumb);
          }
          const qEl = document.createElement("div");
          qEl.className = "review-q";
          qEl.textContent = item.q;
          const aEl = document.createElement("div");
          aEl.className = "review-a";
          aEl.textContent = `Answer: ${item.options[item.answer]}`;
          const eEl = document.createElement("div");
          eEl.className = "review-e";
          eEl.textContent = item.explain;
          div.append(qEl, aEl, eEl);
          reviewList.appendChild(div);
        });
      } else {
        retrySessionMissedBtn.classList.add("hidden");
        reviewWrap.classList.add("hidden");
      }

      showScreen("summary");
    }

    startBtn.addEventListener("click", () => {
      const pool = selectedTopic === "all" ? coreBank : bank.filter(i => i.topic === selectedTopic);
      startQuiz(pool, selectedTopic);
    });

    resumeBtn.addEventListener("click", () => {
      const r = state.resume;
      if (!r || !r.order) return;
      ensureAudio();
      const byQ = new Map(bank.map(i => [i.q, i]));
      const rebuilt = r.order.map(qt => byQ.get(qt)).filter(Boolean);
      if (!rebuilt.length || r.index >= rebuilt.length) {
        state.resume = null;
        saveState();
        renderHome();
        return;
      }
      session = rebuilt;
      sessionTopic = r.topic || "all";
      currentIndex = r.index;
      score = r.score || 0;
      sessionMissed = (r.missed || []).map(qt => byQ.get(qt)).filter(Boolean);
      showScreen("quiz");
      renderQuestion();
    });

    retryMissedHome.addEventListener("click", () => {
      startQuiz(bank.filter(i => state.missed.includes(i.q)), "__missed__");
    });

    retrySessionMissedBtn.addEventListener("click", () => startQuiz(sessionMissed, "__missed__"));
    playAgainBtn.addEventListener("click", () => startQuiz(session, sessionTopic));
    goHomeBtn.addEventListener("click", () => { renderHome(); showScreen("home"); });
    quitBtn.addEventListener("click", () => { saveState(); renderHome(); showScreen("home"); });

    nextBtn.addEventListener("click", () => {
      if (currentIndex < session.length - 1) {
        currentIndex++;
        renderQuestion();
        window.scrollTo({ top: 0, behavior: "auto" });
      } else {
        showSummary();
      }
    });

    resetBtn.addEventListener("click", () => {
      if (confirm("Reset your saved progress and missed questions?")) {
        state = { mastered: [], missed: [], resume: null };
        saveState();
        renderHome();
      }
    });

    document.addEventListener("keydown", e => {
      if (quizScreen.classList.contains("hidden")) return;
      if (!answered) {
        const keyMap = { "1": 0, "2": 1, "3": 2, "4": 3, a: 0, b: 1, c: 2, d: 3 };
        const idx = keyMap[e.key.toLowerCase()];
        if (idx !== undefined && idx < currentShuffledOpts.length) {
          selectOption(idx);
        }
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        nextBtn.click();
      }
    });

    renderHome();
    showScreen("home");
  }

  if (!trackMeta) {
    showEmpty("Quiz Not Found", "This quiz link does not exist yet. Head back to npdev's Cosmos to pick a group.");
    return;
  }

  const script = document.createElement("script");
  script.src = `${trackMeta.dataFile}${verQuery}`;
  script.onload = () => initQuiz(window[trackMeta.globalVar]);
  script.onerror = () => showEmpty("Could Not Load Quiz", "Please check your internet connection and refresh this page.");
  document.body.appendChild(script);
})();
