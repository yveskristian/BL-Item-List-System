# Banana Leaves – Sari-Sari Store Price Cheat Sheet

An offline-first, senior-friendly price list for a sari-sari store counter. Big photos, big prices, a running order list, and a change calculator, so a relative subbing in for the owner never has to guess a price.

**Stack:** plain HTML, CSS and vanilla JavaScript. No framework, no build step. Products and photos are stored in the browser's IndexedDB. A service worker makes it work with no internet.

## Features
- Extra-large instant search, sorting (name, price, newest), and paged results ( ‹ 1 2 3 › )
- 12 starter categories you can add, rename or delete in Edit Mode
- Best sellers pinned first; emoji tile when an item has no photo
- Tap an item to add it; `+` / `−` quantities; large total; one red **Clear / Reset** button
- Change calculator with quick cash buttons
- Edit Mode: add, edit, delete items and upload photos (auto-resized)
- Optional 4-digit PIN for Edit Mode (Settings)
- Light and high-contrast dark themes, three text sizes
- Export / import backup as a `.json` file

## Run it
A service worker needs `http://`, so don't just double-click `index.html`.
- **VS Code:** install *Live Server*, then right-click `index.html` → *Open with Live Server*
- **Python:** `python -m http.server 8000`, then open `http://localhost:8000`

## Put it online (free) and install
1. Push this folder to a GitHub repo.
2. *Settings → Pages →* deploy from the `main` branch, root folder.
3. Open the Pages link once in Chrome or Edge, then click the install icon in the address bar. It now works offline.

## Good to know
- Data lives in that one browser on that one computer. Use **Settings → Export backup** regularly.
- Starter prices are only examples. Edit them to match your store.
- To change the PIN or turn it off, go to Settings. Note the PIN only stops accidental edits; it is not real security.

## Files
`index.html` · `styles.css` · `app.js` · `sw.js` · `manifest.json` · `logo.png` · `icons/`
