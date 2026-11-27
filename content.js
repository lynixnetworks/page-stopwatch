(() => {
  const DEFAULT_DELAY = 5;

  // --- UI ---
  const host = document.createElement("div");
  host.style.cssText = "all:initial;position:fixed;right:12px;bottom:12px;z-index:2147483647;";
  const shadow = host.attachShadow({ mode: "closed" });

  const style = document.createElement("style");
  style.textContent = `
    .box {
      display: flex; align-items: center; gap: 8px;
      font: 600 14px/1 ui-monospace, Menlo, Consolas, monospace;
      color: #fff; background: rgba(0,0,0,.75);
      padding: 6px 10px; border-radius: 8px; user-select: none;
    }
    .time { min-width: 44px; }
    button {
      all: unset; cursor: pointer; font-size: 14px;
      padding: 2px 4px; border-radius: 4px; color: #fff;
    }
    button:hover { background: rgba(255,255,255,.2); }
  `;
  const box = document.createElement("div");
  box.className = "box";
  const time = document.createElement("span");
  time.className = "time";
  const toggleBtn = document.createElement("button");
  const stopBtn = document.createElement("button");
  stopBtn.textContent = "⏹";
  stopBtn.title = "Stop And Reset To 00:00";
  box.append(time, toggleBtn, stopBtn);
  shadow.append(style, box);

  // --- State: "loading" -> "waiting" -> "running" <-> "paused" ---
  let state = "loading";
  let delaySec = DEFAULT_DELAY;
  let waitEnd = 0;
  let accumulated = 0;
  let runStart = 0;

  const elapsed = () => accumulated + (state === "running" ? Date.now() - runStart : 0);

  const fmt = (ms) => {
    const total = Math.floor(ms / 1000);
    const m = String(Math.floor(total / 60)).padStart(2, "0");
    const s = String(total % 60).padStart(2, "0");
    return `${m}:${s}`;
  };

  const startRunning = () => {
    accumulated = 0;
    runStart = Date.now();
    state = "running";
  };

  const render = () => {
    if (state === "waiting" && Date.now() >= waitEnd) startRunning();

    if (state === "loading") {
      time.textContent = "Loading…";
      toggleBtn.textContent = "▶";
      toggleBtn.title = "Start Now";
    } else if (state === "waiting") {
      const left = Math.ceil((waitEnd - Date.now()) / 1000);
      time.textContent = `Starting In ${left}s`;
      toggleBtn.textContent = "▶";
      toggleBtn.title = "Start Now";
    } else {
      time.textContent = fmt(elapsed());
      toggleBtn.textContent = state === "running" ? "⏸" : "▶";
      toggleBtn.title = state === "running" ? "Pause" : "Resume";
    }
    box.style.opacity = state === "running" ? "1" : ".7";
  };

  toggleBtn.addEventListener("click", () => {
    if (state === "loading" || state === "waiting") {
      startRunning(); // lewati hitung mundur, mulai sekarang
    } else if (state === "running") {
      accumulated = elapsed();
      state = "paused";
    } else {
      runStart = Date.now();
      state = "running";
    }
    render();
  });

  stopBtn.addEventListener("click", () => {
    accumulated = 0;
    state = "paused";
    render();
  });

  // --- Pengaturan & daftar situs yang dikecualikan ---
  const myHost = location.hostname.toLowerCase().replace(/^www\./, "");
  let excludedHere = false;

  const checkExcluded = (list) =>
    (list || []).some((d) => myHost === d || myHost.endsWith("." + d));

  const attach = () => {
    const root = document.documentElement;
    if (!root) {
      document.addEventListener("readystatechange", attach, { once: true });
      return;
    }
    if (excludedHere) host.remove();
    else if (!host.isConnected) root.appendChild(host);
  };

  const settingsReady = new Promise((resolve) => {
    try {
      chrome.storage.sync.get({ delaySec: DEFAULT_DELAY, excludedSites: [] }, (r) => {
        const v = Number(r && r.delaySec);
        if (!isNaN(v) && v >= 0) delaySec = v;
        excludedHere = checkExcluded(r && r.excludedSites);
        resolve();
      });
    } catch (e) {
      resolve();
    }
  });

  // Perubahan daftar langsung berlaku tanpa refresh
  try {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === "sync" && changes.excludedSites) {
        excludedHere = checkExcluded(changes.excludedSites.newValue);
        attach();
      }
    });
  } catch (e) {}

  const loadReady = new Promise((resolve) => {
    if (document.readyState === "complete") resolve();
    else window.addEventListener("load", resolve, { once: true });
  });

  Promise.all([settingsReady, loadReady]).then(() => {
    if (state !== "loading") return; // user sudah menekan ▶ duluan
    waitEnd = Date.now() + delaySec * 1000;
    state = "waiting";
    render();
  });

  // Tampilkan hanya jika situs tidak ada di daftar
  settingsReady.then(attach);
  render();
  setInterval(render, 250);
})();
