// ─────────────────────────────────────────────────────────────────
//  O(hired) — background service worker
//  Switches the toolbar icon green when on a supported resume page
// ─────────────────────────────────────────────────────────────────

const VALID_URLS = [
  /^https:\/\/([a-z0-9-]+\.)?rabota\.by\/applicant\/(resumes|my_resumes)/,
  /^https:\/\/([a-z0-9-]+\.)?hh\.ru\/applicant\/(resumes|my_resumes)/,
];

function isValidPage(url) {
  return url ? VALID_URLS.some((re) => re.test(url)) : false;
}

function setIcon(tabId, active) {
  const suffix = active ? "_green" : "";
  chrome.action.setIcon({
    tabId,
    path: {
      16:  `icons/icon16${suffix}.png`,
      48:  `icons/icon48${suffix}.png`,
      128: `icons/icon128${suffix}.png`,
    },
  });
}

// When switching tabs
chrome.tabs.onActivated.addListener(({ tabId }) => {
  chrome.tabs.get(tabId, (tab) => {
    if (chrome.runtime.lastError) return;
    setIcon(tabId, isValidPage(tab.url));
  });
});

// When a tab navigates to a new URL
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === "complete") {
    setIcon(tabId, isValidPage(tab.url));
  }
});
