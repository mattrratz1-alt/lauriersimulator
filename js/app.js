(function () {
  const UI = window.LaurierUI;
  const Geo = window.LaurierGeo;
  const Maps = window.LaurierMaps;
  const campus = window.LAURIER_CAMPUS;
  let state = window.LaurierStorage.load();
  let missionTab = "Story";
  let playing = false;

  function daily() {
    return Geo.dailyBuilding(campus.buildings);
  }

  function refreshLanding() {
    UI.buildLandingPreview(campus);
    const d = daily();
    UI.$("#daily-text").textContent = `Find the Golden Hawk feather near ${d.name}. Same spot for everyone today.`;
    const fact = campus.facts[Math.floor(Math.random() * campus.facts.length)];
    UI.$("#fact-text").textContent = fact;
    const visits = Math.max(state.stats.hawks || 1, state.player.visits || 1);
    UI.$("#player-count").textContent = `${visits.toLocaleString()} Golden Hawks in the sim so far`;
  }

  function save() {
    window.LaurierStorage.save(state);
  }

  function openStudentCard(forPlay) {
    UI.$("#card-name").value = state.player.name || "";
    UI.$("#card-faculty").innerHTML = campus.faculties
      .map(
        (f) =>
          `<option value="${f}" ${f === state.player.faculty ? "selected" : ""}>${f}</option>`
      )
      .join("");
    UI.$all(".swatch").forEach((el) => {
      el.classList.toggle("active", el.dataset.color === state.player.accent);
    });
    UI.$("#student-card-modal").dataset.forPlay = forPlay ? "1" : "0";
    UI.openModal("#student-card-modal");
  }

  function saveStudentCard() {
    const name = UI.$("#card-name").value.trim() || "Golden Hawk";
    state.player.name = name;
    state.player.faculty = UI.$("#card-faculty").value;
    state.player.visits = (state.player.visits || 0) + 1;
    state.stats.hawks = Math.max(state.stats.hawks || 1, state.player.visits);
    save();
    UI.closeModal("#student-card-modal");
    if (UI.$("#student-card-modal").dataset.forPlay === "1") startPlay();
    else UI.toast("Student card saved");
  }

  async function startPlay(opts = {}) {
    UI.showScreen("play");
    playing = true;
    UI.$("#hud-name").textContent = state.player.name || "Golden Hawk";
    UI.$("#hud-place").textContent = "Wilfrid Laurier University · Waterloo";
    UI.renderPassport(state, campus);
    UI.renderMissions(state, campus, missionTab);
    UI.$("#keys").classList.toggle("hidden", !state.settings.showKeyTips);

    const result = await Maps.init(campus, { onPosition: handlePosition });
    if (opts.buildingId) {
      Maps.goToBuilding(opts.buildingId);
    } else if (opts.daily) {
      Maps.goToBuilding(daily().id);
      UI.toast(`Daily challenge: hunt near ${daily().name}`);
    } else {
      Maps.goToBuilding("fncc");
    }

    if (!result.usingGoogle) {
      UI.toast("Preview mode: add a Google Maps API key for Street View");
    } else {
      UI.toast("Welcome to Waterloo campus — walk with WASD or Street View arrows");
    }
    handlePosition(Maps.getPosition());
  }

  function handlePosition(pos) {
    const { building, distance } = Maps.nearestBuilding(pos);
    if (building && distance <= Maps.STAMP_RADIUS_M) {
      UI.$("#hud-place").textContent = `${building.code} · ${building.name}`;
      const stamp = campus.passport.find((p) => p.buildingId === building.id);
      const already = stamp && state.stamps[stamp.id];
      UI.setNearCard(building, !!(stamp && !already));
      if (stamp && !already && distance <= 35) {
        // soft auto-hint only
      }
    } else {
      UI.$("#hud-place").textContent = "Wilfrid Laurier University · Waterloo";
      UI.setNearCard(null);
    }
    checkDaily(pos);
  }

  function checkDaily(pos) {
    const d = daily();
    const dayKey = new Date().toISOString().slice(0, 10);
    if (state.stats.lastDailyId === dayKey && state.stats.dailyFound) return;
    if (Geo.distanceMeters(pos, d) <= Maps.STAMP_RADIUS_M) {
      state.stats.lastDailyId = dayKey;
      state.stats.dailyFound = true;
      save();
      UI.toast(`Daily challenge complete near ${d.name}!`);
    }
  }

  function collectStamp() {
    const pos = Maps.getPosition();
    const { building, distance } = Maps.nearestBuilding(pos);
    if (!building || distance > Maps.STAMP_RADIUS_M) {
      UI.toast("Get closer to a landmark to stamp your passport");
      return;
    }
    const stamp = campus.passport.find((p) => p.buildingId === building.id);
    if (!stamp) {
      UI.toast("No passport stamp for this spot");
      return;
    }
    if (state.stamps[stamp.id]) {
      UI.toast("Already stamped");
      return;
    }
    state.stamps[stamp.id] = Date.now();
    save();
    UI.renderPassport(state, campus);
    UI.renderMissions(state, campus, missionTab);
    UI.setNearCard(building, false);
    UI.toast(`Passport stamped: ${stamp.title}`);
  }

  function togglePanel(id) {
    const panel = UI.$(id);
    const open = panel.classList.contains("open");
    UI.$all(".side-panel").forEach((p) => p.classList.remove("open"));
    if (!open) {
      panel.classList.add("open");
      if (id === "#passport-panel") UI.renderPassport(state, campus);
      if (id === "#missions-panel") UI.renderMissions(state, campus, missionTab);
    }
  }

  function bind() {
    UI.$("#btn-enter").addEventListener("click", () => openStudentCard(true));
    UI.$("#btn-daily-play").addEventListener("click", () => {
      if (!state.player.name) openStudentCard(true);
      else startPlay({ daily: true });
    });
    UI.$("#btn-settings").addEventListener("click", () => {
      UI.$("#set-keys").checked = !!state.settings.showKeyTips;
      UI.$("#set-names").checked = !!state.settings.showBuildingNames;
      UI.openModal("#settings-modal");
    });
    UI.$("#btn-about").addEventListener("click", () => UI.openModal("#about-modal"));
    UI.$("#btn-save-card").addEventListener("click", saveStudentCard);
    UI.$("#btn-cancel-card").addEventListener("click", () => UI.closeModal("#student-card-modal"));
    UI.$("#btn-close-settings").addEventListener("click", () => {
      state.settings.showKeyTips = UI.$("#set-keys").checked;
      state.settings.showBuildingNames = UI.$("#set-names").checked;
      save();
      UI.closeModal("#settings-modal");
      UI.$("#keys").classList.toggle("hidden", !state.settings.showKeyTips);
    });
    UI.$("#btn-close-about").addEventListener("click", () => UI.closeModal("#about-modal"));

    UI.$all(".swatch").forEach((el) => {
      el.addEventListener("click", () => {
        state.player.accent = el.dataset.color;
        UI.$all(".swatch").forEach((s) => s.classList.toggle("active", s === el));
      });
    });

    UI.$("#btn-map").addEventListener("click", () => Maps.openCampusMap());
    UI.$("#btn-close-map").addEventListener("click", () => Maps.closeCampusMap());
    UI.$("#btn-sv-here").addEventListener("click", () => Maps.openExternalStreetView());
    UI.$("#btn-passport").addEventListener("click", () => togglePanel("#passport-panel"));
    UI.$("#btn-missions").addEventListener("click", () => togglePanel("#missions-panel"));
    UI.$("#btn-close-passport").addEventListener("click", () =>
      UI.$("#passport-panel").classList.remove("open")
    );
    UI.$("#btn-close-missions").addEventListener("click", () =>
      UI.$("#missions-panel").classList.remove("open")
    );
    UI.$("#btn-stamp").addEventListener("click", collectStamp);
    UI.$("#btn-menu").addEventListener("click", () => UI.$("#pause-menu").classList.add("open"));
    UI.$("#btn-resume").addEventListener("click", () => UI.$("#pause-menu").classList.remove("open"));
    UI.$("#btn-open-card").addEventListener("click", () => {
      UI.$("#pause-menu").classList.remove("open");
      openStudentCard(false);
    });
    UI.$("#btn-exit-menu").addEventListener("click", () => {
      UI.$("#pause-menu").classList.remove("open");
      playing = false;
      Maps.closeCampusMap();
      UI.$all(".side-panel").forEach((p) => p.classList.remove("open"));
      UI.showScreen("landing");
      refreshLanding();
    });

    UI.$all("[data-mission-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        missionTab = btn.dataset.missionTab;
        UI.$all("[data-mission-tab]").forEach((b) =>
          b.classList.toggle("active", b === btn)
        );
        UI.renderMissions(state, campus, missionTab);
      });
    });

    UI.$("#map-search").addEventListener("input", (e) => {
      const hits = Maps.searchBuildings(e.target.value);
      const box = UI.$("#search-results");
      if (!e.target.value.trim()) {
        box.classList.add("hidden");
        box.innerHTML = "";
        return;
      }
      box.classList.remove("hidden");
      box.innerHTML = hits
        .slice(0, 8)
        .map(
          (b) =>
            `<button class="menu-btn ghost" data-go="${b.id}"><span>${b.code} · ${b.name}</span></button>`
        )
        .join("");
      box.querySelectorAll("[data-go]").forEach((btn) => {
        btn.addEventListener("click", () => {
          Maps.goToBuilding(btn.dataset.go);
          box.classList.add("hidden");
          UI.$("#map-search").value = "";
        });
      });
    });

    UI.$("#passport-panel").addEventListener("click", (e) => {
      const art = e.target.closest(".stamp");
      if (!art) return;
      Maps.goToBuilding(art.dataset.building);
      UI.$("#passport-panel").classList.remove("open");
    });

    window.addEventListener("keydown", (e) => {
      if (!playing) return;
      if (e.target.matches("input, textarea, select")) return;
      const k = e.key.toLowerCase();
      if (k === "m") {
        e.preventDefault();
        const open = UI.$("#campus-map").classList.contains("open");
        if (open) Maps.closeCampusMap();
        else Maps.openCampusMap();
      } else if (k === "j") {
        togglePanel("#passport-panel");
      } else if (k === "q") {
        togglePanel("#missions-panel");
      } else if (k === "e") {
        collectStamp();
      } else if (k === "h") {
        state.settings.showKeyTips = !state.settings.showKeyTips;
        save();
        UI.$("#keys").classList.toggle("hidden", !state.settings.showKeyTips);
      } else if (k === "escape") {
        UI.$("#pause-menu").classList.toggle("open");
        Maps.closeCampusMap();
      } else if (k === "w" || k === "arrowup") {
        e.preventDefault();
        Maps.nudge(1, 0);
      } else if (k === "s" || k === "arrowdown") {
        e.preventDefault();
        Maps.nudge(-1, 0);
      } else if (k === "a" || k === "arrowleft") {
        e.preventDefault();
        if (e.shiftKey) Maps.turn(-15);
        else Maps.nudge(0, -1);
      } else if (k === "d" || k === "arrowright") {
        e.preventDefault();
        if (e.shiftKey) Maps.turn(15);
        else Maps.nudge(0, 1);
      }
    });

    window.addEventListener("resize", () => {
      // minimap redraw
      if (playing) handlePosition(Maps.getPosition());
    });
  }

  function boot() {
    refreshLanding();
    bind();
    // Rotate facts occasionally on landing
    setInterval(() => {
      if (UI.$("#landing").classList.contains("active")) {
        UI.$("#fact-text").textContent =
          campus.facts[Math.floor(Math.random() * campus.facts.length)];
      }
    }, 12000);
  }

  document.addEventListener("DOMContentLoaded", boot);
})();
