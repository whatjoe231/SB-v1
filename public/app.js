const engineConfig = {
  uv: {
    label: "UV",
    baremuxScript: "/baremux/index.js",
    bundleScript: "/uv/uv.bundle.js",
    configScript: "/uv/uv.config.js",
    workerScript: "/uv/sw.js",
  },
  scramjet: {
    label: "Scramjet",
    bootstrapScript: "/bootstrap-init.js",
  },
};
const engineStartupTimeout = 30_000;
const searchProviders = {
  duckduckgo: {
    name: "DuckDuckGo",
    searchUrl: "https://duckduckgo.com/?q=",
    icon: "/icons/duckduckgo.svg",
  },
  google: {
    name: "Google",
    searchUrl: "https://www.google.com/search?q=",
    icon: "/icons/google.svg",
  },
  bing: {
    name: "Bing",
    searchUrl: "https://www.bing.com/search?q=",
    icon: "/icons/bing.ico",
  },
  brave: {
    name: "Brave Search",
    searchUrl: "https://search.brave.com/search?q=",
    icon: "/icons/brave.svg",
  },
  ecosia: {
    name: "Ecosia",
    searchUrl: "https://www.ecosia.org/search?q=",
    icon: "/icons/ecosia.svg",
  },
  startpage: {
    name: "Startpage",
    searchUrl: "https://www.startpage.com/sp/search?query=",
    icon: "/icons/startpage.svg",
  },
  qwant: {
    name: "Qwant",
    searchUrl: "https://www.qwant.com/?q=",
    icon: "/icons/qwant.svg",
  },
  mojeek: {
    name: "Mojeek",
    searchUrl: "https://www.mojeek.com/search?q=",
    icon: "/icons/mojeek.svg",
  },
};
const defaultSearchProvider = "duckduckgo";

const form = document.querySelector("#browse-form");
const addressInput = document.querySelector("#address");
const homeSearchEnginePicker = document.querySelector("#home-search-engine-picker");
const homeSearchEngineCurrent = document.querySelector("#home-search-engine-current");
const homeSearchEngineIcon = document.querySelector("#home-search-engine-icon");
const homeContent = document.querySelector("#home-content");
const settingsPage = document.querySelector("#settings-page");
const browser = document.querySelector("#browser");
const message = document.querySelector("#message");
const loadingIndicator = document.querySelector("#browser-loading");
const browserAddressForm = document.querySelector("#browser-address-form");
const browserAddress = document.querySelector("#browser-address");
const miniPlayerButton = document.querySelector("#mini-player");
const toolbarOverflow = document.querySelector("#toolbar-overflow");
const pageInspectorButton = document.querySelector("#page-inspector-open");
const pageInspectorDialog = document.querySelector("#page-inspector-dialog");
const inspectorPageTitle = document.querySelector("#inspector-page-title");
const inspectorEngine = document.querySelector("#inspector-engine");
const inspectorUrl = document.querySelector("#inspector-url");
const inspectorDocumentState = document.querySelector("#inspector-document-state");
const inspectorElements = document.querySelector("#inspector-elements");
const inspectorMessage = document.querySelector("#inspector-message");
const browserNotice = document.querySelector("#browser-notice");
const tabsElement = document.querySelector("#browser-tabs");
const browserChrome = document.querySelector(".browser-chrome");
const toggleTabsButton = document.querySelector("#toggle-tabs");
const homeNav = document.querySelector("#home-nav");
const settingsNav = document.querySelector("#settings-nav");
const backButton = document.querySelector("#history-back");
const forwardButton = document.querySelector("#history-forward");
const reloadButton = document.querySelector("#page-reload");
const historyOpenButton = document.querySelector("#history-open");
const historyDialog = document.querySelector("#history-dialog");
const historySearch = document.querySelector("#history-search");
const historyList = document.querySelector("#history-list");
const historyEmpty = document.querySelector("#history-empty");
const historyClearButton = document.querySelector("#history-clear");
const bookmarksOpenButton = document.querySelector("#bookmarks-open");
const bookmarksDialog = document.querySelector("#bookmarks-dialog");
const bookmarksSearch = document.querySelector("#bookmarks-search");
const bookmarksList = document.querySelector("#bookmarks-list");
const bookmarksEmpty = document.querySelector("#bookmarks-empty");
const bookmarkToggleButton = document.querySelector("#bookmark-toggle");
const shortcuts = document.querySelector(".shortcuts");
const backgroundSelect = document.querySelector("#setting-background");
const reduceMotionToggle = document.querySelector("#setting-reduce-motion");
const shortcutsToggle = document.querySelector("#setting-shortcuts");
const searchEngineSelect = document.querySelector("#setting-search-engine");
const proxyEngineSelect = document.querySelector("#setting-proxy-engine");
const shortcutsNewTabToggle = document.querySelector("#setting-shortcuts-new-tab");
const saveHistoryToggle = document.querySelector("#setting-save-history");
const historyLimitSelect = document.querySelector("#setting-history-limit");
const shortcutGrid = document.querySelector(".shortcut-grid");
const shortcutForm = document.querySelector("#shortcut-form");
const shortcutDialog = document.querySelector("#shortcut-dialog");
const hiddenShortcutSection = document.querySelector("#hidden-shortcuts");
const hiddenShortcutSummary = document.querySelector("#hidden-shortcuts-summary");
const hiddenShortcutList = document.querySelector("#hidden-shortcut-list");
const shortcutNameInput = document.querySelector("#shortcut-name");
const shortcutUrlInput = document.querySelector("#shortcut-url");
const shortcutError = document.querySelector("#shortcut-error");
const shortcutDialogTitle = document.querySelector("#shortcut-dialog-title");
const shortcutImportFile = document.querySelector("#shortcut-import-file");
const shortcutDataMessage = document.querySelector("#shortcut-data-message");
const clearDataMessage = document.querySelector("#clear-data-message");
const scriptLoads = new Map();
const runtimeInstances = new Map();
const runtimeInitializations = new Map();
const defaultShortcuts = [
  { id: "google", name: "Google", url: "https://www.google.com" },
  { id: "youtube", name: "YouTube", url: "https://www.youtube.com" },
  { id: "wikipedia", name: "Wikipedia", url: "https://www.wikipedia.org" },
  { id: "reddit", name: "Reddit", url: "https://www.reddit.com" },
  { id: "github", name: "GitHub", url: "https://github.com" },
  { id: "discord", name: "Discord", url: "https://discord.com" },
];
const shortcutBrandIcons = {
  "github.com": "/icons/github.svg",
  "wikipedia.org": "/icons/wikipedia.svg",
};
let editingShortcutId = null;
let shortcutSortable = null;
const browsingHistoryKey = "orbit-browsing-history";
const browsingHistoryLimitOptions = [50, 100, 250, 500];
const storedHistoryLimit = Number(localStorage.getItem("orbit-history-limit"));
let browsingHistoryLimit = browsingHistoryLimitOptions.includes(storedHistoryLimit)
  ? storedHistoryLimit
  : 100;
const bookmarksKey = "orbit-bookmarks";

const closingTabIds = new Set();
let nextTabId = 2;
let activeTabId = 1;
let viewMode = "home";
const tabs = [createTabState(1, document.querySelector("#proxy-frame"))];
let browsingHistory = loadBrowsingHistory();
let bookmarks = loadBookmarks();

function setMessage(text) {
  message.textContent = text;
  message.hidden = !text;
}

function setBrowserNotice(text) {
  browserNotice.textContent = text;
  browserNotice.hidden = !text;
}

function setLoading(isLoading) {
  loadingIndicator.hidden = !isLoading;
}

function createTabState(id, frame = document.createElement("iframe")) {
  if (!frame.isConnected) browser.append(frame);
  frame.title = "Proxied website";
  frame.referrerPolicy = "no-referrer";
  frame.allow = "fullscreen; clipboard-read; clipboard-write; picture-in-picture";
  const tab = {
    id,
    title: "New Tab",
    favicon: null,
    url: null,
    history: [],
    historyIndex: -1,
    frame,
    activeEngine: null,
    frameHasLoaded: false,
    isLoading: false,
    navigationInProgress: false,
    engineInstances: new Map(),
    engineInitializations: new Map(),
  };
  frame.addEventListener("load", () => {
    tab.frameHasLoaded = true;
    tab.isLoading = false;
    if (tab.url) {
      const url = readCurrentFrameUrl(tab);
      if (url) recordFrameNavigation(tab, url);
    }
    updateTabMetadata(tab);
    renderTabs();
    if (activeTabId === tab.id) syncTabView();
  });
  return tab;
}

function updateTabMetadata(tab) {
  if (!tab.url) return;
  let pageDocument;
  try {
    pageDocument = tab.frame.contentDocument;
  } catch (error) {
    if (!(error instanceof DOMException && error.name === "SecurityError")) {
      console.warn("Could not read the page title and favicon:", error);
    }
    return;
  }
  if (!pageDocument) return;

  const pageTitle = pageDocument.title.trim();
  if (pageTitle) tab.title = pageTitle;
  const iconLink = pageDocument.querySelector('link[rel~="icon"]');
  const iconHref = iconLink?.getAttribute("href")
    ? iconLink.href
    : new URL("/favicon.ico", tab.url).href;
  try {
    const iconUrl = new URL(iconHref, tab.url);
    if (!["http:", "https:"].includes(iconUrl.protocol)) {
      tab.favicon = null;
    } else if (iconUrl.origin === location.origin) {
      tab.favicon = iconUrl.href;
    } else if (tab.activeEngine === "uv" && window.__uv$config?.prefix && window.__uv$config.encodeUrl) {
      const uv = window.__uv$config;
      tab.favicon = `${location.origin}${uv.prefix}${uv.encodeUrl(iconUrl.href)}`;
    } else {
      tab.favicon = null;
    }
  } catch (error) {
    console.warn("Could not read the page favicon:", error);
    tab.favicon = null;
  }

  const historyEntry = browsingHistory.find((entry) => entry.url === tab.url);
  if (historyEntry && historyEntry.title !== tab.title) {
    historyEntry.title = tab.title;
    localStorage.setItem(browsingHistoryKey, JSON.stringify(browsingHistory));
  }
  const bookmark = bookmarks.find((entry) => entry.url === tab.url);
  if (bookmark && bookmark.title !== tab.title) {
    bookmark.title = tab.title;
    localStorage.setItem(bookmarksKey, JSON.stringify(bookmarks));
  }
  if (historyDialog.open) renderHistory();
  if (bookmarksDialog.open) renderBookmarks();
}

function withTimeout(promise, timeoutMs, errorMessage) {
  let timeoutId;
  const timeout = new Promise((_, reject) => {
    timeoutId = window.setTimeout(() => reject(new Error(errorMessage)), timeoutMs);
  });
  return Promise.race([promise, timeout]).finally(() => window.clearTimeout(timeoutId));
}

function loadScript(path) {
  if (scriptLoads.has(path)) return scriptLoads.get(path);

  const promise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    const timeout = window.setTimeout(() => {
      scriptLoads.delete(path);
      script.remove();
      reject(new Error(`Timed out loading ${path}`));
    }, engineStartupTimeout);
    script.src = path;
    script.onload = () => {
      window.clearTimeout(timeout);
      resolve();
    };
    script.onerror = () => {
      window.clearTimeout(timeout);
      scriptLoads.delete(path);
      reject(new Error(`Could not load ${path}`));
    };
    document.head.append(script);
  });
  scriptLoads.set(path, promise);
  return promise;
}

async function initializeUv() {
  const config = engineConfig.uv;
  await loadScript(config.baremuxScript);
  await loadScript(config.bundleScript);
  await loadScript(config.configScript);

  const uv = window.__uv$config;
  if (!uv || typeof uv.encodeUrl !== "function" || !uv.prefix) {
    throw new Error("UV config is missing or incomplete");
  }
  if (!window.BareMux?.BareMuxConnection) {
    throw new Error("UV transport manager is unavailable");
  }
  if (!("serviceWorker" in navigator)) {
    throw new Error("This browser does not support service workers");
  }

  const connection = new window.BareMux.BareMuxConnection("/baremux/worker.js");
  const wispUrl = `${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/uv-wisp/`;
  if ((await connection.getTransport()) !== "/epoxy/index.mjs") {
    await connection.setTransport("/epoxy/index.mjs", [{ wisp: wispUrl }]);
  }

  const registration = await navigator.serviceWorker.register(config.workerScript, {
    scope: uv.prefix,
  });
  if (!registration.active) {
    const worker = registration.installing ?? registration.waiting;
    if (!worker) throw new Error("UV service worker did not start installing");
    await withTimeout(
      new Promise((resolve, reject) => {
        const checkState = () => {
          if (worker.state === "activated") resolve();
          if (worker.state === "redundant") reject(new Error("UV service worker failed to activate"));
        };
        worker.addEventListener("statechange", checkState);
        checkState();
      }),
      8_000,
      "UV service worker activation timed out",
    );
  }

  return uv;
}

async function initializeScramjet() {
  await loadScript(engineConfig.scramjet.bootstrapScript);
  if (typeof window.initBootstrap !== "function") {
    throw new Error("Scramjet bootstrap did not expose initBootstrap()");
  }
  const controller = await window.initBootstrap();
  if (
    typeof controller?.wait !== "function" ||
    typeof controller.createFrame !== "function"
  ) {
    throw new Error("Scramjet controller is unavailable");
  }
  await controller.wait();

  return controller;
}

const initializers = {
  uv: initializeUv,
  scramjet: initializeScramjet,
};

function getRuntime(name) {
  if (runtimeInstances.has(name)) return Promise.resolve(runtimeInstances.get(name));
  if (runtimeInitializations.has(name)) return runtimeInitializations.get(name);

  const initialization = withTimeout(
    initializers[name](),
    engineStartupTimeout,
    `${engineConfig[name].label} startup timed out`,
  )
    .then((runtime) => {
      runtimeInstances.set(name, runtime);
      return runtime;
    })
    .catch((error) => {
      console.warn(`${engineConfig[name].label} could not start:`, error);
      throw error;
    })
    .finally(() => runtimeInitializations.delete(name));
  runtimeInitializations.set(name, initialization);
  return initialization;
}

function getEngine(name, tab) {
  if (tab.engineInstances.has(name)) return Promise.resolve(tab.engineInstances.get(name));
  if (tab.engineInitializations.has(name)) return tab.engineInitializations.get(name);

  const initialization = getRuntime(name)
    .then((runtime) => {
      if (name === "uv") {
        return {
          navigate(url) {
            tab.frame.src = `${runtime.prefix}${runtime.encodeUrl(url)}`;
          },
        };
      }

      const scramjetFrame = runtime.createFrame(tab.frame);
      if (typeof scramjetFrame?.go !== "function") {
        throw new Error("Scramjet frame could not be created");
      }
      return {
        navigate(url) {
          return scramjetFrame.go(url);
        },
      };
    })
    .then((engine) => {
      tab.engineInstances.set(name, engine);
      return engine;
    })
    .finally(() => tab.engineInitializations.delete(name));
  tab.engineInitializations.set(name, initialization);
  return initialization;
}

function engineOrder() {
  const preference = localStorage.getItem("orbit-proxy-preference");
  if (preference === "auto") return ["scramjet", "uv"];
  return [preference === "uv" ? "uv" : "scramjet"];
}

function normalizeTarget(value) {
  const input = value.trim();
  if (!input) throw new Error("Enter a website or search term.");

  const hasHost = /^(localhost|[\w-]+(\.[\w-]+)+)(:\d+)?([/?#]|$)/i.test(input);
  const target = /^[a-z][a-z\d+.-]*:\/\//i.test(input)
    ? input
    : hasHost
      ? `https://${input}`
      : getSearchUrl(input);

  const parsed = new URL(target);
  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new Error("Only HTTP and HTTPS addresses are supported.");
  }
  return parsed.href;
}

function getSearchUrl(query) {
  const encoded = encodeURIComponent(query);
  const searchEngine = localStorage.getItem("orbit-search-engine");
  const provider = searchProviders[searchEngine] ?? searchProviders[defaultSearchProvider];
  return `${provider.searchUrl}${encoded}`;
}

function updateSearchPlaceholders() {
  const provider = searchProviders[searchEngineSelect.value] ?? searchProviders[defaultSearchProvider];
  const placeholder = `Search ${provider.name} or enter a website address`;
  addressInput.placeholder = placeholder;
  browserAddress.placeholder = placeholder;
  homeSearchEngineIcon.src = provider.icon;
  homeSearchEngineCurrent.setAttribute("aria-label", `Search engine: ${provider.name}`);
  homeSearchEngineCurrent.title = `Search engine: ${provider.name}`;
  homeSearchEnginePicker.querySelectorAll(".home-search-engine-option").forEach((option) => {
    const isSelected = option.dataset.searchEngine === searchEngineSelect.value;
    option.setAttribute("aria-selected", String(isSelected));
    option.classList.toggle("is-selected", isSelected);
  });
}

function setSearchProvider(providerId) {
  if (!Object.hasOwn(searchProviders, providerId)) {
    throw new Error("Choose a supported search engine.");
  }
  localStorage.setItem("orbit-search-engine", providerId);
  searchEngineSelect.value = providerId;
  updateSearchPlaceholders();
}

function loadBrowsingHistory() {
  try {
    const saved = localStorage.getItem(browsingHistoryKey);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) throw new Error("Saved browsing history must be a list");
    return parsed.filter((entry) => {
      if (
        !entry ||
        typeof entry.url !== "string" ||
        typeof entry.title !== "string" ||
        typeof entry.visitedAt !== "number" ||
        !Number.isFinite(entry.visitedAt) ||
        Math.abs(entry.visitedAt) > 8.64e15
      ) return false;
      try {
        return ["http:", "https:"].includes(new URL(entry.url).protocol);
      } catch {
        return false;
      }
    }).slice(0, browsingHistoryLimit);
  } catch (error) {
    console.warn("Could not load browsing history:", error);
    return [];
  }
}

function loadBookmarks() {
  try {
    const saved = localStorage.getItem(bookmarksKey);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) throw new Error("Saved bookmarks must be a list");
    return parsed.filter((entry) => {
      if (
        !entry ||
        typeof entry.url !== "string" ||
        typeof entry.title !== "string" ||
        typeof entry.addedAt !== "number" ||
        !Number.isFinite(entry.addedAt) ||
        Math.abs(entry.addedAt) > 8.64e15
      ) return false;
      try {
        return ["http:", "https:"].includes(new URL(entry.url).protocol);
      } catch {
        return false;
      }
    });
  } catch (error) {
    console.warn("Could not load bookmarks:", error);
    return [];
  }
}

function renderLibraryItem(entry, collection) {
  const item = document.createElement("li");
  const row = document.createElement("div");
  const openButton = document.createElement("button");
  const title = document.createElement("span");
  const url = document.createElement("span");
  const timestamp = document.createElement("time");
  const removeButton = document.createElement("button");
  const date = new Date(collection === "history" ? entry.visitedAt : entry.addedAt);

  row.className = "library-entry";
  openButton.type = "button";
  openButton.className = "library-entry-open";
  title.className = "history-entry-title";
  title.textContent = entry.title;
  url.className = "history-entry-url";
  url.textContent = entry.url;
  timestamp.className = "history-entry-time";
  timestamp.dateTime = date.toISOString();
  timestamp.textContent = date.toLocaleString();
  openButton.append(title, url, timestamp);
  openButton.addEventListener("click", () => {
    (collection === "history" ? historyDialog : bookmarksDialog).close();
    void openTarget(entry.url);
  });

  removeButton.type = "button";
  removeButton.className = "library-entry-remove";
  removeButton.append(makeCloseIcon());
  removeButton.setAttribute(
    "aria-label",
    `Remove ${entry.title} from ${collection === "history" ? "history" : "bookmarks"}`,
  );
  removeButton.addEventListener("click", () => {
    if (collection === "history") removeBrowsingHistory(entry.url);
    else removeBookmark(entry.url);
  });
  row.append(openButton, removeButton);
  item.append(row);
  return item;
}

function renderLibraryList(list, entries, collection, search, emptyMessage) {
  const query = search.value.trim().toLocaleLowerCase();
  const filteredEntries = entries.filter((entry) =>
    entry.title.toLocaleLowerCase().includes(query) ||
    entry.url.toLocaleLowerCase().includes(query),
  );

  list.replaceChildren();
  emptyMessage.hidden = filteredEntries.length > 0;
  emptyMessage.textContent = entries.length === 0
    ? `No ${collection === "history" ? "browsing history" : "bookmarks"} yet.`
    : `No matching ${collection === "history" ? "history" : "bookmarks"}.`;
  for (const entry of filteredEntries) {
    list.append(renderLibraryItem(entry, collection));
  }
}

function renderHistory() {
  renderLibraryList(historyList, browsingHistory, "history", historySearch, historyEmpty);
  historyClearButton.hidden = browsingHistory.length === 0;
}

function renderBookmarks() {
  renderLibraryList(bookmarksList, bookmarks, "bookmarks", bookmarksSearch, bookmarksEmpty);
}

function recordBrowsingHistory(url, title) {
  if (!saveHistoryToggle.checked) return;
  browsingHistory = [
    { url, title, visitedAt: Date.now() },
    ...browsingHistory.filter((entry) => entry.url !== url),
  ].slice(0, browsingHistoryLimit);
  localStorage.setItem(browsingHistoryKey, JSON.stringify(browsingHistory));
  if (historyDialog.open) renderHistory();
}

function removeBrowsingHistory(url) {
  browsingHistory = browsingHistory.filter((entry) => entry.url !== url);
  localStorage.setItem(browsingHistoryKey, JSON.stringify(browsingHistory));
  renderHistory();
}

function clearBrowsingHistory() {
  browsingHistory = [];
  localStorage.removeItem(browsingHistoryKey);
  for (const tab of tabs) {
    tab.history = [];
    tab.historyIndex = -1;
  }
  renderTabs();
  syncTabView();
  if (historyDialog.open) renderHistory();
}

function removeBookmark(url) {
  bookmarks = bookmarks.filter((entry) => entry.url !== url);
  localStorage.setItem(bookmarksKey, JSON.stringify(bookmarks));
  syncBookmarkButton();
  renderBookmarks();
}

function syncBookmarkButton() {
  const tab = getActiveTab();
  const isBookmarked = Boolean(tab?.url && bookmarks.some((entry) => entry.url === tab.url));
  bookmarkToggleButton.disabled = !tab?.url;
  bookmarkToggleButton.classList.toggle("is-bookmarked", isBookmarked);
  bookmarkToggleButton.setAttribute("aria-pressed", String(isBookmarked));
  bookmarkToggleButton.setAttribute("aria-label", isBookmarked ? "Remove bookmark" : "Bookmark this page");
  bookmarkToggleButton.querySelector("span").textContent = isBookmarked ? "Remove bookmark" : "Bookmark this page";
}

function toggleBookmark() {
  const tab = getActiveTab();
  if (!tab?.url) return;
  if (bookmarks.some((entry) => entry.url === tab.url)) {
    bookmarks = bookmarks.filter((entry) => entry.url !== tab.url);
  } else {
    bookmarks = [
      { url: tab.url, title: tab.title, addedAt: Date.now() },
      ...bookmarks,
    ];
  }
  localStorage.setItem(bookmarksKey, JSON.stringify(bookmarks));
  syncBookmarkButton();
  if (bookmarksDialog.open) renderBookmarks();
}

function clearBrowsingData() {
  const confirmed = window.confirm(
    "Clear browsing history and saved bookmarks? Shortcuts and preferences will be kept.",
  );
  if (!confirmed) return;

  clearBrowsingHistory();
  bookmarks = [];
  localStorage.removeItem(bookmarksKey);
  syncTabView();
  if (bookmarksDialog.open) renderBookmarks();
  clearDataMessage.textContent = "Browsing history and bookmarks cleared.";
  clearDataMessage.hidden = false;
}

function loadShortcuts() {
  const saved = localStorage.getItem("orbit-shortcuts");
  if (!saved) return defaultShortcuts;

  try {
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) throw new Error("Saved shortcuts must be a list");
    return parsed
      .filter((shortcut) =>
        shortcut &&
        typeof shortcut.id === "string" &&
        typeof shortcut.name === "string" &&
        typeof shortcut.url === "string" &&
        shortcut.name.trim() &&
        shortcut.url.trim(),
      )
      .map((shortcut) => ({ ...shortcut, visible: shortcut.visible !== false }));
  } catch (error) {
    console.warn("Could not load saved shortcuts; using defaults:", error);
    return defaultShortcuts;
  }
}

let shortcutItems = loadShortcuts();

function shortcutIconPath(url) {
  try {
    const parsedUrl = new URL(url);
    const hostname = parsedUrl.hostname.replace(/^www\./, "");
    const brandIcon = Object.entries(shortcutBrandIcons).find(([domain]) =>
      hostname === domain || hostname.endsWith(`.${domain}`),
    )?.[1];
    if (brandIcon) return brandIcon;
    return `https://www.google.com/s2/favicons?domain_url=${encodeURIComponent(parsedUrl.origin)}&sz=64`;
  } catch {
    return undefined;
  }
}

function makeFallbackShortcutIcon() {
  const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  icon.setAttribute("viewBox", "0 0 24 24");
  icon.setAttribute("class", "shortcut-placeholder-icon");
  icon.setAttribute("aria-hidden", "true");
  const globe = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  globe.setAttribute("cx", "12");
  globe.setAttribute("cy", "12");
  globe.setAttribute("r", "9");
  const longitude = document.createElementNS("http://www.w3.org/2000/svg", "path");
  longitude.setAttribute("d", "M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18");
  icon.append(globe, longitude);
  return icon;
}

function makeCloseIcon() {
  const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  icon.setAttribute("viewBox", "0 0 24 24");
  icon.setAttribute("aria-hidden", "true");
  const firstLine = document.createElementNS("http://www.w3.org/2000/svg", "path");
  firstLine.setAttribute("d", "M18 6 6 18");
  const secondLine = document.createElementNS("http://www.w3.org/2000/svg", "path");
  secondLine.setAttribute("d", "m6 6 12 12");
  icon.append(firstLine, secondLine);
  return icon;
}

function makeShortcutIcon(shortcut) {
  const icon = document.createElement("span");
  icon.className = "shortcut-icon";
  icon.setAttribute("aria-hidden", "true");
  const iconPath = shortcutIconPath(shortcut.url);
  if (iconPath) {
    const image = document.createElement("img");
    image.src = iconPath;
    image.alt = "";
    if (iconPath.startsWith("/icons/")) image.className = "shortcut-brand-icon";
    image.addEventListener("error", () => {
      icon.replaceChildren(makeFallbackShortcutIcon());
    }, { once: true });
    icon.append(image);
  } else {
    icon.append(makeFallbackShortcutIcon());
  }
  return icon;
}

function makeSettingsIcon() {
  const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  icon.setAttribute("viewBox", "0 0 24 24");
  icon.setAttribute("aria-hidden", "true");
  const hexagon = document.createElementNS("http://www.w3.org/2000/svg", "path");
  hexagon.setAttribute("d", "m12 3.2 7.6 4.4v8.8L12 20.8l-7.6-4.4V7.6L12 3.2Z");
  const center = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  center.setAttribute("cx", "12");
  center.setAttribute("cy", "12");
  center.setAttribute("r", "3");
  icon.append(hexagon, center);
  return icon;
}

function saveShortcuts() {
  localStorage.setItem("orbit-shortcuts", JSON.stringify(shortcutItems));
}

function persistShortcuts() {
  saveShortcuts();
  renderShortcuts();
}

function showShortcutDataMessage(text, isError = false) {
  shortcutDataMessage.textContent = text;
  shortcutDataMessage.hidden = false;
  shortcutDataMessage.classList.toggle("is-error", isError);
}

function exportShortcuts() {
  const contents = JSON.stringify({ version: 1, shortcuts: shortcutItems }, null, 2);
  const objectUrl = URL.createObjectURL(new Blob([contents], { type: "application/json" }));
  const download = document.createElement("a");
  download.href = objectUrl;
  download.download = "schoolbypass-shortcuts.json";
  document.body.append(download);
  download.click();
  download.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1_000);
  showShortcutDataMessage("Shortcuts exported.");
}

function normalizeImportedShortcuts(parsed) {
  const imported = Array.isArray(parsed) ? parsed : parsed?.shortcuts;
  if (!Array.isArray(imported)) {
    throw new Error("The backup must contain a shortcuts list.");
  }
  const ids = new Set();
  return imported.map((shortcut, index) => {
    if (!shortcut || typeof shortcut !== "object") {
      throw new Error(`Shortcut ${index + 1} is invalid.`);
    }
    const name = typeof shortcut.name === "string" ? shortcut.name.trim() : "";
    if (!name || name.length > 36) {
      throw new Error(`Shortcut ${index + 1} needs a name up to 36 characters.`);
    }
    const url = normalizeShortcutUrl(typeof shortcut.url === "string" ? shortcut.url : "");
    const suppliedId = typeof shortcut.id === "string" ? shortcut.id.trim() : "";
    const id = suppliedId
      ? suppliedId
      : `import-${Date.now()}-${index}`;
    if (ids.has(id)) throw new Error("The backup contains duplicate shortcut IDs.");
    ids.add(id);
    return { id, name, url, visible: shortcut.visible !== false };
  });
}

async function importShortcuts(file) {
  try {
    const parsed = JSON.parse(await file.text());
    shortcutItems = normalizeImportedShortcuts(parsed);
    persistShortcuts();
    showShortcutDataMessage(`Imported ${shortcutItems.length} shortcut${shortcutItems.length === 1 ? "" : "s"}.`);
  } catch (error) {
    showShortcutDataMessage(error instanceof Error ? error.message : "Could not import shortcuts.", true);
  } finally {
    shortcutImportFile.value = "";
  }
}

function renderShortcuts() {
  shortcutGrid.replaceChildren();
  renderHiddenShortcuts();

  for (const shortcut of shortcutItems) {
    if (shortcut.visible !== false) {
      const tile = document.createElement("div");
      tile.className = "quick-link";
      tile.dataset.shortcutId = shortcut.id;

      tile.draggable = false;

      const homeButton = document.createElement("button");
      homeButton.type = "button";
      homeButton.className = "shortcut-open";
      homeButton.setAttribute("aria-label", `Open ${shortcut.name}`);
      homeButton.append(makeShortcutIcon(shortcut));
      const label = document.createElement("span");
      label.className = "shortcut-label";
      label.textContent = shortcut.name;
      homeButton.append(label);
      homeButton.addEventListener("click", () => {
        openShortcutTarget(shortcut.url);
      });
      tile.append(homeButton);

      const menu = document.createElement("details");
      menu.className = "shortcut-menu";
      const menuButton = document.createElement("summary");
      menuButton.className = "shortcut-menu-button";
      menuButton.setAttribute("aria-label", `Manage ${shortcut.name}`);
      menuButton.append(makeSettingsIcon());
      const menuItems = document.createElement("div");
      menuItems.className = "shortcut-menu-items";
      const editTile = document.createElement("button");
      editTile.type = "button";
      editTile.textContent = "Edit";
      editTile.addEventListener("click", () => {
        menu.open = false;
        openShortcutForm(shortcut);
      });
      const removeTile = document.createElement("button");
      removeTile.type = "button";
      removeTile.textContent = "Remove";
      removeTile.addEventListener("click", () => {
        shortcutItems = shortcutItems.filter((item) => item.id !== shortcut.id);
        if (editingShortcutId === shortcut.id) closeShortcutForm();
        persistShortcuts();
      });

      const hideTile = document.createElement("button");
      hideTile.type = "button";
      hideTile.textContent = "Hide on home";
      hideTile.addEventListener("click", () => {
        shortcut.visible = false;
        persistShortcuts();
      });

      menuItems.append(hideTile, editTile, removeTile);
      menu.append(menuButton, menuItems);
      tile.append(menu);
      shortcutGrid.append(tile);
    }

  }

  const addTile = document.createElement("button");
  addTile.type = "button";
  addTile.className = "quick-link add-shortcut-tile";
  addTile.setAttribute("aria-label", "Add shortcut");
  const addIcon = document.createElement("span");
  addIcon.className = "shortcut-icon add-shortcut-icon";
  addIcon.setAttribute("aria-hidden", "true");
  addIcon.textContent = "+";
  const addLabel = document.createElement("span");
  addLabel.className = "shortcut-label";
  addLabel.textContent = "Add";
  addTile.append(addIcon, addLabel);
  addTile.addEventListener("click", () => openShortcutForm());
  shortcutGrid.append(addTile);

  shortcutSortable?.destroy();
  shortcutSortable = Sortable.create(shortcutGrid, {
    animation: 220,
    easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
    draggable: ".quick-link[data-shortcut-id]",
    filter: ".shortcut-menu, .shortcut-menu *",
    preventOnFilter: true,
    touchStartThreshold: 8,
    delay: 120,
    delayOnTouchOnly: true,
    forceFallback: true,
    fallbackTolerance: 6,
    fallbackOnBody: true,
    ghostClass: "sortable-ghost",
    chosenClass: "sortable-chosen",
    dragClass: "sortable-drag",
    onStart: () => {
      document.querySelectorAll(".shortcut-menu[open]").forEach((menu) => {
        menu.open = false;
      });
      navigator.vibrate?.(10);
    },
    onEnd: () => {
      const orderedIds = [...shortcutGrid.querySelectorAll(".quick-link[data-shortcut-id]")]
        .map((tile) => tile.dataset.shortcutId);
      const reorderedVisible = orderedIds
        .map((id) => shortcutItems.find((item) => item.id === id))
        .filter(Boolean);
      let visibleIndex = 0;
      shortcutItems = shortcutItems.map((item) =>
        item.visible === false ? item : reorderedVisible[visibleIndex++] ?? item,
      );
      saveShortcuts();
    },
  });
}

function renderHiddenShortcuts() {
  const hidden = shortcutItems.filter((shortcut) => shortcut.visible === false);
  hiddenShortcutSection.hidden = hidden.length === 0;
  hiddenShortcutSummary.textContent = `Hidden shortcuts (${hidden.length})`;
  hiddenShortcutList.replaceChildren();

  for (const shortcut of hidden) {
    const restore = document.createElement("button");
    restore.type = "button";
    restore.className = "hidden-shortcut-restore";
    restore.textContent = `Show ${shortcut.name}`;
    restore.addEventListener("click", () => {
      shortcut.visible = true;
      persistShortcuts();
    });
    hiddenShortcutList.append(restore);
  }
}

function openShortcutForm(shortcut) {
  editingShortcutId = shortcut?.id ?? null;
  shortcutNameInput.value = shortcut?.name ?? "";
  shortcutUrlInput.value = shortcut?.url ?? "";
  shortcutError.hidden = true;
  shortcutDialogTitle.textContent = shortcut ? "Edit shortcut" : "Add shortcut";
  shortcutForm.querySelector('[type="submit"]').textContent = shortcut ? "Save changes" : "Save shortcut";
  shortcutDialog.showModal();
  shortcutNameInput.focus();
}

function closeShortcutForm() {
  editingShortcutId = null;
  shortcutForm.reset();
  shortcutError.hidden = true;
  if (shortcutDialog.open) shortcutDialog.close();
}

function normalizeShortcutUrl(value) {
  const input = value.trim();
  if (!input || /\s/.test(input)) throw new Error("Enter a valid website address.");
  const url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(input) ? input : `https://${input}`);
  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error("Shortcuts must use an HTTP or HTTPS address.");
  }
  return url.href;
}

function getActiveTab() {
  return tabs.find((tab) => tab.id === activeTabId);
}

function openShortcutTarget(url) {
  const tab = shortcutsNewTabToggle.checked ? createTab() : getActiveTab();
  void openTarget(url, engineOrder(), { tab });
}

function renderTabs() {
  const existing = new Map(
    Array.from(tabsElement.children, (element) => [element.dataset.tabId, element]),
  );

  for (const [index, tab] of tabs.entries()) {
    let wrapper = existing.get(String(tab.id));
    const isNew = !wrapper;
    if (!wrapper) {
      wrapper = document.createElement("div");
      wrapper.className = "browser-tab is-entering";
      wrapper.dataset.tabId = String(tab.id);
      const select = document.createElement("button");
      select.type = "button";
      select.className = "tab-select";
      select.setAttribute("role", "tab");
      select.title = "Drag to reorder";
      select.addEventListener("click", () => selectTab(tab.id));
      const dragHandle = document.createElement("span");
      dragHandle.className = "tab-drag-handle";
      dragHandle.setAttribute("aria-hidden", "true");
      const favicon = document.createElement("img");
      favicon.className = "tab-favicon";
      favicon.alt = "";
      favicon.draggable = false;
      favicon.hidden = true;
      favicon.addEventListener("error", () => {
        favicon.hidden = true;
        tab.favicon = null;
      });
      const title = document.createElement("span");
      title.className = "tab-title";
      select.append(favicon, dragHandle, title);
      const loading = document.createElement("span");
      loading.className = "tab-loading-indicator";
      loading.setAttribute("aria-hidden", "true");
      wrapper.append(loading);
      wrapper.append(select);

      const close = document.createElement("button");
      close.type = "button";
      close.className = "tab-close";
      close.append(makeCloseIcon());
      close.addEventListener("click", () => closeTab(tab.id));
      wrapper.append(close);
    }

    const select = wrapper.querySelector(".tab-select");
    const close = wrapper.querySelector(".tab-close");
    const loading = wrapper.querySelector(".tab-loading-indicator");
    const favicon = wrapper.querySelector(".tab-favicon");
    wrapper.classList.toggle("is-active", tab.id === activeTabId);
    wrapper.classList.toggle("is-loading", tab.isLoading);
    select.setAttribute("aria-selected", String(tab.id === activeTabId));
    select.setAttribute("aria-label", tab.isLoading ? `Loading ${tab.title}` : tab.title);
    select.querySelector(".tab-title").textContent = tab.title;
    close.setAttribute("aria-label", `Close ${tab.title}`);
    close.disabled = closingTabIds.has(tab.id);
    loading.hidden = !tab.isLoading;
    favicon.hidden = !tab.favicon || tab.isLoading;
    if (tab.favicon && favicon.src !== tab.favicon) favicon.src = tab.favicon;

    if (tabsElement.children[index] !== wrapper) {
      tabsElement.insertBefore(wrapper, tabsElement.children[index] ?? null);
    }
    if (isNew) {
      requestAnimationFrame(() => wrapper.classList.remove("is-entering"));
    }
  }

  while (tabsElement.children.length > tabs.length) {
    tabsElement.lastElementChild.remove();
  }
}

function syncTabView() {
  const tab = getActiveTab();
  for (const item of tabs) item.frame.hidden = item.id !== activeTabId;
  browserAddress.value = tab?.url ?? "";
  backButton.disabled = tab?.navigationInProgress || !tab || tab.historyIndex <= 0;
  forwardButton.disabled =
    tab?.navigationInProgress || !tab || tab.historyIndex >= tab.history.length - 1;
  reloadButton.disabled = tab?.navigationInProgress ?? false;
  miniPlayerButton.disabled = !tab?.url || Boolean(tab.navigationInProgress);
  pageInspectorButton.disabled = !tab?.url || Boolean(tab.navigationInProgress);
  syncBookmarkButton();
  settingsPage.hidden = viewMode !== "settings";
  homeContent.hidden = viewMode !== "home";
  browser.hidden = viewMode !== "web" || !tab?.url;
  setLoading(tab?.isLoading ?? false);
  homeNav.setAttribute("aria-current", viewMode === "home" ? "page" : "false");
  if (viewMode === "home") settingsNav.removeAttribute("aria-current");
  else if (viewMode === "settings") settingsNav.setAttribute("aria-current", "page");
  else settingsNav.removeAttribute("aria-current");
}

function refreshPageInspector() {
  const tab = getActiveTab();
  inspectorMessage.hidden = true;
  inspectorMessage.classList.remove("is-error");

  if (!tab?.url) {
    inspectorPageTitle.textContent = "—";
    inspectorEngine.textContent = "—";
    inspectorUrl.textContent = "—";
    inspectorDocumentState.textContent = "—";
    inspectorElements.textContent = "—";
    inspectorMessage.textContent = "Open a page in the active tab to inspect it.";
    inspectorMessage.hidden = false;
    return;
  }

  inspectorPageTitle.textContent = tab.title || "Untitled page";
  inspectorEngine.textContent = tab.activeEngine
    ? engineConfig[tab.activeEngine].label
    : "Starting";
  inspectorUrl.textContent = tab.url;

  try {
    const pageDocument = tab.frame.contentDocument;
    if (!pageDocument) {
      inspectorDocumentState.textContent = "Unavailable";
      inspectorElements.textContent = "Unavailable";
      inspectorMessage.textContent = "The page document is not available yet. Try refreshing.";
      inspectorMessage.hidden = false;
      return;
    }

    inspectorPageTitle.textContent = pageDocument.title.trim() || tab.title || "Untitled page";
    inspectorDocumentState.textContent = pageDocument.readyState;
    inspectorElements.textContent = [
      `${pageDocument.querySelectorAll("*").length.toLocaleString()} elements`,
      `${pageDocument.links.length.toLocaleString()} links`,
      `${pageDocument.images.length.toLocaleString()} images`,
      `${pageDocument.forms.length.toLocaleString()} forms`,
    ].join(" · ");
  } catch (error) {
    inspectorDocumentState.textContent = "Unavailable";
    inspectorElements.textContent = "Unavailable";
    inspectorMessage.classList.add("is-error");
    inspectorMessage.hidden = false;
    if (error instanceof DOMException && error.name === "SecurityError") {
      inspectorMessage.textContent = "Browser isolation prevents this page's document from being inspected here.";
    } else {
      inspectorMessage.textContent = "Could not inspect the page. See the browser console for details.";
      console.error("Page inspector failed:", error);
    }
  }
}

function recordFrameNavigation(tab, value) {
  const url = new URL(value);
  if (!["http:", "https:"].includes(url.protocol)) return;

  if (!tabs.includes(tab) || url.href === tab.url) return;

  const existingIndex = tab.history.lastIndexOf(url.href);
  if (existingIndex >= 0) {
    tab.historyIndex = existingIndex;
  } else {
    tab.history = tab.history.slice(0, tab.historyIndex + 1);
    tab.history.push(url.href);
    tab.historyIndex = tab.history.length - 1;
  }
  tab.url = url.href;
  tab.title = url.hostname.replace(/^www\./, "") || "New Tab";
  tab.favicon = null;
  recordBrowsingHistory(tab.url, tab.title);
  renderTabs();
  if (tab.id === activeTabId) syncTabView();
}

function readUvFrameUrl(tab) {
  const uv = window.__uv$config;
  if (!uv) return null;

  try {
    const frameUrl = tab.frame.contentWindow.location.href;
    const prefix = `${location.origin}${uv.prefix}`;
    if (!frameUrl.startsWith(prefix)) return null;
    return uv.decodeUrl(frameUrl.slice(prefix.length));
  } catch (error) {
    console.warn("Could not read the UV frame URL:", error);
    return null;
  }
}

function readCurrentFrameUrl(tab) {
  if (tab.activeEngine === "uv") return readUvFrameUrl(tab);
  if (tab.activeEngine !== "scramjet") return null;

  try {
    const frameWindow = tab.frame.contentWindow;
    const client = frameWindow[Symbol.for("scramjet client global")];
    if (typeof client?.unrewriteUrl !== "function") return null;
    return new URL(client.unrewriteUrl(frameWindow.location.href)).href;
  } catch (error) {
    if (!(error instanceof DOMException && error.name === "SecurityError")) {
      console.warn("Could not read the Scramjet frame URL:", error);
    }
    return null;
  }
}

function showHome(updateHistory = true) {
  const tab = getActiveTab();
  tab.title = "New Tab";
  tab.url = null;
  tab.history = [];
  tab.historyIndex = -1;
  tab.activeEngine = null;
  tab.isLoading = false;
  tab.navigationInProgress = false;
  viewMode = "home";
  tab.frame.src = "about:blank";
  setMessage("");
  setBrowserNotice("");
  renderTabs();
  syncTabView();
  if (updateHistory && location.pathname !== "/") history.pushState(null, "", "/");
}

function showSettings(updateHistory = true) {
  viewMode = "settings";
  setMessage("");
  setBrowserNotice("");
  syncTabView();
  if (updateHistory && location.pathname !== "/settings") history.pushState(null, "", "/settings");
}

function createTab() {
  const tab = createTabState(nextTabId++);
  tabs.push(tab);
  activeTabId = tab.id;
  viewMode = "home";
  addressInput.value = "";
  setMessage("");
  setBrowserNotice("");
  renderTabs();
  syncTabView();
  if (location.pathname !== "/") history.pushState(null, "", "/");
  return tab;
}

function selectTab(id) {
  const tab = tabs.find((item) => item.id === id);
  if (!tab || id === activeTabId) return;
  activeTabId = id;
  viewMode = tab.url ? "web" : "home";
  setMessage("");
  setBrowserNotice("");
  renderTabs();
  syncTabView();
}

function closeTab(id) {
  if (closingTabIds.has(id)) return;
  const index = tabs.findIndex((tab) => tab.id === id);
  if (index === -1) return;
  const wrapper = Array.from(tabsElement.children).find(
    (element) => element.dataset.tabId === String(id),
  );
  if (!wrapper) return;

  closingTabIds.add(id);
  wrapper.classList.add("is-closing");
  wrapper.querySelector(".tab-close").disabled = true;

  let timeoutId;
  const finishClose = () => {
    window.clearTimeout(timeoutId);
    wrapper.removeEventListener("transitionend", onTransitionEnd);
    closingTabIds.delete(id);

    const currentIndex = tabs.findIndex((tab) => tab.id === id);
    if (currentIndex === -1) return;
    const wasActive = activeTabId === id;
    tabs[currentIndex].frame.remove();
    tabs.splice(currentIndex, 1);
    if (!tabs.length) {
      createTab();
      return;
    }
    if (wasActive) activeTabId = tabs[Math.min(currentIndex, tabs.length - 1)].id;
    if (wasActive) viewMode = getActiveTab().url ? "web" : "home";
    renderTabs();
    if (wasActive) syncTabView();
  };
  const onTransitionEnd = (event) => {
    if (event.target === wrapper && event.propertyName === "flex-basis") finishClose();
  };

  wrapper.addEventListener("transitionend", onTransitionEnd);
  timeoutId = window.setTimeout(finishClose, 260);
}

function setSettingsCategory(category) {
  const categoryTitles = {
    appearance: "Appearance",
    browsing: "Browsing",
    privacy: "Privacy",
  };
  document.querySelector("#settings-title").textContent = categoryTitles[category];
  document.querySelector("#appearance-settings").hidden = category !== "appearance";
  document.querySelector("#browsing-settings").hidden = category !== "browsing";
  document.querySelector("#privacy-settings").hidden = category !== "privacy";
  document.querySelectorAll(".setting-category").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.category === category));
  });
}

const storedBackground = localStorage.getItem("orbit-background");
backgroundSelect.value = ["lines", "dots", "grid"].includes(storedBackground)
  ? storedBackground
  : "lines";
document.documentElement.dataset.background = backgroundSelect.value;

shortcutsToggle.checked = localStorage.getItem("orbit-show-shortcuts") !== "false";
shortcuts.hidden = !shortcutsToggle.checked;
renderShortcuts();

const storedReduceMotion = localStorage.getItem("orbit-reduce-motion");
reduceMotionToggle.checked = storedReduceMotion === null
  ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
  : storedReduceMotion === "true";
document.documentElement.dataset.reduceMotion = String(reduceMotionToggle.checked);

shortcutsNewTabToggle.checked = localStorage.getItem("orbit-shortcuts-new-tab") === "true";
saveHistoryToggle.checked = localStorage.getItem("orbit-save-history") !== "false";
historyLimitSelect.value = String(browsingHistoryLimit);

const storedSearchEngine = localStorage.getItem("orbit-search-engine");
searchEngineSelect.value = Object.hasOwn(searchProviders, storedSearchEngine)
  ? storedSearchEngine
  : defaultSearchProvider;
updateSearchPlaceholders();

const storedProxyPreference = localStorage.getItem("orbit-proxy-preference");
proxyEngineSelect.value = ["uv", "scramjet", "auto"].includes(storedProxyPreference)
  ? storedProxyPreference
  : "scramjet";

async function navigate(name, url, tab) {
  const engine = await getEngine(name, tab);
  tab.frameHasLoaded = false;
  try {
    await engine.navigate(url);
  } catch (error) {
    tab.engineInstances.delete(name);
    throw error;
  }
  tab.activeEngine = name;
}

async function openTarget(url, order = engineOrder(), options = {}) {
  const tab = options.tab ?? getActiveTab();
  if (!tab || tab.navigationInProgress) return false;
  setBrowserNotice("");
  if (tab.url !== url) tab.favicon = null;
  tab.navigationInProgress = true;
  tab.isLoading = true;
  if (options.addHistory !== false) {
    tab.history = tab.history.slice(0, tab.historyIndex + 1);
    tab.history.push(url);
    tab.historyIndex = tab.history.length - 1;
  }
  tab.url = url;
  tab.title = new URL(url).hostname.replace(/^www\./, "") || "New Tab";
  if (tab.id === activeTabId) {
    viewMode = "web";
    setMessage("");
  }
  renderTabs();
  if (tab.id === activeTabId) syncTabView();

  let lastError;
  for (const name of order) {
    try {
      await navigate(name, url, tab);
      tab.navigationInProgress = false;
      if (Number.isInteger(options.historyIndex)) tab.historyIndex = options.historyIndex;
      if (tab.frameHasLoaded) tab.isLoading = false;
      recordBrowsingHistory(url, tab.title);
      renderTabs();
      syncTabView();
      return true;
    } catch (error) {
      lastError = error;
    }
  }

  tab.navigationInProgress = false;
  tab.isLoading = false;
  renderTabs();
  if (tab.id === activeTabId) {
    viewMode = "home";
    syncTabView();
    const reason = lastError instanceof Error ? ` ${lastError.message}` : "";
    setMessage(
      order.length > 1
        ? `Both browsing engines failed to load this page. Check the address or try again later.${reason}`
        : `The ${engineConfig[order[0]].label} engine failed to load this page. Check the address or try again later.${reason}`,
    );
  }
  console.error("All proxy engines failed:", lastError);
  return false;
}

function navigateHistory(offset) {
  const tab = getActiveTab();
  const historyIndex = tab ? tab.historyIndex + offset : -1;
  if (
    !tab ||
    tab.navigationInProgress ||
    historyIndex < 0 ||
    historyIndex >= tab.history.length
  ) return;
  void openTarget(tab.history[historyIndex], engineOrder(), {
    tab,
    addHistory: false,
    historyIndex,
  });
}

function openMiniPlayer() {
  if (document.pictureInPictureElement) {
    void document.exitPictureInPicture().catch((error) => {
      setBrowserNotice(error instanceof Error ? error.message : "Could not close picture in picture.");
    });
    return;
  }

  const tab = getActiveTab();
  if (!tab?.url) return;

  try {
    const pageDocument = tab.frame.contentDocument;
    if (!pageDocument) {
      setBrowserNotice("Could not access the current page's video player.");
      return;
    }

    const videos = Array.from(pageDocument.querySelectorAll("video"));
    const video = videos.find((item) =>
      !item.paused && !item.ended && item.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA,
    ) ?? videos.find((item) => item.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA);
    if (!video) {
      setBrowserNotice("No playable video was found on this page.");
      return;
    }
    if (!document.pictureInPictureEnabled || typeof video.requestPictureInPicture !== "function") {
      setBrowserNotice("Picture in picture is not supported by this browser or video.");
      return;
    }

    setBrowserNotice("");
    void video.requestPictureInPicture().catch((error) => {
      setBrowserNotice(error instanceof Error ? error.message : "Could not open picture in picture.");
    });
  } catch (error) {
    setBrowserNotice(
      error instanceof DOMException && error.name === "SecurityError"
        ? "This page does not allow access to its video player."
        : error instanceof Error ? error.message : "Could not access the current page's video player.",
    );
  }
}

const diagnosticsDialog = document.querySelector("#diagnostics-dialog");
const diagnosticsRunButton = document.querySelector("#diagnostics-run");

function setDiagnosticResult(name, status, message) {
  const item = diagnosticsDialog.querySelector(`[data-diagnostic="${name}"]`);
  item.dataset.status = status;
  item.querySelector(".diagnostic-result").textContent = message;
}

function testWispConnection() {
  return new Promise((resolve) => {
    let socket;
    let timeoutId;
    let settled = false;
    const finish = (status, message, close = false) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeoutId);
      if (close && socket?.readyState < WebSocket.CLOSING) socket.close();
      resolve({ status, message });
    };

    try {
      const protocol = location.protocol === "https:" ? "wss" : "ws";
      socket = new WebSocket(`${protocol}://${location.host}/uv-wisp/`);
    } catch (error) {
      finish("error", error instanceof Error ? error.message : "Could not open a WebSocket.");
      return;
    }

    timeoutId = window.setTimeout(
      () => finish("error", "Connection timed out.", true),
      5_000,
    );
    socket.addEventListener("open", () => finish("success", "Connected.", true), { once: true });
    socket.addEventListener("error", () => finish("error", "Connection failed."), { once: true });
    socket.addEventListener("close", () => {
      finish("error", "Connection closed before it was established.");
    }, { once: true });
  });
}

async function runDiagnostics() {
  diagnosticsRunButton.disabled = true;
  for (const item of diagnosticsDialog.querySelectorAll("[data-diagnostic]")) {
    item.dataset.status = "checking";
    item.querySelector(".diagnostic-result").textContent = "Checking...";
  }

  const secure = window.isSecureContext;
  const hasServiceWorkers = "serviceWorker" in navigator;
  const hasWebSocket = "WebSocket" in window;
  setDiagnosticResult(
    "browser",
    secure && hasServiceWorkers && hasWebSocket ? "success" : "warning",
    `Secure context: ${secure ? "yes" : "no"}; service workers: ${hasServiceWorkers ? "yes" : "no"}; WebSocket: ${hasWebSocket ? "yes" : "no"}.`,
  );

  if (!hasServiceWorkers) {
    setDiagnosticResult("service-worker", "error", "Service workers are not supported.");
  } else {
    try {
      const registration = await navigator.serviceWorker.getRegistration("/uv/service/");
      setDiagnosticResult(
        "service-worker",
        registration?.active ? "success" : "warning",
        registration?.active ? "Active." : "Not active yet; it starts when UV is used.",
      );
    } catch (error) {
      setDiagnosticResult(
        "service-worker",
        "error",
        error instanceof Error ? error.message : "Could not inspect service worker.",
      );
    }
  }

  const engineNames = engineOrder();
  const [websocketResult, engineResults] = await Promise.all([
    hasWebSocket
      ? testWispConnection()
      : Promise.resolve({ status: "error", message: "WebSocket is not supported." }),
    Promise.all(engineNames.map(async (name) => {
      try {
        await getRuntime(name);
        return `${engineConfig[name].label}: ready`;
      } catch (error) {
        const reason = error instanceof Error ? ` (${error.message})` : "";
        return `${engineConfig[name].label}: failed${reason}`;
      }
    })),
  ]);
  setDiagnosticResult("websocket", websocketResult.status, websocketResult.message);
  const failedEngines = engineResults.filter((result) => result.includes(": failed"));
  setDiagnosticResult(
    "engine",
    failedEngines.length === 0 ? "success" : failedEngines.length === engineResults.length ? "error" : "warning",
    engineResults.join("; "),
  );
  diagnosticsRunButton.disabled = false;
}

homeNav.addEventListener("click", () => showHome());
settingsNav.addEventListener("click", () => {
  toolbarOverflow.open = false;
  showSettings();
});
document.querySelector("#new-tab").addEventListener("click", createTab);
document.querySelector("#diagnostics-open").addEventListener("click", () => {
  diagnosticsDialog.showModal();
  void runDiagnostics();
});
document.querySelector("#diagnostics-close").addEventListener("click", () => {
  diagnosticsDialog.close();
});
diagnosticsRunButton.addEventListener("click", () => void runDiagnostics());
historyOpenButton.addEventListener("click", () => {
  toolbarOverflow.open = false;
  historySearch.value = "";
  renderHistory();
  historyDialog.showModal();
});
bookmarksOpenButton.addEventListener("click", () => {
  toolbarOverflow.open = false;
  bookmarksSearch.value = "";
  renderBookmarks();
  bookmarksDialog.showModal();
});
historySearch.addEventListener("input", renderHistory);
bookmarksSearch.addEventListener("input", renderBookmarks);
document.querySelector("#history-close").addEventListener("click", () => historyDialog.close());
document.querySelector("#bookmarks-close").addEventListener("click", () => bookmarksDialog.close());
historyClearButton.addEventListener("click", () => {
  clearBrowsingHistory();
});
bookmarkToggleButton.addEventListener("click", toggleBookmark);

browserAddressForm.addEventListener("submit", (event) => {
  event.preventDefault();
  try {
    void openTarget(normalizeTarget(browserAddress.value));
  } catch (error) {
    setMessage(error.message);
  }
});

backButton.addEventListener("click", () => navigateHistory(-1));
forwardButton.addEventListener("click", () => navigateHistory(1));

reloadButton.addEventListener("click", () => {
  const tab = getActiveTab();
  if (tab?.navigationInProgress) return;
  if (tab?.url) void openTarget(tab.url, engineOrder(), { tab, addHistory: false });
  else window.location.reload();
});
miniPlayerButton.addEventListener("click", () => {
  toolbarOverflow.open = false;
  openMiniPlayer();
});
pageInspectorButton.addEventListener("click", () => {
  toolbarOverflow.open = false;
  refreshPageInspector();
  pageInspectorDialog.showModal();
});
document.querySelector("#page-inspector-refresh").addEventListener("click", refreshPageInspector);
document.querySelector("#page-inspector-close").addEventListener("click", () => pageInspectorDialog.close());
document.querySelector("#page-inspector-done").addEventListener("click", () => pageInspectorDialog.close());

document.querySelectorAll(".setting-category").forEach((button) => {
  button.addEventListener("click", () => setSettingsCategory(button.dataset.category));
});

document.addEventListener("click", (event) => {
  const clickedMenu = event.target instanceof Element
    ? event.target.closest(".shortcut-menu")
    : null;
  document.querySelectorAll(".shortcut-menu[open]").forEach((menu) => {
    if (menu !== clickedMenu) menu.open = false;
  });
  if (!(event.target instanceof Element) || !event.target.closest("#toolbar-overflow")) {
    toolbarOverflow.open = false;
  }
  if (!(event.target instanceof Element) || !event.target.closest("#home-search-engine-picker")) {
    homeSearchEnginePicker.open = false;
  }
});

document.querySelector("#cancel-shortcut").addEventListener("click", closeShortcutForm);
document.querySelector("#close-shortcut").addEventListener("click", closeShortcutForm);
document.querySelector("#export-shortcuts").addEventListener("click", exportShortcuts);
document.querySelector("#import-shortcuts").addEventListener("click", () => shortcutImportFile.click());
shortcutImportFile.addEventListener("change", (event) => {
  const file = event.target.files?.[0];
  if (file) void importShortcuts(file);
});
document.querySelector("#clear-browsing-data").addEventListener("click", clearBrowsingData);
shortcutDialog.addEventListener("close", () => {
  editingShortcutId = null;
  shortcutForm.reset();
  shortcutError.hidden = true;
});
shortcutForm.addEventListener("submit", (event) => {
  event.preventDefault();
  try {
    const name = shortcutNameInput.value.trim();
    if (!name) throw new Error("Enter a name for this shortcut.");
    const url = normalizeShortcutUrl(shortcutUrlInput.value);
    if (editingShortcutId) {
      shortcutItems = shortcutItems.map((shortcut) =>
        shortcut.id === editingShortcutId ? { ...shortcut, name, url } : shortcut,
      );
    } else {
      shortcutItems = [...shortcutItems, { id: `${Date.now()}-${Math.random()}`, name, url }];
    }
    persistShortcuts();
    closeShortcutForm();
  } catch (error) {
    shortcutError.textContent = error.message;
    shortcutError.hidden = false;
  }
});

window.addEventListener("popstate", () => {
  if (location.pathname === "/settings") showSettings(false);
  else showHome(false);
});

document.querySelector("#settings-filter").addEventListener("input", (event) => {
  const query = event.target.value.trim().toLowerCase();
  document.querySelectorAll(".setting-category").forEach((button) => {
    button.hidden = !button.textContent.toLowerCase().includes(query);
  });
});

backgroundSelect.addEventListener("change", () => {
  document.documentElement.dataset.background = backgroundSelect.value;
  localStorage.setItem("orbit-background", backgroundSelect.value);
});

reduceMotionToggle.addEventListener("change", () => {
  document.documentElement.dataset.reduceMotion = String(reduceMotionToggle.checked);
  localStorage.setItem("orbit-reduce-motion", String(reduceMotionToggle.checked));
});

saveHistoryToggle.addEventListener("change", () => {
  localStorage.setItem("orbit-save-history", String(saveHistoryToggle.checked));
});

historyLimitSelect.addEventListener("change", () => {
  const selectedLimit = Number(historyLimitSelect.value);
  if (!browsingHistoryLimitOptions.includes(selectedLimit)) {
    historyLimitSelect.value = String(browsingHistoryLimit);
    throw new Error("Choose a supported browsing history size.");
  }
  browsingHistoryLimit = selectedLimit;
  localStorage.setItem("orbit-history-limit", String(selectedLimit));
  browsingHistory = browsingHistory.slice(0, selectedLimit);
  localStorage.setItem(browsingHistoryKey, JSON.stringify(browsingHistory));
  renderHistory();
});

shortcutsToggle.addEventListener("change", () => {
  shortcuts.hidden = !shortcutsToggle.checked;
  localStorage.setItem("orbit-show-shortcuts", String(shortcutsToggle.checked));
});

shortcutsNewTabToggle.addEventListener("change", () => {
  localStorage.setItem("orbit-shortcuts-new-tab", String(shortcutsNewTabToggle.checked));
});

toggleTabsButton.addEventListener("click", () => {
  const isExpanded = toggleTabsButton.getAttribute("aria-expanded") === "true";
  browserChrome.classList.toggle("tabs-collapsed", isExpanded);
  toggleTabsButton.setAttribute("aria-expanded", String(!isExpanded));
  toggleTabsButton.setAttribute(
    "aria-label",
    isExpanded ? "Expand browser toolbar" : "Collapse browser toolbar",
  );
  toggleTabsButton.title = isExpanded ? "Expand browser toolbar" : "Collapse browser toolbar";
});

searchEngineSelect.addEventListener("change", () => setSearchProvider(searchEngineSelect.value));
homeSearchEnginePicker.querySelectorAll(".home-search-engine-option").forEach((option) => {
  option.addEventListener("click", () => {
    setSearchProvider(option.dataset.searchEngine);
    homeSearchEnginePicker.open = false;
  });
});

proxyEngineSelect.addEventListener("change", () => {
  localStorage.setItem("orbit-proxy-preference", proxyEngineSelect.value);
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const query = addressInput.value.trim();
  if (!query) {
    setMessage("");
    return;
  }
  try {
    void openTarget(normalizeTarget(query));
  } catch (error) {
    setMessage(error.message);
  }
});

window.addEventListener("error", (event) => {
  const tab = tabs.find((item) => item.frame === event.target);
  if (!tab?.url || !tab.activeEngine || tab.navigationInProgress) return;
  const failedEngine = tab.activeEngine;
  const fallback = failedEngine === "uv" ? "scramjet" : "uv";
  if (!engineOrder().includes(fallback)) return;
  console.warn(`${engineConfig[failedEngine].label} failed; trying ${engineConfig[fallback].label}`);
  void openTarget(tab.url, [fallback], { tab, addHistory: false });
}, true);

renderTabs();
Sortable.create(tabsElement, {
  animation: 240,
  easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
  direction: "horizontal",
  draggable: ".browser-tab:not(.is-entering)",
  handle: ".tab-select",
  filter: ".tab-close",
  preventOnFilter: true,
  touchStartThreshold: 8,
  delay: 120,
  delayOnTouchOnly: true,
  forceFallback: false,
  fallbackTolerance: 6,
  fallbackOnBody: true,
  swapThreshold: 0.5,
  ghostClass: "tab-sortable-ghost",
  chosenClass: "tab-sortable-chosen",
  dragClass: "tab-sortable-drag",
  onMove: ({ dragged }) => !closingTabIds.has(Number(dragged.dataset.tabId)),
  onEnd: () => {
    const reorderedTabs = Array.from(tabsElement.children, (element) =>
      tabs.find((tab) => tab.id === Number(element.dataset.tabId)),
    ).filter((tab) => tab !== undefined);
    if (reorderedTabs.length === tabs.length) {
      tabs.splice(0, tabs.length, ...reorderedTabs);
    } else {
      renderTabs();
    }
  },
});
window.setInterval(() => {
  for (const tab of tabs) {
    if (!tab.url || !tab.frameHasLoaded || tab.navigationInProgress) continue;
    const url = readCurrentFrameUrl(tab);
    if (url && url !== tab.url) recordFrameNavigation(tab, url);
  }
}, 400);
syncTabView();
if (location.pathname === "/settings") showSettings(false);
