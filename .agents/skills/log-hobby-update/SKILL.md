---
name: log-hobby-update
description: >-
  Automatically add new diving logs, full/half marathon races, bouldering/rock climbing sends,
  or Instagram highlight posts to Jia Lin Hau's portfolio website. Activate whenever the user
  pastes links or notes with phrases like "Diving Log", "Scuba", "Full Marathon Race",
  "Half Marathon", "Relay", "Running Race", "Bouldering", "Rock climbing send", or asks to
  log a new hobby milestone to the site.
---

# Log Hobby & Milestone Update Skill

Use this skill whenever the user pastes one or more links (Instagram posts/highlights, official race results, YouTube videos) along with a hobby/milestone keyword so their entry is added cleanly to the right page(s) and `index.html` News feed.

---

## 1. Trigger Routing Table

| User Keywords | Target Page(s) | News Category (`index.html#news`) |
| :--- | :--- | :--- |
| `Diving Log`, `Scuba`, `Dive`, `PADI`, `NAUI` | `diving.html` (+ `hobby.html` & `index.html#awards` if new certification) | `hobby` (Emerald) |
| `Full Marathon`, `Half Marathon`, `Marathon Relay`, `10K`, `Race` | `running.html` (+ `hobby.html` if new PB or podium) | `hobby` (Emerald) |
| `Bouldering`, `Rock climbing`, `Send`, `V-grade` (`V3`–`V8`, etc.) | `bouldering.html` (auto-create on first send!) + `hobby.html` | `hobby` (Emerald) |
| `Paper`, `Publication`, `Preprint`, `Project` | `research.html` | `research` (Purple) |

---

## 2. Strict Site Rules (Always Enforce)

1. **Name**: Always `Jia Lin Hau` (never hyphenated `Jia-Lin`).
2. **No Behind-the-Scenes Copy**: Never write technical plumbing or developer notes in visible HTML (no "Auto-synced via GitHub Actions", no "Instagram does not allow embedding...", no "Default Off").
3. **Newest First**: All log tables (`diving.html`, `running.html`, `bouldering.html`, `index.html#news`) are sorted **newest first**, with `#01` at the top. Renumber rows cleanly after inserting.
4. **Never Consolidate News**: Every single race, dive trip, certification, or climbing send gets its own standalone `.news-item` inside `#newsList` in `index.html`.
   - `2025` and newer: visible by default (no `data-news-archive`).
   - Pre-2025: add `data-news-archive="true"`.
5. **Instagram Shortcode Date Decoder**: If the user pastes an Instagram `/p/<CODE>/` URL without a date, decode its exact UTC Month/Year locally (no network call needed):
   ```powershell
   $alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
   $code = 'REPLACE_WITH_CODE'
   [uint64]$id = 0
   foreach ($ch in $code.ToCharArray()) { $id = ($id * 64) + $alpha.IndexOf($ch) }
   [DateTimeOffset]::FromUnixTimeMilliseconds([int64](($id -shr 23) + 1314220021721)).UtcDateTime.ToString('MMM yyyy')
   ```
6. **Instagram Embeds vs. Highlights**:
   - `/p/<CODE>/` posts → add an `.ig-embed-card` with `<blockquote class="instagram-media" data-instgrm-captioned data-instgrm-permalink="https://www.instagram.com/p/<CODE>/?utm_source=ig_embed" data-instgrm-version="14">`.
   - `/stories/highlights/<ID>/` → link directly with a button/banner (Story Highlights cannot be embedded).

---

## 3. Procedure by Type

### A. Diving Log (`diving.html`)
1. Insert a new `<tr>` in `diving.html` in newest-first order (`#01` at top) and renumber rows `#01..#N`.
   - Badge classes: `dive-badge` (IG Dive Post), `dive-badge highlight` (IG Highlight), `dive-badge cert` (Certification).
2. If an Instagram `/p/<CODE>/` link is given, add an `.ig-embed-card` at the top of `.ig-grid` in `diving.html` and keep all `Log #XX` card labels synced with the table numbers.
3. If it is a new certification:
   - Update the cert count & list on `index.html` (`3×` → `4×`, Awards card), `hobby.html`, `diving.html` hero, and `js/scripts.js` (`initMonkieEasterEgg`).
4. Add a standalone `hobby` `.news-item` in `index.html#news` linking to `diving.html`.

### B. Running Race (`running.html`)
1. Insert a new `<tr data-race-type="full|half|relay">` at the top of `#raceTableBody` (newest first) and renumber `#01..#N`.
   - Badge classes: `dive-badge race-full` (Full Marathon), `dive-badge` (Half Marathon), `dive-badge race-relay` (Marathon Relay).
   - Include official Result link (`<i class="fa-solid fa-stopwatch"></i> Result`) and Instagram/social Post link if provided.
   - Format splits inside `<div class="split-pills"><span class="split-pill">10K: ...</span></div>`.
2. Update `All (N)` in `#raceFilterBar`.
3. Update Hero Stats if applicable:
   - Increment `Recorded Full Marathons` if it's a Full Marathon.
   - If it beats the current Full PR (`3:50:02`) or Half PR (`1:33:35`), update the hero stat card, move `<span class="pr-tag">PR</span>` to the new race, and update the `PB` widget (`10K` / `21K` / `42K`) on `hobby.html`.
   - If it achieves a **2027 Goal** (Sub 3:30 Full or Sub 1:30 Half), highlight that goal badge as achieved!
4. If Full Marathon splits were provided, add a new pacing card at the front of `#splits .awards-grid`.
5. If an Instagram post URL was provided, add an `.ig-embed-card` at the top of `#race-photos .ig-grid`.
6. Add a standalone `hobby` `.news-item` in `index.html#news` linking to `running.html` and the official result.

### C. Bouldering / Rock Climbing Send (`bouldering.html`)
1. **First-Time Bootstrap** (if `bouldering.html` does not exist yet):
   - Create `bouldering.html` modeled directly on `diving.html` (same `<head>` with inline theme preloader, exact 4-item navbar `About | Experience & Education | Project & Research | Hobby` with `Hobby` active, header music player `#musicWidget`, `← Back to Hobbies & Adventures` link, footer, `#toast`, `embed.js`, and `js/scripts.js`).
   - Include:
     - **Send Log Table** (newest first: `#`, `Date`, `Grade`, `Problem / Gym`, `Style`, `Video / Post`)
     - **Grade Pyramid** summary cards/bars (counts per V-grade)
     - **Send Videos** `.ig-grid` for embedded Instagram climbing clips
   - On `hobby.html`, link the **Bouldering** `<h2 class="hobby-title">` and add a `.chip-link` button pointing to `bouldering.html`.
   - In `js/scripts.js`, add `'bouldering.html'` alongside `'diving.html'` and `'running.html'` inside `resolveActiveNavFile()` so PJAX soft navigation keeps `Hobby` highlighted.
2. **Subsequent Sends**:
   - Insert the new send at the top of the Send Log table (`#01`), update the Grade Pyramid count, and prepend an `.ig-embed-card` if an Instagram clip URL was provided.
3. Add a standalone `hobby` `.news-item` in `index.html#news` linking to `bouldering.html`.

---

## 4. Verification Before Finishing

Run this quick PowerShell check after editing:
```powershell
$pages = Get-ChildItem -File -Filter "*.html" | Select-Object -ExpandProperty Name
foreach ($p in $pages) {
  $raw = Get-Content -Raw $p
  $hyphen = ([regex]::Matches($raw, 'Jia-Lin')).Count
  $ids = [regex]::Matches($raw, 'id="([^"]+)"') | ForEach-Object { $_.Groups[1].Value }
  $dupIds = $ids | Group-Object | Where-Object { $_.Count -gt 1 } | ForEach-Object { $_.Name }
  Write-Output "$p | Jia-Lin:$hyphen | DupIDs:[$($dupIds -join ',')]"
}
```
Confirm `Jia-Lin:0` and `DupIDs:[]` on every page, then summarize the added entry and ask if the user wants to commit and push to `origin/main` (or commit & push immediately if they already asked).
