/**
 * Google Maps + Street View layer, with Leaflet fallback when no API key.
 */
window.LaurierMaps = (function () {
  const STAMP_RADIUS_M = 55;
  let mapsReady = false;
  let usingGoogle = false;
  let streetView = null;
  let campusMap = null;
  let minimap = null;
  let leafletMain = null;
  let leafletMini = null;
  let markers = [];
  let playerMarker = null;
  let miniPlayer = null;
  let onPosition = null;
  let campus = null;
  let currentPos = null;
  let currentPov = { heading: 210, pitch: 0 };

  function hasApiKey() {
    const key = (window.LAURIER_SIM_CONFIG && window.LAURIER_SIM_CONFIG.googleMapsApiKey) || "";
    return key && key !== "YOUR_GOOGLE_MAPS_API_KEY_HERE";
  }

  function loadGoogleMaps() {
    return new Promise((resolve, reject) => {
      if (window.google && window.google.maps) {
        mapsReady = true;
        usingGoogle = true;
        resolve(true);
        return;
      }
      if (!hasApiKey()) {
        resolve(false);
        return;
      }
      const key = window.LAURIER_SIM_CONFIG.googleMapsApiKey;
      const custom = window.LAURIER_SIM_CONFIG.mapsScriptUrl;
      const src =
        custom ||
        `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&v=weekly&libraries=places`;
      const existing = document.querySelector("script[data-laurier-maps]");
      if (existing) {
        existing.addEventListener("load", () => {
          mapsReady = true;
          usingGoogle = true;
          resolve(true);
        });
        existing.addEventListener("error", () => resolve(false));
        return;
      }
      const s = document.createElement("script");
      s.src = src;
      s.async = true;
      s.defer = true;
      s.dataset.laurierMaps = "1";
      s.onload = () => {
        mapsReady = true;
        usingGoogle = true;
        resolve(true);
      };
      s.onerror = () => resolve(false);
      document.head.appendChild(s);
    });
  }

  function loadLeaflet() {
    return new Promise((resolve) => {
      if (window.L) {
        resolve(true);
        return;
      }
      const css = document.createElement("link");
      css.rel = "stylesheet";
      css.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(css);
      const s = document.createElement("script");
      s.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
      s.onload = () => resolve(true);
      s.onerror = () => resolve(false);
      document.head.appendChild(s);
    });
  }

  async function init(campusData, handlers = {}) {
    campus = campusData;
    onPosition = handlers.onPosition || null;
    currentPos = { ...campus.center };
    currentPov = { ...campus.defaultPov };

    const googleOk = await loadGoogleMaps();
    if (googleOk) {
      usingGoogle = true;
      initGoogle();
      document.getElementById("api-banner").classList.remove("show");
      document.getElementById("fallback-map").classList.remove("active");
      document.getElementById("street-view").style.display = "block";
    } else {
      usingGoogle = false;
      await loadLeaflet();
      initFallback();
      document.getElementById("api-banner").classList.add("show");
      document.getElementById("fallback-map").classList.add("active");
      document.getElementById("street-view").style.display = "none";
    }
    drawMinimapCanvas();
    return { usingGoogle, mapsReady: googleOk };
  }

  function initGoogle() {
    const svEl = document.getElementById("street-view");
    streetView = new google.maps.StreetViewPanorama(svEl, {
      position: campus.center,
      pov: campus.defaultPov,
      zoom: 1,
      addressControl: false,
      linksControl: true,
      panControl: true,
      enableCloseButton: false,
      fullscreenControl: false,
      motionTracking: false,
      showRoadLabels: true,
    });

    streetView.addListener("position_changed", () => {
      const p = streetView.getPosition();
      if (!p) return;
      currentPos = { lat: p.lat(), lng: p.lng() };
      emitPosition();
      syncMiniPlayer();
    });
    streetView.addListener("pov_changed", () => {
      const pov = streetView.getPov();
      currentPov = { heading: pov.heading, pitch: pov.pitch };
      drawMinimapCanvas();
    });

    campusMap = new google.maps.Map(document.getElementById("campus-map"), {
      center: campus.center,
      zoom: 17,
      mapTypeId: "roadmap",
      disableDefaultUI: true,
      zoomControl: true,
      clickableIcons: false,
      restriction: {
        latLngBounds: campus.bounds,
        strictBounds: false,
      },
      styles: [
        { featureType: "poi.business", stylers: [{ visibility: "off" }] },
        { featureType: "transit", stylers: [{ visibility: "off" }] },
      ],
    });

    markers = campus.buildings.map((b) => {
      const m = new google.maps.Marker({
        position: { lat: b.lat, lng: b.lng },
        map: campusMap,
        title: b.name,
        label: {
          text: b.code,
          color: "#1a0a24",
          fontWeight: "700",
          fontSize: "11px",
        },
      });
      m.addListener("click", () => goToBuilding(b.id));
      return m;
    });

    playerMarker = new google.maps.Marker({
      position: campus.center,
      map: campusMap,
      icon: {
        path: google.maps.SymbolPath.CIRCLE,
        scale: 7,
        fillColor: "#4fc3f7",
        fillOpacity: 1,
        strokeColor: "#fff",
        strokeWeight: 2,
      },
      zIndex: 999,
    });

    campusMap.addListener("click", (e) => {
      setPosition({ lat: e.latLng.lat(), lng: e.latLng.lng() }, true);
    });
  }

  function initFallback() {
    const mainEl = document.getElementById("fallback-map");
    mainEl.classList.add("active");
    leafletMain = L.map(mainEl, {
      zoomControl: true,
      attributionControl: true,
    }).setView([campus.center.lat, campus.center.lng], 17);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap",
    }).addTo(leafletMain);

    campus.buildings.forEach((b) => {
      const marker = L.marker([b.lat, b.lng]).addTo(leafletMain);
      marker.bindPopup(`<strong>${b.code}</strong> ${b.name}<br/><em>${b.blurb}</em>`);
      marker.on("click", () => goToBuilding(b.id));
    });

    playerMarker = L.circleMarker([campus.center.lat, campus.center.lng], {
      radius: 8,
      color: "#fff",
      weight: 2,
      fillColor: "#4fc3f7",
      fillOpacity: 1,
    }).addTo(leafletMain);

    leafletMain.on("click", (e) => {
      setPosition({ lat: e.latlng.lat, lng: e.latlng.lng }, false);
    });

    // Invalidate after layout — map was often sized while hidden.
    requestAnimationFrame(() => {
      leafletMain.invalidateSize();
      leafletMain.setView([campus.center.lat, campus.center.lng], 17);
      setTimeout(() => leafletMain.invalidateSize(), 100);
    });

    // Campus-map overlay: create lazily on first open so size is correct.
  }

  function ensureLeafletOverlay() {
    if (leafletMini || !window.L) return;
    const mapEl = document.getElementById("campus-map");
    leafletMini = L.map(mapEl, { zoomControl: true }).setView(
      [currentPos.lat, currentPos.lng],
      17
    );
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap",
    }).addTo(leafletMini);
    campus.buildings.forEach((b) => {
      L.marker([b.lat, b.lng])
        .addTo(leafletMini)
        .on("click", () => goToBuilding(b.id));
    });
    miniPlayer = L.circleMarker([currentPos.lat, currentPos.lng], {
      radius: 7,
      color: "#fff",
      weight: 2,
      fillColor: "#4fc3f7",
      fillOpacity: 1,
    }).addTo(leafletMini);
    leafletMini.on("click", (e) => {
      setPosition({ lat: e.latlng.lat, lng: e.latlng.lng }, false);
      closeCampusMap();
    });
  }

  function emitPosition() {
    if (onPosition) onPosition(getPosition());
    drawMinimapCanvas();
  }

  function syncMiniPlayer() {
    if (usingGoogle && playerMarker) {
      playerMarker.setPosition(currentPos);
      if (campusMap) campusMap.panTo(currentPos);
    } else if (playerMarker && playerMarker.setLatLng) {
      playerMarker.setLatLng([currentPos.lat, currentPos.lng]);
      if (leafletMain) leafletMain.panTo([currentPos.lat, currentPos.lng]);
      if (miniPlayer) miniPlayer.setLatLng([currentPos.lat, currentPos.lng]);
      if (leafletMini) leafletMini.panTo([currentPos.lat, currentPos.lng]);
    }
  }

  function getPosition() {
    return { ...currentPos };
  }

  function getPov() {
    return { ...currentPov };
  }

  function setPosition(pos, preferStreetView) {
    const clamped = window.LaurierGeo.clampToBounds(pos, campus.bounds);
    currentPos = clamped;
    if (usingGoogle && streetView && preferStreetView !== false) {
      streetView.setPosition(clamped);
      // Street View may snap to nearest panorama
    } else {
      syncMiniPlayer();
      emitPosition();
    }
  }

  function goToBuilding(id) {
    const b = campus.buildings.find((x) => x.id === id);
    if (!b) return;
    setPosition({ lat: b.lat, lng: b.lng }, true);
    if (usingGoogle && streetView) {
      streetView.setPov({ heading: campus.defaultPov.heading, pitch: 0 });
    }
    closeCampusMap();
    window.LaurierUI.toast(`Navigating to ${b.name}`);
  }

  function nearestBuilding(pos = currentPos) {
    let best = null;
    let bestD = Infinity;
    for (const b of campus.buildings) {
      const d = window.LaurierGeo.distanceMeters(pos, b);
      if (d < bestD) {
        bestD = d;
        best = b;
      }
    }
    return { building: best, distance: bestD };
  }

  function canStamp(stamp, pos = currentPos) {
    const b = campus.buildings.find((x) => x.id === stamp.buildingId);
    if (!b) return false;
    return window.LaurierGeo.distanceMeters(pos, b) <= STAMP_RADIUS_M;
  }

  function openCampusMap() {
    const el = document.getElementById("campus-map");
    const bar = document.getElementById("map-toolbar");
    el.classList.add("open");
    bar.classList.add("open");
    if (!usingGoogle) ensureLeafletOverlay();
    setTimeout(() => {
      if (usingGoogle && campusMap) {
        google.maps.event.trigger(campusMap, "resize");
        campusMap.setCenter(currentPos);
      } else if (leafletMini) {
        leafletMini.invalidateSize();
        leafletMini.setView([currentPos.lat, currentPos.lng], 17);
        if (miniPlayer) miniPlayer.setLatLng([currentPos.lat, currentPos.lng]);
      }
    }, 80);
  }

  function closeCampusMap() {
    document.getElementById("campus-map").classList.remove("open");
    document.getElementById("map-toolbar").classList.remove("open");
  }

  function openExternalStreetView(pos = currentPos) {
    const url = `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${pos.lat.toFixed(
      6
    )},${pos.lng.toFixed(6)}&heading=${Math.round(currentPov.heading)}&pitch=0`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  function nudge(forwardBack, leftRight) {
    // Approximate step on map when Street View links aren't enough / fallback mode
    const heading = ((currentPov.heading || 0) * Math.PI) / 180;
    const step = 0.00012; // ~13m
    const dx = Math.sin(heading) * forwardBack + Math.cos(heading) * leftRight;
    const dy = Math.cos(heading) * forwardBack - Math.sin(heading) * leftRight;
    setPosition(
      {
        lat: currentPos.lat + dy * step,
        lng: currentPos.lng + dx * step,
      },
      usingGoogle
    );
    if (!usingGoogle) {
      currentPov.heading = (currentPov.heading + leftRight * -8) % 360;
      drawMinimapCanvas();
    }
  }

  function turn(delta) {
    currentPov.heading = (currentPov.heading + delta + 360) % 360;
    if (usingGoogle && streetView) {
      streetView.setPov({ heading: currentPov.heading, pitch: currentPov.pitch || 0 });
    }
    drawMinimapCanvas();
  }

  function drawMinimapCanvas() {
    const canvas = document.getElementById("minimap-canvas");
    if (!canvas || !campus) return;
    const ctx = canvas.getContext("2d");
    const w = (canvas.width = canvas.clientWidth * devicePixelRatio);
    const h = (canvas.height = canvas.clientHeight * devicePixelRatio);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#24102f";
    ctx.fillRect(0, 0, w, h);

    const b = campus.bounds;
    const project = (lat, lng) => {
      const x = ((lng - b.west) / (b.east - b.west)) * w;
      const y = ((b.north - lat) / (b.north - b.south)) * h;
      return [x, y];
    };

    ctx.fillStyle = "rgba(108,45,130,0.9)";
    campus.buildings.forEach((bl) => {
      const [x, y] = project(bl.lat, bl.lng);
      ctx.fillRect(x - 4, y - 4, 8, 8);
    });

    if (currentPos) {
      const [px, py] = project(currentPos.lat, currentPos.lng);
      ctx.fillStyle = "#4fc3f7";
      ctx.beginPath();
      ctx.arc(px, py, 6 * devicePixelRatio, 0, Math.PI * 2);
      ctx.fill();
      const ang = ((currentPov.heading || 0) * Math.PI) / 180;
      ctx.strokeStyle = "#f0c14a";
      ctx.lineWidth = 2 * devicePixelRatio;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + Math.sin(ang) * 16 * devicePixelRatio, py - Math.cos(ang) * 16 * devicePixelRatio);
      ctx.stroke();
    }
  }

  function searchBuildings(query) {
    const q = query.trim().toLowerCase();
    if (!q) return campus.buildings;
    return campus.buildings.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.code.toLowerCase().includes(q) ||
        (b.tags || []).some((t) => t.includes(q))
    );
  }

  return {
    hasApiKey,
    init,
    getPosition,
    getPov,
    setPosition,
    goToBuilding,
    nearestBuilding,
    canStamp,
    openCampusMap,
    closeCampusMap,
    openExternalStreetView,
    nudge,
    turn,
    searchBuildings,
    STAMP_RADIUS_M,
    isGoogle: () => usingGoogle,
  };
})();
