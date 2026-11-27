const $ = (id) => document.getElementById(id);
const normalize = (h) => h.toLowerCase().replace(/^www\./, "");

let currentHost = null;
let excluded = [];

const flash = (msg) => {
  $("status").textContent = msg;
  setTimeout(() => ($("status").textContent = ""), 1500);
};

const isExcluded = (host) =>
  excluded.some((d) => host === d || host.endsWith("." + d));

const saveList = (cb) => chrome.storage.sync.set({ excludedSites: excluded }, cb);

function renderList() {
  const ul = $("list");
  ul.innerHTML = "";
  if (!excluded.length) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = "No Websites Excluded Yet.";
    ul.appendChild(li);
    return;
  }
  excluded.forEach((d) => {
    const li = document.createElement("li");
    const span = document.createElement("span");
    span.textContent = d;
    const del = document.createElement("button");
    del.textContent = "✕";
    del.title = "Remove From List";
    del.addEventListener("click", () => {
      excluded = excluded.filter((x) => x !== d);
      saveList(() => { renderList(); renderSite(); });
    });
    li.append(span, del);
    ul.appendChild(li);
  });
}

function renderSite() {
  const btn = $("toggleSite");
  if (!currentHost) {
    $("siteName").textContent = "(This Page Is Not Supported)";
    btn.disabled = true;
    btn.textContent = "Not Available";
    return;
  }
  $("siteName").textContent = currentHost;
  btn.disabled = false;
  btn.textContent = isExcluded(currentHost)
    ? "Show Stopwatch On This Website"
    : "Hide Stopwatch On This Website";
}

$("toggleSite").addEventListener("click", () => {
  if (!currentHost) return;
  if (isExcluded(currentHost)) {
    // hapus entri yang cocok (domain itu sendiri atau induknya)
    excluded = excluded.filter(
      (d) => !(currentHost === d || currentHost.endsWith("." + d))
    );
  } else {
    excluded.push(currentHost);
    excluded.sort();
  }
  saveList(() => { renderList(); renderSite(); });
});

$("save").addEventListener("click", () => {
  let v = parseInt($("delay").value, 10);
  if (isNaN(v) || v < 0) v = 0;
  if (v > 3600) v = 3600;
  $("delay").value = v;
  chrome.storage.sync.set({ delaySec: v }, () => flash("Saved ✓"));
});

chrome.storage.sync.get({ delaySec: 5, excludedSites: [] }, (r) => {
  $("delay").value = r.delaySec;
  excluded = r.excludedSites || [];
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    try {
      const u = new URL(tabs[0].url);
      if (u.protocol === "http:" || u.protocol === "https:") {
        currentHost = normalize(u.hostname);
      }
    } catch (e) {}
    renderList();
    renderSite();
  });
});
