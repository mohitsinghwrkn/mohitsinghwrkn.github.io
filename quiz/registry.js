/* ==========================================================================
   npdev's Cosmos — Quiz Wing Registry
   Single source of truth for tracks. Add a new entry here + file in quiz/data/.
   Bump `version` whenever updating questions, images, or CSS to refresh cache.
   ========================================================================== */
window.QUIZ_REGISTRY = {
  version: "20261225g",
  brand: "npdev's Cosmos",
  wingTitle: "Quiz Wing",
  defaultTrack: "junior",
  tracks: {
    junior: {
      id: "junior",
      title: "Junior Explorers",
      shortTitle: "Junior",
      badge: "Grades 3–5",
      description: "Earth, Sun, Moon, planets, stars, galaxies, missions, telescopes, and Visual ID.",
      dataFile: "data/junior.js",
      globalVar: "JUNIOR_DATA",
      storageKey: "space_explorers_jr_v2",
      status: "live"
    },
    senior: {
      id: "senior",
      title: "Senior Challengers",
      shortTitle: "Senior",
      badge: "Grades 6–9",
      description: "Advanced astronomy, orbital mechanics, optics, spacecraft, cosmology, and Visual ID.",
      dataFile: "data/senior.js",
      globalVar: "SENIOR_DATA",
      storageKey: "space_explorers_sr_v1",
      status: "live"
    }
  }
};
