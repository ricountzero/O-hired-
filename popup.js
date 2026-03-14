// ─────────────────────────────────────────────────────────────────
//  Resume Button Clicker — popup script
// ─────────────────────────────────────────────────────────────────

const STORAGE_KEY = "resumeClickerSelector";

const VALID_URLS = [
  /^https:\/\/([a-z0-9-]+\.)?rabota\.by\/applicant\/(resumes|my_resumes)/,
  /^https:\/\/([a-z0-9-]+\.)?hh\.ru\/applicant\/(resumes|my_resumes)/,
];

const $ = (id) => document.getElementById(id);

const selectorInput = $("selector-input");
const delayInput    = $("delay-input");
const saveBtn       = $("save-btn");
const scanBtn       = $("scan-btn");
const clickBtn      = $("click-btn");
const foundBadge    = $("found-badge");
const foundCount    = $("found-count");
const resultDiv     = $("result");
const mainContent   = $("main-content");
const wrongPage     = $("wrong-page");

// ── Helpers ──────────────────────────────────────────────────────

function showResult(msg, isError = false) {
  resultDiv.textContent = msg;
  resultDiv.className = `result ${isError ? "result--err" : "result--ok"}`;
  resultDiv.classList.remove("hidden");
}

function setFoundCount(n) {
  foundCount.textContent = n;
  foundBadge.classList.remove("hidden");
  foundBadge.classList.toggle("has-results", n > 0);
  clickBtn.disabled = n === 0;
}

async function getCurrentTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

function isValidPage(url) {
  return VALID_URLS.some((re) => re.test(url));
}

// ── Messaging helpers ─────────────────────────────────────────────

function sendToContent(tab, message) {
  return new Promise((resolve) => {
    chrome.tabs.sendMessage(tab.id, message, (response) => {
      if (chrome.runtime.lastError) {
        resolve({ error: chrome.runtime.lastError.message });
      } else {
        resolve(response || {});
      }
    });
  });
}

// ── Init ──────────────────────────────────────────────────────────

async function init() {
  const tab = await getCurrentTab();

  if (!tab || !isValidPage(tab.url)) {
    wrongPage.classList.remove("hidden");
    return;
  }

  mainContent.classList.remove("hidden");

  // Load saved selector
  chrome.storage.sync.get([STORAGE_KEY], (result) => {
    if (result[STORAGE_KEY]) {
      selectorInput.value = result[STORAGE_KEY];
    }
  });
}

// ── Event listeners ───────────────────────────────────────────────

saveBtn.addEventListener("click", async () => {
  const sel = selectorInput.value.trim();
  if (!sel) return;
  chrome.storage.sync.set({ [STORAGE_KEY]: sel }, () => {
    saveBtn.textContent = "✓";
    setTimeout(() => (saveBtn.textContent = "💾"), 1200);
  });
});

scanBtn.addEventListener("click", async () => {
  const sel = selectorInput.value.trim();
  if (!sel) {
    showResult("Enter a CSS selector first.", true);
    return;
  }

  resultDiv.classList.add("hidden");
  const tab = await getCurrentTab();

  // Inject a quick count without relying on the message listener
  const [{ result }] = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: (selector) => document.querySelectorAll(selector).length,
    args: [sel],
  });

  setFoundCount(result);

  if (result === 0) {
    showResult(`No elements matched "${sel}"`, true);
  } else {
    showResult(`Found ${result} element(s).`);
  }
});

clickBtn.addEventListener("click", async () => {
  const sel   = selectorInput.value.trim();
  const delay = parseInt(delayInput.value, 10) || 0;

  if (!sel) {
    showResult("Enter a CSS selector first.", true);
    return;
  }

  clickBtn.disabled = true;
  clickBtn.textContent = "⏳ Clicking…";
  resultDiv.classList.add("hidden");

  const tab = await getCurrentTab();

  const [{ result }] = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: async (selector, delayMs) => {
      const buttons = document.querySelectorAll(selector);
      if (!buttons.length) return { clicked: 0 };

      for (const btn of buttons) {
        btn.click();
        if (delayMs > 0) {
          await new Promise((r) => setTimeout(r, delayMs));
        }
      }
      return { clicked: buttons.length };
    },
    args: [sel, delay],
  });

  clickBtn.textContent = "▶ Click All";

  if (result?.clicked > 0) {
    showResult(`✓ Clicked ${result.clicked} button(s) successfully.`);
  } else {
    showResult(`No elements matched "${sel}"`, true);
    clickBtn.disabled = true;
  }
});

// Re-enable after clicking (user might want to click again)
resultDiv.addEventListener("animationend", () => {
  const sel = selectorInput.value.trim();
  if (sel) clickBtn.disabled = false;
});

init();
