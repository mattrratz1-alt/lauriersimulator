window.LaurierStorage = (function () {
  const KEY = "laurier-sim-v1";

  function defaults() {
    return {
      player: {
        name: "",
        faculty: "Arts",
        accent: "#e0a820",
        visits: 0,
      },
      stamps: {},
      missions: {},
      settings: {
        invertLook: false,
        showBuildingNames: true,
        showKeyTips: true,
      },
      stats: {
        hawks: 1,
        lastDailyId: "",
        dailyFound: false,
      },
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return defaults();
      return Object.assign(defaults(), JSON.parse(raw));
    } catch (_) {
      return defaults();
    }
  }

  function save(state) {
    localStorage.setItem(KEY, JSON.stringify(state));
  }

  return { load, save, defaults };
})();
