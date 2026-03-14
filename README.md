# O(hired) ⚡

> *Optimal resume boosting on rabota.by and hh.ru*

A Chrome extension that auto-clicks the **"Поднять в поиске"** (Raise in search) button on job portals — so your CV stays at the top of employer search results without the daily manual grind.

**Supported sites:**
- `rabota.by` and all city subdomains (`minsk.rabota.by`, `grodno.rabota.by`, etc.)
- `hh.ru` and all subdomains

---

## How it works

Navigate to your resumes page and open the extension. It instantly counts how many resumes can be boosted and shows you one button — **⚡ Boost All**. One click, done.

The toolbar icon turns **green** when you're on a supported page, so you always know when the extension is active.

---

## Installation

> The extension is not yet published to the Chrome Web Store, so it must be loaded manually in developer mode.

### Step 1 — Download

Download the latest `resume-clicker.zip` from the [Releases](../../releases) page and unzip it to any folder on your computer. Remember where you put it — Chrome needs to access that folder on every launch.

### Step 2 — Open Chrome Extensions

Open Google Chrome and go to:

```
chrome://extensions
```

Or navigate there via the menu: **⋮ → Extensions → Manage Extensions**.

### Step 3 — Enable Developer Mode

In the top-right corner of the Extensions page, toggle **Developer mode** on.

### Step 4 — Load the extension

Click **Load unpacked**, then select the folder you unzipped in Step 1 (the one containing `manifest.json`).

The **O(hired) ⚡** extension will appear in your extensions list.

### Step 5 — Pin it (optional but recommended)

Click the puzzle piece icon 🧩 in the Chrome toolbar, find **O(hired)**, and click the pin 📌 so it's always visible.

---

## Usage

1. Log in to **rabota.by** or **hh.ru** and go to your resumes page:
   - `rabota.by/applicant/resumes`
   - `rabota.by/applicant/my_resumes`
   - `hh.ru/applicant/resumes`
   - `hh.ru/applicant/my_resumes`

2. The extension icon turns **green** — confirming you're on a supported page.

3. Click the extension icon to open the popup.

4. See how many resumes are ready to boost, then click **⚡ Boost All**.

That's it. No configuration needed.

---

## Project structure

```
o-hired/
├── manifest.json      # Extension manifest (MV3)
├── background.js      # Service worker — handles icon color switching
├── content.js         # Injected into matching pages, clicks the buttons
├── popup.html         # Extension popup UI
├── popup.css          # Popup styles
├── popup.js           # Popup logic
└── icons/
    ├── icon16.png         # Default (purple) icons
    ├── icon48.png
    ├── icon128.png
    ├── icon16_green.png   # Active (green) icons
    ├── icon48_green.png
    └── icon128_green.png
```

---

## License

[MIT](LICENSE)
