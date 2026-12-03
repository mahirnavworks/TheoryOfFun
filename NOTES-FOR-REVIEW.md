# Notes for review

Overnight, unattended build (2026-12-02). Every call I made without you is listed below, along with what still needs your attention.

## Round 11 (2026-12-02): answers you can see and finish

- **"Your answers"** sits right under the why box and fills in live as the tester types. Every rated emotion gets a card with its score and answer (clamped to two lines), so the tester can read everything back and decide what to change before saving. The selected emotion's card is outlined.
- **Unanswered marker:** rated emotions without text show a dashed card with a yellow dot and *No answer yet · Add why*. Clicking anywhere on a card (the emotion name, the text or the marker) reopens that question with the cursor in the box. The slider rows show the same yellow dot on their speech bubble.
- **Skipping:** answers stay optional ("Optional. Skip any you like."). **Next unanswered →** in the box leaves the current one and jumps to the next rated emotion without an answer. The header counts progress, e.g. *3 of 18 rated emotions answered · the rest are optional*.
- **Call I made:** only rated emotions (plus any unrated one that already has a note) are listed, so the list never asks about emotions the tester left blank as "doesn't apply". With all 18 rated the list is 9 rows of 2 cards on desktop, 1 column on phones.
- New `--warn` yellow colour token for the marker, tuned per theme, distinct from the orange used for shadow emotions.
- **Tests:** 65 checks, all passing on `index.html` and `TheoryOfFun.html`. New checks cover the list filling in as you type, the marker opening the right question, Next unanswered, reopening an answer by name, and the slider-row dots.

## Round 10 (2026-12-02): "why this score?" notes

Your teammate's point: testers aren't always reliable narrators of their own feelings, so let them say *why* they gave each score.
- **Where it lives:** a box directly under the chart, because that is where the tester's eyes are right after rating. It stays hidden until they start rating, then follows the selected emotion and asks *"What made you score Sadness a 10?"* (or notes that the emotion isn't rated yet). It's optional and saves as they type.
- **Keyboard:** typing in the box never changes scores (digits and arrows go into the text). <kbd>Esc</kbd> hands the keyboard back to the chart.
- **Slider rows:** each has a small speech-bubble button that opens the same box for that emotion. It turns solid once a note exists, so you can see at a glance which scores are explained.
- **Captured everywhere the playtest goes:** saved playtests, the exported/copied PNG (a "Why these scores" section in two columns; the card grows taller as needed and stays 1200×1400 with no notes), JSON export/import, share links, the chart tooltip, and a "Why they scored it" list under **Saved & compare** grouping every overlaid tester's reason per emotion.
- **Calls I made:**
  - Clearing a rating keeps its note, since the tester may re-rate. **Reset** clears notes along with ratings, and Undo brings them back.
  - Up to 1,000 characters per note. Share links carry the first 280 characters of each note to keep links pasteable. Discord's 2,000-character message limit can still be exceeded by a playtest with many long notes; use Download .json for those.
  - The PNG shows up to 8 lines per note, then "…". The general Notes field on the PNG now wraps over several lines instead of being cut to one.
  - I didn't add a research citation for the unreliable-self-report rationale, because I didn't look one up and check it this round. The README labels the feature a design choice.
- **Fixed in passing:** a stray control character had replaced the ◆ in one CSS rule (`.chip.shadow::after`, used by the model dialog). It is ◆ again.
- **Tests:** 59 checks, all passing on both `index.html` and `TheoryOfFun.html`. They now cover the prompt appearing, typing (digits go into the note), Esc, switching emotions, save/reload, the compare list, Reset/Undo, the PNG growing, JSON round trip and share link.

## Round 3 (2026-12-02): logo and 0 ratings

- **Monkey Studios logo** is in the header (top right) and the footer ("Made by"), and links to https://monkeystudios.io in a new tab.
  - **That site isn't up yet**, so the link will fail until it is.
  - The image is your attached logo, cropped and with the black background made transparent: `assets/monkey-studios-logo.png`, 2.5 KB.
  - It shows cream on the dark theme. On the light theme a CSS filter darkens it, because cream on white is invisible.
  - The header copy hides at phone width; the footer copy stays.
  - The single-file `TheoryOfFun.html` inlines the logo as a data URI, so it still has no external files.
  - I did **not** put the logo on exported PNGs, since you didn't ask. It's easy to add if you want the branding on shared images.
- **Ratings now go down to 0.**
  - You can drag a point into the centre, and sliders start at 0.
  - **0 means "felt not at all". Blank still means "doesn't apply" and doesn't count** toward averages or the target match.
  - Several 0s sit at the centre, so a drag that starts there waits until you move about 16 px, then locks onto the axis you're pulling toward.
  - Keyboard: <kbd>0</kbd> now sets 0 (it used to mean 10). Type <kbd>1</kbd> then <kbd>0</kbd> quickly for 10, and <kbd>↑</kbd>/<kbd>↓</kbd> nudge the value. Left/right still pick the axis.
  - Target match is now scaled over 10 points instead of 9.
  - Imports accept 0, so old files still load unchanged.

## Round 9 (2026-12-02): stale files after a deploy

- **You still saw sliders at 5 because your browser was running a cached copy.** A fresh browser on the live site gets 0 for every slider (checked by dumping the live page's DOM in a new Edge profile). GitHub Pages tells browsers to cache files for 10 minutes. Reloading fetched the new `index.html` but reused the old `app.js`.
- **The fix is cache-busting.** `tools/build-single-file.mjs` now stamps every CSS/JS link in `index.html` with a hash of that file's contents (`js/app.js?v=26a0cad665`). Whenever a file changes, its URL changes, so a reload always fetches it. CI fails if the stamps are stale.
- **One-time step for you:** press **Ctrl+F5** on the site once to drop the old copy. Future deploys won't need that.

## Round 8 (2026-12-02): keys from anywhere, sliders rest at 0

- **0–9, Del/Backspace and Enter now work from anywhere, like ←/→.** In round 5 they only worked with the chart or a slider focused.
  - **Still skipped** while typing in a text box, the date field, a dropdown, Notes, or the outcome sliders.
  - **Enter** keeps its normal meaning when a button or link has focus.
  - **↑/↓** still need the chart or an emotion slider focused, so they don't hijack page scrolling.
- **The keyboard controls are back in a visible line under the chart.** It replaces the hover-only "Keyboard shortcuts" tip.
- **Unrated sliders rest at 0 on the far left** (previously the middle, 5), including after Reset. They stay dimmed with "–" until rated. Clicking the thumb of an unrated slider without moving it rates it 0.
- **Tests:** 48 checks. They now include real digit and Del presses while a button has focus, digits typed into Notes not touching the chart, and sliders at 0 after Reset.

## Round 7 (2026-12-02): transparent logo

- **The header now uses the transparent-background logo you sent** (`images/3.png` from the chat), cropped to the artwork, **with no tile, rounded corners or outline**. Height is 52 px, or 42 px on phones.
- **The logo's title and frame are cream, which disappears on a white background.** So there are two copies, chosen by the current theme: the original cream on the dark theme (`assets/monkey-studios-mark.png`), and a light-theme copy with only the cream pixels turned dark ink (`assets/monkey-studios-mark-ink.png`). The monkey itself is unchanged in both.
- **The favicon** is the transparent logo, centred on a 64 px transparent square.
- The single-file download grows to about 315 KB because it inlines both logo versions.

## Round 6 (2026-12-02): Reset button and full logo

- **Reset** (chart toolbar, next to Edit target) clears all ratings, the outcomes, ticked overlays, the average overlay and any shared-link overlay.
  - **With No target** you get a blank slate. **With a target selected**, the dashed target outline stays.
  - It also exits target-editing mode and unloads a loaded playtest. **Saved playtests are never changed.**
  - Game, build, tester, date and notes are kept, because they describe the session, not the chart. "New / clear" in the Rate panel is still there for starting the next tester.
  - Instead of an "are you sure?" dialog, a toast offers **Undo** for 6 seconds. One click is faster, and nothing is lost.
  - "Reset everything back to zero" is implemented as **blank** (not rated), not 0s. The chart looks the same, but blank axes don't count toward the target match or averages, while 0 would mean "felt not at all" on every axis. Tell me if you meant literal 0s.
- **Full Monkey Studios logo** replaces the blue pentagon in the header, and it also links to monkeystudios.io.
  - The image arrived only in chat, not as a file, so I used **`OneDrive\Desktop\MonkeyStudiosFull.png`**, which matches it (same image, 1254×1254). From it I made `assets/monkey-studios-mark.png` (192 px, for the header at 46 px, sharp on high-DPI screens) and `assets/favicon-64.png` (the browser-tab icon). The originals are untouched.
  - The logo keeps its black background (the art relies on it) and shows as a rounded tile in both themes.
  - **I removed the wordmark from the top-right of the header,** because the full logo now sits top-left and already says Monkey Studios. Two logos in one bar read as clutter. The wordmark stays in the footer ("Made by"). Easy to bring back if you want it.
  - The browser-tab icon at 16–32 px is the whole logo, so the text is unreadable at that size. A crop of just the monkey's face would read better. I didn't crop your logo without asking.
- **Tests:** 44 checks, adding Reset with a target, Undo, Reset with no target, and the logo, links and favicon loading.

## Round 5 (2026-12-02): arrow keys everywhere, clock-hand axis

- **←/→ now move the selected axis from anywhere on the page.** Before, they only worked while the chart had focus, so clicking elsewhere broke them.
  - **Exceptions, so typing still works:** text boxes, the date field, dropdowns, Notes, and the two outcome sliders keep their normal arrow-key behaviour.
  - **On an emotion slider,** ←/→ move to the next or previous emotion's slider instead of changing the value, and ↑/↓ change the value. That matches the chart.
  - **With an emotion guide open,** ←/→ flip through the emotions.
- **↑/↓, digits, Del and Enter still need the chart or an emotion slider to have focus.** Making ↑/↓ global would break page scrolling, and global digits could change a rating by accident.
- **The selected axis is drawn as a single radius from the centre to its pill, like a clock hand,** instead of highlighting the whole line through the centre. It's neutral ink, not the playtest's blue, so it doesn't read as part of a shape.
- **Tests:** 41 checks. They now include real key presses while a button has focus, with nothing focused, while typing in Notes, and on a slider.

## Round 4 (2026-12-02): less clutter under the chart

- **Emotion names around the chart are now pill-shaped buttons**, in the same style as the old chips. They highlight on hover, and clicking one opens its guide. Shadow emotions get a warm outline and ◆.
- **Removed the row of emotion buttons under the chart**, since the pills replace it.
- **"On the chart" and "How to read it" are merged into one legend row:** the series drawn, the shadow-emotion key, and a "How to read the chart" link that opens the model dialog, which already explains rings, opposite pairs and arcs.
- **Help text is one short line.** Keyboard shortcuts are behind a "Keyboard shortcuts" hover tip.
- **Less noise around the chart:**
  - no "–" under unrated pills;
  - the target-match box only appears once there's something to compare;
  - no axis is highlighted until you interact with one.
- **Label room is measured from the real pill sizes** at every screen size and in the export, so no pill gets clipped.

## Round 2 (2026-12-02): schadenfreude, revenge and rage, plus polish

**Your question:** does it make sense to fold schadenfreude into Rivalry, given that competing isn't the same as enjoying an opponent's suffering, or the satisfaction of revenge? And is the satisfaction of rage covered?

**Answer: no, it didn't make sense, and the research backs your objection.** What changed:

- **Schadenfreude has three forms** (Wang, Lilienfeld & Rochat 2019; Smith et al. 2009): justice (the misfortune is deserved), rivalry (a rival's failure is your gain), and aggression (pleasure in suffering for its own sake). Only one of them is about competition.
- **Revenge is a distinct, active pleasure.** Punishing people who broke trust engages reward areas (de Quervain 2004), and revenge can repair mood (Chester & DeWall 2017). It satisfies mainly when the offender understands it's payback (Gollwitzer, Meder & Schmitt 2011). People overpredict how good it will feel, and it can prolong rumination (Carlsmith, Wilson & Gilbert 2008).
- **Anger** is approach-motivated (Carver & Harmon-Jones 2009) and is sometimes *chosen* before a confrontation (Tamir et al. 2008). Venting doesn't drain it (Bushman 2002), and gamer "rage" is frustration-driven loss of control (Moreau et al. 2024).
- **So I added a third setup→payoff arc: Anger ◆ ↔ Payback** (revenge, comeuppance, schadenfreude, gloating).
  - The model is now **18 axes in 9 pairs**.
  - Rivalry is narrowed to the contest itself (competition, one-upmanship, bragging rights). Its evidence now cites Sepehr & Head (2018), which links perceived competitiveness to flow and satisfaction.
  - Anger sits between Frustration and Rivalry, and Payback between Fiero and Connection, so the three shadow emotions form one continuous band with their three payoffs directly across.
  - Frustration's definition now says when frustration has become anger: once the player blames someone, not the difficulty.
- **Decision: I added axes instead of keeping 16 and squeezing.** I couldn't find a defensible pair to remove. The cost is two more sliders, about 10 more seconds per rating.
- **Old data stays compatible.** v1 playtests load with Anger and Payback blank. Targets made from presets get the new axes filled in from the same preset, and custom targets are left alone. Rivalry ratings made under v1 may include some schadenfreude, and the README says so.
- **New preset:** "Revenge story / action". It's an illustrative guess, like the others.
- **Evidence gap (flagged in the app):** I found almost no game-design research on revenge or schadenfreude as design goals. The Payback levers are extrapolated from social psychology. Griefing research (Paul, Bowman & Banks 2015) is cited as a caution for multiplayer.

**Polish in this round**
- **Copy link** (chart toolbar, and in Share data): copies a link to the hosted app with the current playtest and the game's target packed after the `#`, which browsers never send to the server. Opening the link shows the playtest as a dotted overlay with **Add to my playtests**. A typical link is about 900 characters, well under Discord's 2,000 limit.
- **GitHub Pages:** you enabled it as "Deploy from a branch", which works with no build. That made my Actions deploy workflow redundant, and it would have failed on every push, so I **replaced it** with `.github/workflows/check.yml`. The new workflow checks that scripts parse, that every source the model cites exists, and that `TheoryOfFun.html` matches its sources. I also added `.nojekyll` so Pages serves the files as-is, without Jekyll processing.
- **The single-file generator** now normalises line endings, so its output is identical on Windows and in CI.
- **Tests:** e2e is now 30 checks, adding the share link round trip and migration of v1 data.

## Needs your action

1. ~~Turn on GitHub Pages~~: done by you, and the site is live at https://mahirnavworks.github.io/TheoryOfFun/.
2. **Repository moved to mahirnavworks (round 12).** Every link now points to `mahirnavworks.github.io/TheoryOfFun/` and `github.com/mahirnavworks/TheoryOfFun`: README, footer, the share-link base URL in `js/app.js`, and the single-file build. I checked that the new Pages address serves the app and that the old one returns 404. Two side effects of the move: share links made before it point to the old address and no longer open, and playtests saved on the old hosted site are in that site's browser storage, so they don't appear on the new one. The README says so. Recovering that data would mean serving a page at `mahirnav.github.io/TheoryOfFun/` again, for example from a `mahirnav/mahirnav.github.io` repo, then exporting the data. I haven't done that.
3. **Pick a license** if you want other devs to reuse or fork this.
4. Try **Copy image** and **Copy link**, then paste into Discord once. I verified the clipboard contents, not Discord itself.

## What was verified, and how

`tests/e2e.mjs` drives real Microsoft Edge on this PC through the DevTools protocol, with no npm packages. Final runs:

- `index.html` opened from `file://`, the way the README says (double-click), headless: **65/65 checks passed** (round 11).
- `TheoryOfFun.html` (the single-file download), headless: **65/65 passed** (round 11).
- `index.html` in a **visible** Edge window (`--headed`): **48/48 passed** (round 8; not re-run in round 10). Afterwards, PowerShell `Get-Clipboard -Format Image` returned a **1200×1400 image**. The real Windows clipboard received the chart from a `file://` page.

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
- **Opposing pairs.** Version 1 had 16 axes in 8 pairs, mirroring Ekman's count; round 2 raised it to 18 axes in 9 pairs. Either way, "opposites across" is structural: axis *i* is always opposite axis *i + N/2*, and the code checks this when it loads.
- **Negative emotions** (your main open question): Tension, Frustration and Sadness are **first-class axes** marked as "shadow emotions" (◆ and a warm band on the outer ring). Their payoffs sit **directly across** (Tension↔Relief, Frustration↔Fiero), plus a **per-game target shape** with a match score, because research shows more fear isn't always more fun (inverted-U, Andersen et al. 2020). I rejected a separate ring: it would put negative emotions on another scale and hide the setup→payoff relationship. The full reasoning is in README §3.
- **Pair kinds are labelled honestly.** There are 2 "arc" pairs (setup→payoff), 3 "spectrum" pairs and 3 "design trade-off" pairs. The trade-off pairings (Meaning–Sensation, Wonder–Agency, Curiosity–Mastery) are **my synthesis, not a research finding**, and the app says so.
- **Ekman changes:**
  - Cut: taste and smell, and ecstasy (no game-specific evidence that separates it from other axes).
  - Merged: sight, sound and touch into Sensation; naches and gratitude into Connection; elevation into Meaning; contentment into Calm. Schadenfreude was folded into Rivalry in v1, but has its own axis, Payback, since round 2.
  - Added from games research: Tension, Frustration, Sadness, Curiosity, Mastery, Agency, Rivalry and Meaning.
- **Overall fun** and **Absorption (flow/immersion)** are optional ratings kept **off** the radar. Enjoyment is the overall valence (Mekler et al. 2014), and absorption is an attention state, not an emotion.
- **Target presets** (Cozy, Horror, Hard action, Party, Narrative, Sandbox) are **my illustrative guesses**, labelled that way in the app and README.
- **Ratings are 0–10 or blank** ("doesn't apply"). They were 1–10 until round 3. A blank axis is drawn at the centre with a hollow marker. Single-item ratings are **not psychometrically validated**, and the README says to use the PXI if you need research-grade numbers.

**App**
- **Plain HTML/CSS/JS with no build or framework.** It uses classic `<script>` tags rather than ES modules, because modules don't load from `file://`.
- **One Canvas 2D renderer** for both the screen and the PNG export, so the shared image matches what you saw. The outline is interpolated in polar coordinates, and equal neighbouring values use `ctx.arc`, so all-10s is an exact circle.
- **Added `TheoryOfFun.html`:** a generated single-file bundle. Double-clicking `index.html` from inside an un-extracted ZIP would load without CSS/JS, so a single downloadable file is the most foolproof option for non-developers. Rebuild it with `node tools/build-single-file.mjs` after any edit; CI fails if the committed bundle is stale. **If you edit `js/`, `css/` or `index.html` and forget to rebuild, the two drift apart.**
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
- The v1 deploy workflow failed once, before Pages was enabled. It has since been replaced by a check-only workflow.

## Housekeeping

- Commits are small and descriptive. There was no force-push and no history rewrite.
- After pushing, the PC was set to shut down with `shutdown /s /t 120`, as you asked.
