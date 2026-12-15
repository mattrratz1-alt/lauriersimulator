window.LaurierUI = (function () {
  function $(sel, root = document) {
    return root.querySelector(sel);
  }

  function $all(sel, root = document) {
    return [...root.querySelectorAll(sel)];
  }

  function showScreen(id) {
    $all(".screen").forEach((el) => el.classList.toggle("active", el.id === id));
  }

  function openModal(id) {
    const el = $(id);
    if (el) el.classList.add("open");
  }

  function closeModal(id) {
    const el = $(id);
    if (el) el.classList.remove("open");
  }

  function toast(message, ms = 3200) {
    const host = $("#toast-host");
    if (!host) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = message;
    host.prepend(el);
    setTimeout(() => el.remove(), ms);
  }

  function setNearCard(building, canStamp) {
    const card = $("#near-card");
    if (!building) {
      card.classList.remove("show");
      return;
    }
    $("#near-title").textContent = `${building.code} · ${building.name}`;
    $("#near-blurb").textContent = building.blurb;
    const stampBtn = $("#btn-stamp");
    stampBtn.disabled = !canStamp;
    stampBtn.textContent = canStamp ? "Collect passport stamp" : "Stamp collected";
    card.classList.add("show");
  }

  function renderPassport(state, campus) {
    const grid = $("#stamp-grid");
    const count = campus.passport.filter((p) => state.stamps[p.id]).length;
    $("#passport-count").textContent = `${count} / ${campus.passport.length} stamps`;
    grid.innerHTML = campus.passport
      .map((p) => {
        const b = campus.buildings.find((x) => x.id === p.buildingId);
        const done = !!state.stamps[p.id];
        return `<article class="stamp ${done ? "done" : ""}" data-building="${p.buildingId}">
          <div class="code">${done ? "STAMPED" : b ? b.code : "—"}</div>
          <div class="title">${p.title}</div>
        </article>`;
      })
      .join("");
  }

  function renderMissions(state, campus, tab) {
    const host = $("#mission-list");
    const items = campus.missions.filter((m) => m.tab === tab);
    host.innerHTML = items
      .map((m) => {
        const doneSteps = m.steps.filter((id) => {
          const stamp = campus.passport.find((p) => p.buildingId === id);
          return stamp && state.stamps[stamp.id];
        }).length;
        return `<article class="mission">
          <h3>${m.title}</h3>
          <p>${m.description}</p>
          <p style="margin-top:6px;color:var(--gold-400)">${doneSteps}/${m.steps.length} places visited</p>
        </article>`;
      })
      .join("");
  }

  function buildLandingPreview(campus) {
    const host = $("#landing-preview");
    if (!host) return;
    host.innerHTML = "";
    const paths = [
      [8, 48, 84],
      [22, 30, 55],
      [40, 20, 70],
      [62, 35, 50],
    ];
    paths.forEach(([top, left, width], i) => {
      const p = document.createElement("div");
      p.className = "path";
      p.style.top = `${top}%`;
      p.style.left = `${left}%`;
      p.style.width = `${width}%`;
      p.style.transform = i % 2 ? "rotate(8deg)" : "rotate(-4deg)";
      host.appendChild(p);
    });
    campus.buildings.slice(0, 10).forEach((b, i) => {
      const el = document.createElement("div");
      el.className = "block";
      const x = 12 + ((b.lng + 80.5332) / 0.0127) * 70;
      const y = 12 + ((43.4764 - b.lat) / 0.0069) * 70;
      el.style.left = `${Math.min(88, Math.max(6, x))}%`;
      el.style.top = `${Math.min(82, Math.max(8, y))}%`;
      el.style.width = `${18 + (i % 3) * 6}px`;
      el.style.height = `${14 + (i % 4) * 5}px`;
      el.title = b.name;
      host.appendChild(el);
    });
    for (let i = 0; i < 18; i++) {
      const t = document.createElement("div");
      t.className = "tree";
      t.style.left = `${8 + (i * 17) % 84}%`;
      t.style.top = `${10 + (i * 29) % 78}%`;
      host.appendChild(t);
    }
  }

  return {
    $,
    $all,
    showScreen,
    openModal,
    closeModal,
    toast,
    setNearCard,
    renderPassport,
    renderMissions,
    buildLandingPreview,
  };
})();
