# AGENT.md — Repository Guide for AI Agents

This repository hosts **Jia Lin Hau (Monkie)**'s personal portfolio and CV website on GitHub Pages at `https://monkiedein.github.io/CV/`.

Keep this site **100% zero-build static HTML, CSS, and vanilla JavaScript** so pushing to `main` deploys directly to GitHub Pages with no bundler or build pipeline required.

---

## 1. Owner Preferences & Editorial Rules (Strict)

Follow these preferences whenever making edits — they reflect explicit owner decisions:

1. **Name Spelling**: Always write **`Jia Lin Hau`** (with a space, **never** hyphenated as `Jia-Lin Hau`). Nickname: **`Monkie`**.
2. **Primary Research Branding**: Use **`Risk-Averse RL`** (not "Risk-Averse MDP" or "RL & Risk-Averse MDPs") in hero/card branding.
3. **Multi-Page Structure**: Keep sections separated into independent pages rather than one long single-page CV.
4. **Navbar Order (Must Stay Identical Across Every HTML Page)**:
   1. `About` → `index.html`
   2. `Experience & Education` → `experience.html`
   3. `Project & Research` → `research.html`
   4. `Hobby` → `hobby.html` *(mark `active` on `hobby.html`, `diving.html`, `running.html`, and any future hobby subpage)*
5. **News Section Rules (`index.html#news`)**:
   - Lives at the bottom of the Home/About page (`index.html`).
   - **Never consolidate multiple milestones into a single News entry.** Every paper, award, degree, certification, race, or dive trip must be its own standalone `.news-item`.
   - **No "All" button**: Use the 3 color-coded multi-select toggle buttons (`Hobby` = emerald, `Project & Research` = purple, `Experience & Education` = amber), all toggled **on** by default.
   - **2025+ by default**: Only items from 2025 onward are visible initially; all earlier items carry `data-news-archive="true"` and expand via the **View More News** button.
6. **Chronological Ordering**: All logs (`News`, `diving.html`, `running.html`, `research.html`, `experience.html`) are sorted **newest first** (`#01` at the top for numbered logs).
7. **Hobby Scope**: `hobby.html` showcases **Scuba Diving**, **Long-Distance Running**, and **Bouldering** only. Do **not** add Traveling, Basketball, or Computer Games back unless explicitly asked.
8. **Scuba Certifications (3×)**:
   - NAUI Open Water Scuba Diver (2019)
   - PADI Advanced Open Water Diver (2013)
   - PADI Open Water Diver (2012)
9. **Running Goals (2027)**: Sub 3:30 Full Marathon & Sub 1:30 Half Marathon (displayed on `running.html`).
10. **Header Music Player**: Present in `.nav-actions` on every HTML page, **defaulted to OFF** (never autoplays on first visit). Keep only compressed `.mp3` tracks in `assets/music/` with unique names (no `(1)`/`(2)` suffixes or large `.wav` files).
11. **No Behind-the-Scenes / Implementation Copy on Public Pages**: Never write technical plumbing, data-sync instructions, or developer notes into visitor-facing HTML text (e.g., no *"Auto-synced via GitHub Actions"*, *"Amazfit Bip → Zepp → Intervals.icu"*, *"Instagram does not allow embedding..."*, *"Default Off"*, or setup tips). Keep all public copy clean and content-focused; put technical/workflow details only in `agent.md` and `skills.md`.

---

## 2. Site Architecture & File Map

| Path | Role |
| :--- | :--- |
| `index.html` | **About (Home)**: Interactive particle-network hero, typing roles, `🐒 Monkie` easter egg, interactive **Primary Research: Risk-Averse RL** gridworld toy (with ProQuest Dissertation & YouTube defense links), 5 clickable stat cards (including live Google Scholar citations), **Awards & Certifications**, and multi-select **News** feed. |
| `experience.html` | **Experience & Education**: Work & Leadership timeline (with collapsible earlier roles), Education timeline (with modal Diploma PDF previews), **Skills & Languages** (includes AWS, Databricks, MCP, Python, Julia, R, etc.), and **Preview / Download Full CV**. |
| `research.html` | **Project & Research**: Venue-filterable **Research & Publications** (including ProQuest Ph.D. Dissertation *"Static Risk Sensitive Reinforcement Learning"*), **Reviewing Services**, category-filterable **Featured Projects** split into **App Development** and **Class Projects**, and **Preview / Download Full CV**. |
| `hobby.html` | **Hobby Summary**: Interactive cards for **Scuba Diving** (depth/pressure slider + bubbles → links to `diving.html`), **Long-Distance Running** (10K/Half/Full SVG route switcher → links to `running.html`), and **Bouldering** (clickable 5-hold climbing wall). |
| `diving.html` | **Digital Scuba Dive Highlight Log**: Independent page with newest-first dive logbook table, IG Story Highlight banner (`18000127012466331`), and official Instagram post embeds. |
| `running.html` | **Long-Distance Running Log**: Independent page with PR stats, **2027 Goals**, distance-filterable race table (`All`, `Full Marathon`, `Half Marathon`, `Relay`), marathon split breakdown cards, and Instagram race photo embeds. |
| `css/styles.css` | Single shared stylesheet. Dark-first CSS variables (`:root`) + `[data-theme="light"]` overrides, responsive breakpoints (`980px`, `780px`, `640px`, `480px`), `:focus-visible` outlines, and `prefers-reduced-motion` support. |
| `js/scripts.js` | Single shared script loaded on every page. Every widget initializer checks for its target DOM element and safely no-ops on pages where that widget isn't present. |
| `assets/data/scholar.json` | Cached Google Scholar metrics (`citations`, `h_index`, `i10_index`, `updated_at`) fetched by `initScholarStats()` in `js/scripts.js`. |
| `assets/data/running_2027.json` | Cached 2027 running log (totals, weekly mileage, recent runs) synced from Intervals.icu and rendered on `running.html`. |
| `assets/documents/` | Local PDFs (CV, UNH diplomas, NeurIPS/AISTATS/RLDM posters, class project reports/slides, DYF proposal). |
| `assets/img/` | Profile photos (`profile.jpg`, `Pic.jpg`) and favicon (`icon.png`). |
| `assets/music/` | 16 uniquely named complete ambient `.mp3` tracks (~66 MB total; `.wav` files and abruptly cut-off tracks are avoided) powered by the header music player (`initMusicPlayer()` in `js/scripts.js`, defaulted **OFF**). |
| `scripts/update_scholar.py` | Python script using `scholarly` to refresh `assets/data/scholar.json` for Scholar ID `ygX6pZ0AAAAJ`. |
| `scripts/update_intervals.py` | Zero-dependency Python script that refreshes `assets/data/running_2027.json` from the free Intervals.icu API using `INTERVALS_ATHLETE_ID` and `INTERVALS_API_KEY` secrets. |
| `.github/workflows/update-scholar.yml` | Weekly GitHub Actions job (Sundays 06:00 UTC + manual `workflow_dispatch`) that runs `scripts/update_scholar.py` and commits updates to `main`. |
| `.github/workflows/update-intervals.yml` | Daily GitHub Actions job (07:00 UTC + manual `workflow_dispatch`) that runs `scripts/update_intervals.py` and commits updates to `main`. |
| `template/` | Legacy StartBootstrap zip archives (leave untouched). |

---

## 3. Design System & Key Patterns

- **Theme Persistence Without Flash**: Every HTML `<head>` includes a 1-line inline script right after `css/styles.css` that reads `localStorage.getItem('monkie-theme')` and sets `data-theme` before paint. Include this snippet on every new page.
- **Accent Palette**:
  - Primary Cyan: `--accent-cyan` (`#22d3ee` dark / `#0284c7` light) — default brand accent & Half Marathon badges
  - Purple: `--accent-purple` (`#a78bfa` dark / `#7c3aed` light) — `Project & Research` news, NeurIPS, Full Marathon badges
  - Emerald: `--accent-emerald` (`#34d399` dark / `#059669` light) — `Hobby` news, AISTATS, Certifications, PR tags
  - Amber: `--accent-amber` (`#f59e0b` dark / `#d97706` light) — `Experience & Education` news, Awards, Relay badges
  - Coral: `--accent-coral` (`#fb7185` dark / `#e11d48` light) — `Monkie` badge, IG Highlights, Goals accent
- **Typography**: `Space Grotesk` (headings), `Plus Jakarta Sans` (body), `JetBrains Mono` (dates, metrics, badges, RL sandbox).
- **PDF Previews**: Always use `openPDFModal('assets/documents/<filename>.pdf', '<Modal Title>')` on pages that contain `#pdfModal` (`index.html`, `experience.html`, `research.html`). Never use hardcoded `https://monkiedein.github.io/CV/...` URLs for local files.

---

## 4. Known Pitfalls & Hard-Won Lessons

1. **Windows Local Preview Command**: Always run:
   ```powershell
   python -m http.server 8765 --bind localhost
   ```
   Running `python -m http.server 8765` without `--bind localhost` prints `http://[::]:8765/`, which fails when clicked in Windows Terminal.
2. **Browser `file://` Restrictions**: Opening HTML directly via `file://` works for navigation, but browsers block `fetch('assets/data/scholar.json')` and may restrict embedded PDF `<iframe>` previews. Keep the static HTML fallback citation number in `index.html` reasonably up to date, and always test PDFs over `http://localhost:8765/`.
3. **Google Scholar CORS / Rate Limits**: Browsers cannot fetch `scholar.google.com` directly. Always update citations through `assets/data/scholar.json` via `scripts/update_scholar.py` and `.github/workflows/update-scholar.yml`. Note that `update_scholar.py` exits `0` without overwriting `scholar.json` if Scholar temporarily throttles the GitHub Actions IP.
4. **Instagram Embeds vs. Highlights**:
   - Standard `/p/<shortcode>/` posts embed cleanly via `<blockquote class="instagram-media" data-instgrm-captioned data-instgrm-permalink="https://www.instagram.com/p/<shortcode>/?utm_source=ig_embed" data-instgrm-version="14">` + `<script async src="https://www.instagram.com/embed.js"></script>` (when the account is public).
   - Instagram `/stories/highlights/<id>/` **cannot** be embedded — link out directly with a banner or button.
   - If Instagram photos ever stop rendering (e.g., if the account becomes private), drop exported images into `assets/img/diving/` or `assets/img/running/` and swap to local `<img>` cards.
5. **Scroll-Reveal Trap on Dynamic Content**: Elements with `.reveal` start at `opacity: 0` until observed by `IntersectionObserver`. If an element starts hidden (`display: none`) and is later revealed by JS (like pre-2025 News items), make sure JS adds `.visible` when showing it — or omit `.reveal` on hidden containers (as done inside `#earlierWork`).
6. **Seamless Soft Navigation (PJAX)**: `initSoftNavigation()` in `js/scripts.js` intercepts internal `.html` clicks over HTTP/HTTPS, fetches the target page, swaps only `<main>`, updates `document.title` and `.nav-link.active`, and leaves `<header>` + the running `Audio` player untouched so background music plays with **zero stutter**.
   - **Rule for new page widgets:** Any timer, `requestAnimationFrame`, `IntersectionObserver`, or `window` event listener created inside `initPageWidgets()` **must** register a teardown callback via `registerPageCleanup(() => ...)` so leaving the page cleans it up cleanly.
   - **Rule for new hobby subpages:** Add any new hobby subpage filename to `resolveActiveNavFile()` in `initSoftNavigation()` so the `Hobby` navbar link stays highlighted during soft navigation.
   - Gracefully falls back to standard browser navigation when opened offline via `file://`.
6. **Multi-Match Edits in HTML**: Repeated closing tags (`</div>\n</section>`) or repeated card tags (`<article class="pub-card reveal" data-venue="aistats">`) appear multiple times in a file. Always include unique surrounding lines in edit targets and inspect the replacement count.
7. **Keep Counts & Links Synced Across Pages**:
   - Adding a publication → update `research.html` (`All (N)` button), `index.html` (`News` + stat card if threshold changes).
   - Adding a race → update `running.html` (`All (N)` button, stat cards if PR or full count changes), `hobby.html` (if new PR/podium), and `index.html` (`News`).
   - Adding a dive / cert → update `diving.html`, `hobby.html`, `index.html` (`Awards`, stat card, `News`), and `js/scripts.js` (`initMonkieEasterEgg` if cert count changes).

---

## 5. Before Finishing Any Edit

Run the automated validation check documented in `skills.md` (Skill 1) to verify:
- Zero occurrences of `Jia-Lin` (hyphenated name).
- Zero duplicate `id="..."` attributes per page.
- Zero broken local asset or internal `.html` links.
- Valid Python syntax if `scripts/update_scholar.py` was modified.
