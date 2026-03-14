# O(hired) ⚡

> *Optimal resume boosting on rabota.by and hh.ru*

A Chrome extension that auto-clicks resume "bump" buttons on job search portals — so your CV stays at the top of employer search results without the daily manual grind.

**Supported sites:**
- `rabota.by` and all city subdomains (`minsk.rabota.by`, `grodno.rabota.by`, etc.)
- `hh.ru` and all subdomains

---

## How it works

Navigate to your resumes page, open the extension, paste a CSS selector for the bump buttons, and hit **Click All**. The extension finds every matching button and clicks them one by one with a configurable delay.

The toolbar icon turns **green** when you're on a supported page, so you always know when the extension is active.

---

## Installation

> The extension is not yet published to the Chrome Web Store, so it must be loaded manually in developer mode.

### Step 1 — Download

Download the latest `resume-clicker.zip` from the [Releases](../../releases) page and unzip it to any folder on your computer. Remember where you put it — Chrome needs to access it on every launch.

### Step 2 — Open Chrome Extensions

Open Google Chrome and go to:

```
chrome://extensions
```

Or navigate there via the menu: **⋮ → Extensions → Manage Extensions**.

### Step 3 — Enable Developer Mode

In the top-right corner of the Extensions page, toggle **Developer mode** on.

![Developer mode toggle](https://i.imgur.com/placeholder.png)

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

2. The extension icon will turn **green** — this confirms you're on a supported page.

3. Click the extension icon to open the popup.

4. Enter the **CSS selector** for the bump buttons (see [Finding the selector](#finding-the-selector) below).

5. Click 💾 to save the selector for future sessions.

6. Optionally adjust the **delay** between clicks (default: 300ms). Increase it if the site throttles rapid requests.

7. Click **🔍 Scan** to preview how many buttons were found.

8. Click **▶ Click All** to bump all your resumes.

---

## Finding the selector

You need to identify the CSS selector for the "raise to top" / "update" button on your portal.

1. Go to your resumes page.
2. Right-click a bump button → **Inspect**.
3. In DevTools, look at the highlighted element. Common patterns:

| Portal | Example selector |
|--------|-----------------|
| rabota.by | `button[data-test="raise-button"]` |
| hh.ru | `button[data-qa="resume-update-button"]` |

4. To verify your selector, open the DevTools **Console** and run:
   ```js
   document.querySelectorAll('YOUR_SELECTOR_HERE')
   ```
   It should return a list with one entry per resume.

> **Note:** Site markup changes over time. If the extension stops working, re-inspect the button to find the updated selector.

---

## Configuration

| Setting | Description | Default |
|---------|-------------|---------|
| CSS Selector | The selector targeting bump buttons | *(empty — set manually)* |
| Delay (ms) | Pause between each click | `300` |

The selector is saved to Chrome's `sync` storage — it follows you across devices where you're signed into Chrome.

---

## Project structure

```
o-hired/
├── manifest.json     # Extension manifest (MV3)
├── background.js     # Service worker — handles icon color switching
├── content.js        # Injected into matching pages
├── popup.html        # Extension popup UI
├── popup.css         # Popup styles
├── popup.js          # Popup logic
└── icons/
    ├── icon16.png    # Default (purple) icons
    ├── icon48.png
    ├── icon128.png
    ├── icon16_green.png   # Active (green) icons
    ├── icon48_green.png
    └── icon128_green.png
```

---

## License

[MIT](LICENSE)
