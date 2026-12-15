window.LaurierGeo = (function () {
  const R = 6371000;

  function toRad(d) {
    return (d * Math.PI) / 180;
  }

  function distanceMeters(a, b) {
    const dLat = toRad(b.lat - a.lat);
    const dLng = toRad(b.lng - a.lng);
    const lat1 = toRad(a.lat);
    const lat2 = toRad(b.lat);
    const h =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  function inBounds(pos, bounds) {
    return (
      pos.lat <= bounds.north &&
      pos.lat >= bounds.south &&
      pos.lng <= bounds.east &&
      pos.lng >= bounds.west
    );
  }

  function clampToBounds(pos, bounds) {
    return {
      lat: Math.min(bounds.north, Math.max(bounds.south, pos.lat)),
      lng: Math.min(bounds.east, Math.max(bounds.west, pos.lng)),
    };
  }

  /** Deterministic daily building from UTC date */
  function dailyBuilding(buildings, date = new Date()) {
    const key = date.toISOString().slice(0, 10);
    let hash = 0;
    for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
    return buildings[hash % buildings.length];
  }

  return { distanceMeters, inBounds, clampToBounds, dailyBuilding };
})();
