// ─────────────────────────────────────────────────────────────────
//  O(hired) — content script
//  Runs on: rabota.by/applicant/resumes* | hh.ru/applicant/resumes*
// ─────────────────────────────────────────────────────────────────

(function () {
  "use strict";

  const BUTTON_SELECTOR = '[data-qa="resume-update-button"]';
  const CLICK_DELAY_MS  = 100;

  /** Click all matching buttons with a delay between each */
  async function clickAll() {
    const buttons = document.querySelectorAll(BUTTON_SELECTOR);
    if (buttons.length === 0) {
      return { clicked: 0 };
    }

    for (const btn of buttons) {
      btn.click();
      await new Promise((r) => setTimeout(r, CLICK_DELAY_MS));
    }

    return { clicked: buttons.length };
  }

  /** Count how many buttons are currently on the page */
  function countButtons() {
    return document.querySelectorAll(BUTTON_SELECTOR).length;
  }

  /** Listen for messages from popup.js */
  chrome.runtime.onMessage.addListener((request, _sender, sendResponse) => {
    if (request.action === "getCount") {
      sendResponse({ count: countButtons() });
      return false;
    }

    if (request.action === "clickAll") {
      clickAll().then(sendResponse);
      return true; // keep channel open for async response
    }
  });
})();
