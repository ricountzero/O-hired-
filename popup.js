// ─────────────────────────────────────────────────────────────────
//  O(hired) — popup script
// ─────────────────────────────────────────────────────────────────

const VALID_URLS = [
  /^https:\/\/([a-z0-9-]+\.)?rabota\.by\/applicant\/(resumes|my_resumes)/,
  /^https:\/\/([a-z0-9-]+\.)?hh\.ru\/applicant\/(resumes|my_resumes)/,
];

const clickBtn   = document.getElementById("click-btn");
const foundCount = document.getElementById("found-count");
const foundBadge = document.getElementById("found-badge");
const resultDiv  = document.getElementById("result");
const mainContent = document.getElementById("main-content");
const wrongPage   = document.getElementById("wrong-page");

function isValidPage(url) {
  return url ? VALID_URLS.some((re) => re.test(url)) : false;
}

function showResult(msg, isError = false) {
  resultDiv.textContent = msg;
  resultDiv.className = `result ${isError ? "result--err" : "result--ok"}`;
  resultDiv.classList.remove("hidden");
}

async function getCurrentTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

function sendToContent(tabId, message) {
  return new Promise((resolve) => {
    chrome.tabs.sendMessage(tabId, message, (response) => {
      if (chrome.runtime.lastError) resolve(null);
      else resolve(response);
    });
  });
}

async function init() {
  const tab = await getCurrentTab();

  if (!tab || !isValidPage(tab.url)) {
    wrongPage.classList.remove("hidden");
    return;
  }

  mainContent.classList.remove("hidden");

  // Get count from content script
  const res = await sendToContent(tab.id, { action: "getCount" });
  const count = res?.count ?? 0;

  foundCount.textContent = count;
  foundBadge.classList.toggle("has-results", count > 0);
  clickBtn.disabled = count === 0;
}

clickBtn.addEventListener("click", async () => {
  const tab = await getCurrentTab();

  clickBtn.disabled = true;
  clickBtn.textContent = "⏳ Boosting…";
  resultDiv.classList.add("hidden");

  const res = await sendToContent(tab.id, { action: "clickAll" });

  clickBtn.textContent = "⚡ Boost All";

  if (res?.clicked > 0) {
    showResult(`✓ Boosted ${res.clicked} resume(s)!`);
    foundCount.textContent = 0;
    foundBadge.classList.remove("has-results");
  } else {
    showResult("No boost buttons found on this page.", true);
    clickBtn.disabled = true;
  }
});

init();
