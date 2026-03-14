// ─────────────────────────────────────────────────────────────────
//  Resume Button Clicker — content script
//  Runs on: rabota.by/applicant/resumes* | hh.ru/applicant/resumes*
// ─────────────────────────────────────────────────────────────────

(function () {
  "use strict";

  // ── CONFIGURE YOUR SELECTOR HERE ──────────────────────────────
  // Replace the empty string with your CSS selector, e.g.:
  //   'button[data-qa="resume-update-button"]'
  //   '.resume-update-button'
  const BUTTON_SELECTOR = "";
  // ──────────────────────────────────────────────────────────────

  const STORAGE_KEY = "resumeClickerSelector";

  /** Retrieve selector: prefer storage override, fall back to hardcoded */
  async function getSelector() {
    return new Promise((resolve) => {
      chrome.storage.sync.get([STORAGE_KEY], (result) => {
        resolve(result[STORAGE_KEY] || BUTTON_SELECTOR || null);
      });
    });
  }

  /** Click all matching buttons with a small delay between each */
  async function clickButtons(selector, delayMs = 300) {
    const buttons = document.querySelectorAll(selector);
    if (buttons.length === 0) {
      return { clicked: 0, message: `No elements found for selector: "${selector}"` };
    }

    let clicked = 0;
    for (const btn of buttons) {
      btn.click();
      clicked++;
      if (delayMs > 0) {
        await new Promise((r) => setTimeout(r, delayMs));
      }
    }

    return { clicked, message: `Clicked ${clicked} button(s).` };
  }

  /** Listen for messages from popup.js */
  chrome.runtime.onMessage.addListener((request, _sender, sendResponse) => {
    if (request.action === "getStatus") {
      getSelector().then((sel) => {
        const count = sel ? document.querySelectorAll(sel).length : 0;
        sendResponse({ selector: sel, found: count });
      });
      return true; // keep channel open for async
    }

    if (request.action === "clickAll") {
      const selector = request.selector;
      clickButtons(selector, request.delay ?? 300).then(sendResponse);
      return true;
    }

    if (request.action === "saveSelector") {
      chrome.storage.sync.set({ [STORAGE_KEY]: request.selector }, () => {
        sendResponse({ ok: true });
      });
      return true;
    }
  });
})();
