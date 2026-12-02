# Notes for review

Overnight, unattended build (2026-12-02). Every call I made without you is listed below, along with what still needs your attention.

## Needs your action

1. **Turn on GitHub Pages (one setting).** Go to Repo → Settings → Pages → Build and deployment → Source → **GitHub Actions**. Until you do, the `Deploy to GitHub Pages` workflow fails at the `configure-pages` step, and https://mahirnav.github.io/TheoryOfFun/ returns 404 (it did at the time of writing). After switching it on, re-run the workflow from the Actions tab, or push any commit. I didn't change the setting, as instructed.
2. **Pick a license** if you want other devs to reuse or fork this. I didn't add one, because that's your call.
3. Try **Copy image → paste into Discord** yourself once. I verified the image reaches the Windows clipboard (details below), but not the paste into Discord.

## What was verified, and how

`tests/e2e.mjs` drives real Microsoft Edge on this PC through the DevTools protocol, with no npm packages. Final runs:

- `index.html` opened from `file://`, the way the README says (double-click), headless: **26/26 checks passed**.
- `TheoryOfFun.html` (the single-file download), headless: **26/26 passed**.
- `index.html` in a **visible** Edge window (`--headed`): **26/26 passed**. Afterwards, PowerShell `Get-Clipboard -Format Image` returned a **1200×1400 image**. The real Windows clipboard received the chart from a `file://` page.

The checks cover:
- loading;
- the geometry: opposite axes exactly 180° apart, all-10s on one radius, and the all-10s outline a true circle by pixel test (max radial deviation about 1px, 360/360 degrees covered);
- rating by drag, click, slider and keyboard;
- target presets and the match score;
- clicking an emotion name on the chart to open its panel (definition, levers, signs, sources with links);
- saving, then surviving a reload;
- a second playtest, overlaying both, and the comparison table;
- Download PNG;
- Copy image (clipboard or download fallback);
- JSON export, wiping storage, importing the file, and identical ratings, notes and target afterwards;
- de-duplication on re-import;
- no horizontal scroll at phone width;
- no console errors.

Screenshots from the run are in `docs/screenshots/`.

## Decisions made without you

**Emotion model**
- **16 axes in 8 opposing pairs.** This mirrors Ekman's count of 16 and makes "opposites across" structural: axis *i* is always opposite axis *i+8*, and the code checks this when it loads.
- **Negative emotions** (your main open question): Tension, Frustration and Sadness are **first-class axes** marked as "shadow emotions" (◆ and a warm band on the outer ring). Their payoffs sit **directly across** (Tension↔Relief, Frustration↔Fiero), plus a **per-game target shape** with a match score, because research shows more fear isn't always more fun (inverted-U, Andersen et al. 2020). I rejected a separate ring: it would put negative emotions on another scale and hide the setup→payoff relationship. The full reasoning is in README §3.
- **Pair kinds are labelled honestly.** There are 2 "arc" pairs (setup→payoff), 3 "spectrum" pairs and 3 "design trade-off" pairs. The trade-off pairings (Meaning–Sensation, Wonder–Agency, Curiosity–Mastery) are **my synthesis, not a research finding**, and the app says so.
- **Ekman changes:**
  - Cut: taste and smell, and ecstasy (no game-specific evidence that separates it from other axes).
  - Merged: sight, sound and touch into Sensation; naches and gratitude into Connection; schadenfreude into Rivalry; elevation into Meaning; contentment into Calm.
  - Added from games research: Tension, Frustration, Sadness, Curiosity, Mastery, Agency, Rivalry and Meaning.
- **Overall fun** and **Absorption (flow/immersion)** are optional ratings kept **off** the radar. Enjoyment is the overall valence (Mekler et al. 2014), and absorption is an attention state, not an emotion.
- **Target presets** (Cozy, Horror, Hard action, Party, Narrative, Sandbox) are **my illustrative guesses**, labelled that way in the app and README.
- **Ratings are 1–10 or blank** ("doesn't apply"). A blank axis is drawn at the centre with a hollow marker. Single-item ratings are **not psychometrically validated**, and the README says to use the PXI if you need research-grade numbers.

**App**
- **Plain HTML/CSS/JS with no build or framework.** It uses classic `<script>` tags rather than ES modules, because modules don't load from `file://`.
- **One Canvas 2D renderer** for both the screen and the PNG export, so the shared image matches what you saw. The outline is interpolated in polar coordinates, and equal neighbouring values use `ctx.arc`, so all-10s is an exact circle.
- **Added `TheoryOfFun.html`:** a generated single-file bundle. Double-clicking `index.html` from inside an un-extracted ZIP would load without CSS/JS, so a single downloadable file is the most foolproof option for non-developers. Rebuild it with `node tools/build-single-file.mjs` after any edit; the Pages workflow also rebuilds it for the hosted site. **If you edit `js/`, `css/` or `index.html` and forget to rebuild, the two drift apart.**
- **Storage** is browser `localStorage`, with a warning banner if it's blocked. Export/import uses `.json` files or pasted text, so devs can share data over Discord without files.
- **Copy image** uses the async Clipboard API (`ClipboardItem` with a PNG promise). If the browser lacks it or refuses, it downloads the PNG and says so in a toast.
- **Overlays are capped at 5**, each with a categorical colour plus a distinct dash pattern, so identity never relies on colour alone. The colours are the dataviz skill's validated palette, and the dark-mode set passes the validator.
- **Dark theme by default** (follows the OS), with a toggle. The exported image uses the current theme.
- **Phone layout** works with no horizontal scroll, but the chart is small. This is meant as a desktop/laptop tool.

## Sources: caveats

Every citation was checked to exist. DOIs were resolved via OpenAlex/Crossref, books via ISBN records (Open Library), and web sources by loading the URL. Claims were checked against abstracts where available. Specific caveats:
- **Lazzaro (2004)**: the original XEODesign site no longer hosts it. The link goes to a copy on killscreen.com; I couldn't confirm that copy is authorised, so you may prefer to link only the 2009 book chapter (DOI 10.1201/9781420088885-17). In the 2004 paper the four keys are named *Hard Fun, Easy Fun, Altered States, The People Factor*. "Serious Fun" and "People Fun" are later names, so I used the 2004 names.
- **Vorderer, Hartmann & Klimmt (2003)**: the DOI usually given for it (10.1145/958720.958735) does **not** resolve, so I linked the Mannheim university repository record instead. I couldn't access the full text, so the app only says it *examines* competition as an explanation of enjoyment, not what it found.
- **Possler, Klimmt & Raney (2018)**: I only checked the chapter abstract. The app only uses its claim that high task demands can get in the way of awe.
- **Juul (2013)**: MIT Press's page blocks automated fetching, so I verified the book through its ISBN record.
- **Ryan, Rigby & Przybylski (2006)**: page numbers differ between sources (344–360 vs 347–363 in the PDF header). I used the indexed 344–360.
- **Johnson, Gardner & Perry (2018)** (PENS/GEQ validation) was dropped from the references because I couldn't read its findings.
- **Thin evidence**, flagged inside the app: Relief (no direct peer-reviewed game study found), schadenfreude as a design goal, coziness (young literature), and humour design.
- I copied no text from Ekman's site or from papers; all definitions and guides are paraphrased. The Paul Ekman Group diagram is not included.

## Known limitations / open issues

- **Browsers tested: Microsoft Edge only** (Chromium, on Windows 11). Chrome should behave the same. **Firefox wasn't tested.** It supports `ClipboardItem` in recent versions, and if it refuses, the download fallback applies.
- Data lives in one browser's storage. In Chromium, all local `file://` pages share one storage area, so `index.html` and `TheoryOfFun.html` *should* see the same playtests. I didn't test that explicitly.
- The hosted (Pages) site and a local file have **separate** storage. Use JSON export/import to move data between them.
- "Copy data as text" puts the whole export on the clipboard. Discord's 2,000-character message limit means more than about 2 playtests should be shared as a `.json` file instead.
- The first push will trigger a Pages workflow run that fails until Pages is enabled (see "Needs your action").

## Housekeeping

- Commits are small and descriptive. There was no force-push and no history rewrite.
- After pushing, the PC was set to shut down with `shutdown /s /t 120`, as you asked.
