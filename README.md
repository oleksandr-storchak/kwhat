# kwhat

Tiny mobile PWA: how many kWh you charged your EV and how much it cost.

Set battery capacity, start % and end % — drag the rulers or tap a number to type —
plus the price per kWh. The result updates instantly. Works offline and can be
added to the home screen.

**Save session** stores the charge in the browser (IndexedDB `kwhat` → `sessions`).
**History** lists saved sessions by month with totals; tap a session (or ✏️) to edit
it with the same rulers, or delete it (with Undo). Data stays on the device.

**Live:** https://oleksandr-storchak.github.io/kwhat/

Plain HTML/CSS/JS, no build step. Deployed to GitHub Pages by
`.github/workflows/pages.yml`, which stamps the commit SHA into `sw.js`
so every deploy gets a fresh cache. Icons: [Phosphor](https://phosphoricons.com) (MIT).

Run locally: `python3 -m http.server 8765` → http://localhost:8765/
