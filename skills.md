# SKILLS.md — Reusable Playbooks for Maintaining This Website

Step-by-step recipes for the most common updates to **Jia Lin Hau (Monkie)**'s GitHub Pages portfolio. Read `agent.md` first for core rules and architecture.

> **Auto-Discoverable Antigravity Skill:** For quick logging by pasting links + keywords (`"Diving Log"`, `"Full Marathon Race"`, `"Bouldering send"`, etc.), see `.agents/skills/log-hobby-update/SKILL.md`.

---

## Skill 1: Local Preview & Automated Site Verification

### Start Local Preview Server (Windows PowerShell)
```powershell
python -m http.server 8765 --bind localhost
```
Open **http://localhost:8765/** in a browser. Always pass `--bind localhost` so the printed URL is clickable on Windows.

### Pre-Push Audit Script (PowerShell)
Run this after any edit to verify name spelling, unique IDs, all local links/PDFs, and Python syntax:
```powershell
$pages = @('index.html','experience.html','research.html','hobby.html','diving.html','running.html')
foreach ($p in $pages) {
  $raw = Get-Content -Raw $p
  $hyphen = ([regex]::Matches($raw, 'Jia-Lin')).Count
  $ids = [regex]::Matches($raw, 'id="([^"]+)"') | ForEach-Object { $_.Groups[1].Value }
  $dupIds = $ids | Group-Object | Where-Object { $_.Count -gt 1 } | ForEach-Object { $_.Name }
  $localRefs = [regex]::Matches($raw, '(?:href|src|openPDFModal\()=["'']?((?:assets|css|js)/[^''"#]+|(?:index|experience|research|hobby|diving|running)\.html)') | ForEach-Object { $_.Groups[1].Value }
  $missing = $localRefs | Where-Object { -not (Test-Path $_) } | Sort-Object -Unique
  Write-Output "$p | Jia-Lin:$hyphen | DupIDs:[$($dupIds -join ',')] | Missing:[$($missing -join ',')] | Refs:$($localRefs.Count)"
}
python -m py_compile scripts/update_scholar.py
Write-Output "PY_COMPILE_EXIT=$LASTEXITCODE"
```
Expected result: `Jia-Lin:0`, empty `DupIDs:[]`, empty `Missing:[]`, and `PY_COMPILE_EXIT=0`.

Also ensure no behind-the-scenes implementation text (e.g., `GitHub Actions`, `Intervals.icu`, `Zepp`, `Amazfit`, `does not allow`, `Default Off`, or developer tips) appears in visible HTML copy.

---

## Skill 2: Add a News Milestone (`index.html`)

**Rules:**
- One milestone = one `.news-item` (never merge multiple events into one item).
- Insert in strict chronological order (**newest first**) inside `#newsList` in `index.html`.
- If the date is **before 2025**, add `data-news-archive="true"` on the `.news-item` div. For **2025 and newer**, omit `data-news-archive`.

**Category Tokens:**
| Category | `data-news-cat` | Tag Span |
| :--- | :--- | :--- |
| Hobby | `hobby` | `<span class="news-tag hobby">Hobby</span>` |
| Project & Research | `research` | `<span class="news-tag research">Project &amp; Research</span>` |
| Experience & Education | `experience` | `<span class="news-tag experience">Experience &amp; Education</span>` |

**HTML Template:**
```html
<div class="news-item reveal" data-news-cat="research">
  <span class="news-date">Spring 2027</span>
  <div class="news-body">
    <span class="news-tag research">Project &amp; Research</span>
    🎉 Paper <strong>"Paper Title Here"</strong> accepted at <strong>ICML 2027</strong>!
    [<a href="https://arxiv.org/abs/XXXX.XXXXX" target="_blank" rel="noopener">arXiv</a>]
  </div>
</div>
```

---

## Skill 3: Add a Publication or Featured Project (`research.html`)

### Adding a Publication
1. Insert a new `<article class="pub-card reveal" data-venue="...">` at the top of `#pubList` (newest first).
   - Valid `data-venue` values: `neurips`, `aistats`, `proquest`, `arxiv` (if adding a new venue like `icml`, add a matching button in `#pubFilterBar` too).
   - Venue badge classes: `venue-badge neurips` (purple), `venue-badge aistats` (emerald), or `venue-badge` (cyan).
2. Increment the count in the `All (N)` button inside `#pubFilterBar`.
3. If attaching a poster/PDF, put the file in `assets/documents/` and trigger the modal with:
   ```html
   <button class="chip-link" type="button" onclick="openPDFModal('assets/documents/MyPoster.pdf', 'Venue Year Poster — Title')">
     <i class="fa-solid fa-image"></i> View Poster
   </button>
   ```
4. Add a standalone `research` News item in `index.html`.

### Adding a Featured Project
1. Place the card inside the appropriate subsection in `#projectsGrid`:
   - **App Development** (top subsection)
   - **Class Projects** (second subsection)
2. Set `data-cat` to one or more space-separated tags from `rl`, `data`, `app` so `#projFilterBar` filters it (and automatically hides empty subsections).
3. Use `<h4>` for project card titles inside subsections.

---

## Skill 4: Log a New Long-Distance Race (`running.html`)

1. **Table Row (`#raceTableBody`)**: Insert a new `<tr>` at the top (newest first) and renumber `#01`, `#02`, … down the table.
   - `data-race-type`: `full`, `half`, or `relay`.
   - Distance badge class: `dive-badge race-full` (Full), `dive-badge` (Half), or `dive-badge race-relay` (Relay).
   - Add `<span class="pr-tag">PR</span>` beside the finish time if it is a new personal best (and move it off the previous PR).
2. **Filter Count**: Update `All (N)` in `#raceFilterBar`.
3. **Hero Stats & Goals**: Update the Full Marathon count / PR / Half PR cards (and mark a 2027 goal achieved when hit!).
4. **Full Marathon Splits (`#splits`)**: If splits are recorded for a Full Marathon, add a pacing card inside `.awards-grid`.
5. **Race Photos (`#race-photos`)**: If an Instagram post exists, add a new `.ig-embed-card` at the top of `.ig-grid`.
6. **Cross-Page Sync**: Add a standalone `hobby` News item in `index.html` (and update `hobby.html` highlights if it's a new PR or podium).

---

## Skill 5: Log a New Scuba Dive or Certification (`diving.html`)

### Decode an Instagram Post Date Locally (No Network Scraping)
Instagram `/p/<shortcode>/` codes encode the UTC timestamp in base64 Snowflake format:
```powershell
$alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
$code = 'CiLLHa-LDVd'
[uint64]$id = 0
foreach ($ch in $code.ToCharArray()) { $id = ($id * 64) + $alpha.IndexOf($ch) }
$dt = [DateTimeOffset]::FromUnixTimeMilliseconds([int64](($id -shr 23) + 1314220021721)).UtcDateTime
$dt.ToString('MMM yyyy')
```

### Adding the Entry
1. Insert a new `<tr>` into the dive table in `diving.html` in newest-first order and renumber `#01`, `#02`, … cleanly (keep `.ig-embed-head` log numbers synced with the table!).
   - Badge classes: `dive-badge` (IG Dive Post), `dive-badge highlight` (IG Highlight), `dive-badge cert` (Certification).
2. For an Instagram post, add an `.ig-embed-card` in `.ig-grid` using the official embed blockquote (`data-instgrm-permalink="https://www.instagram.com/p/<CODE>/?utm_source=ig_embed"`).
3. For an Instagram Story Highlight, link out with a button (Story Highlights cannot be embedded).
4. Add a standalone `hobby` News item in `index.html`. If it's a new certification, also increment `3× PADI & NAUI Dive Certs` in `index.html`, update `hobby.html`, `diving.html` hero copy, `index.html#awards`, and `js/scripts.js` (`initMonkieEasterEgg`).

---

## Skill 6: Create a New Independent Hobby Subpage (e.g., `bouldering.html`)

When breaking out another hobby (like Bouldering) into its own page:
1. Copy `diving.html` as the starting boilerplate so it inherits:
   - The `<head>` fonts, icons, `css/styles.css`, and the **inline theme preloader script**.
   - The exact 4-item navbar (`About`, `Experience & Education`, `Project & Research`, `Hobby` with `Hobby` marked `active`).
   - The `.page-hero` with the `← Back to Hobbies & Adventures` link (`href="hobby.html"`).
   - Shared `footer`, `#toast`, and `<script src="js/scripts.js"></script>`.
2. On `hobby.html`, wrap the hobby card's `<h2 class="hobby-title">` text in `<a href="bouldering.html" ...>` with the external-arrow icon and add a matching `.chip-link` button in `.action-links`.
3. Add the new filename to the `$pages` array in Skill 1's verification script.

---

## Skill 7: Update Experience, Education, Skills, or CV PDF

- **Replace CV PDF**: Overwrite `assets/documents/JiaLinHau_CV.pdf` keeping the exact same filename so both `experience.html` and `research.html` (Preview modal + Download button) stay automatically linked.
- **Add a Skill/Tool**: Add a `<span class="tech-chip"><i class="..."></i> Name</span>` inside the first `.skill-panel` in `experience.html#skills`.
- **Add Work or Education**: Insert a new `.timeline-item.reveal` at the top of the corresponding `.timeline` in `experience.html#experience`, and add a standalone `experience` News item in `index.html`. (Keep `#earlierWork` items without `.reveal` so toggling works immediately.)

---

## Skill 8: Update Google Scholar Citation Metrics

### Automatic (GitHub Actions)
- `.github/workflows/update-scholar.yml` runs every Sunday at 06:00 UTC and commits updated counts to `assets/data/scholar.json`.
- To trigger immediately: open the repo on GitHub → **Actions** → **Update Google Scholar Citations** → **Run workflow**.

### Manual / Local Update
1. Run locally (requires `pip install scholarly`):
   ```powershell
   python scripts/update_scholar.py
   ```
   Or edit `assets/data/scholar.json` directly with the latest `citations`, `h_index`, `i10_index`, and `updated_at`.
2. Optionally sync the static HTML fallback numbers in `index.html` (`#scholarPillCount`, `#scholarCitations`, `#scholarSubLabel`) so `file://` offline previews show the latest number too.

---

## Skill 9: Add or Update Music Tracks (`assets/music/`)

1. Always use compressed `.mp3` files (never raw `.wav` files, which quickly push the repo past GitHub Pages' 1 GB limit).
2. Give every file in `assets/music/` a unique, clean title (no `(1)` / `(2)` duplicate suffixes), e.g., `Midnight Courtyard Bells.mp3`.
3. Add or update the track name (without `.mp3`) in the `TRACKS` array inside `initMusicPlayer()` in `js/scripts.js`.
4. Verify every entry in `TRACKS` matches an exact file in `assets/music/` (case-sensitive on GitHub Pages Linux servers!):
   ```powershell
   $js = Get-Content -Raw js\scripts.js
   $block = [regex]::Match($js, 'const TRACKS = \[(.*?)\];', 'Singleline').Groups[1].Value
   $tracks = [regex]::Matches($block, "'([^']+)'") | ForEach-Object { $_.Groups[1].Value }
   $missing = $tracks | Where-Object { -not (Test-Path -LiteralPath "assets\music\$_.mp3") }
   Write-Output "Tracks: $($tracks.Count) | Missing: [$($missing -join ', ')]"
   ```

---

## Skill 10: Intervals.icu 2027 Running Auto-Sync Setup

- Pipeline: **Amazfit Bip → Zepp → Intervals.icu (free) → GitHub Actions → `running.html`**.
- Workflow: `.github/workflows/update-intervals.yml` (runs daily at 07:00 UTC + manual **Run workflow**).
- Script: `scripts/update_intervals.py` (pure Python stdlib, writes `assets/data/running_2027.json`).
- Required GitHub Repository Secrets (**Settings → Secrets and variables → Actions**):
  1. `INTERVALS_ATHLETE_ID` (e.g., `i123456` from Intervals.icu → Settings → Developer Settings)
  2. `INTERVALS_API_KEY` (generated in Intervals.icu → Settings → Developer Settings)
