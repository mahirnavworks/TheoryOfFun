# Theory of Fun: a playtest instrument for game emotion profiles

**Abstract.** Theory of Fun is a browser tool for rating, during or after a playtest, how strongly a game elicited 18 emotions on a 0–10 scale. Ratings are plotted on a circular radar chart and compared against a per-game target profile and against other playtests. The emotion set adapts Ekman's sixteen enjoyable emotions to games using peer-reviewed player-experience research. It treats unpleasant but sought-after emotions (tension, frustration, anger, sadness) as first-class axes, each positioned opposite its payoff. Each emotion carries a definition, design levers, observable playtest signs and sources. The tool is a design aid, not a validated psychometric instrument (§4).

**Inspired by:** Paul Ekman Group, [*Sixteen Enjoyable Emotions*](https://www.paulekman.com/blog/sixteen-enjoyable-emotions/), the starting point this model adapts to games (§2.4).

**Access:** <https://mahirnavworks.github.io/TheoryOfFun/> · single-file offline copy: [`TheoryOfFun.html`](TheoryOfFun.html) · made by [Monkey Studios](https://monkeystudios.io)

![Figure 1. Radar with a rated playtest, a target profile (dashed) and the Wonder guide open.](docs/screenshots/info-panel.png)
*Figure 1. Rated playtest (solid), target profile (dashed), and the guide panel for Wonder.*

---

## 1. Quick start

No installation, account or developer tools are required. Tested in Microsoft Edge on Windows 11; Chrome uses the same engine. Firefox is untested.

| Method | Steps |
|---|---|
| Hosted (recommended) | Open <https://mahirnavworks.github.io/TheoryOfFun/>. |
| Single file, offline | Open [`TheoryOfFun.html`](TheoryOfFun.html) on GitHub → **Download raw file** (↓) → double-click the downloaded file. |
| Full folder | **Code → Download ZIP** → right-click → **Extract All…** → double-click `index.html`. Opening it from inside the unextracted ZIP loads it without styles or scripts. |

**Moved (December 2026).** The repository now lives at [mahirnavworks/TheoryOfFun](https://github.com/mahirnavworks/TheoryOfFun), and the hosted site moved with it. The old address, `mahirnav.github.io/TheoryOfFun/`, no longer loads. Share links made before the move point there and will not open. To open one, change `mahirnav.github.io` to `mahirnavworks.github.io` in the link. Playtests saved on the old hosted site stay in that site's browser storage and do not appear on the new one.

**Data storage.** Playtests are stored in the local browser only and are never uploaded. The hosted site and a local file keep separate stores, so move data between them with JSON export/import. Clearing browser data deletes the store. Export periodically as a backup.

---

## 2. Model

### 2.1 Axes and geometry

The chart has 18 axes in 9 opposing pairs. The two ends of a pair lie on one diameter, exactly 180° apart. Each axis answers one question: *how strongly did you feel X?*

- **0** means not at all.
- **10** means intensely.
- **Blank** means not applicable (e.g. Rivalry in a solo game). Blank axes are excluded from averages and target matching.

Between axes the outline is interpolated in polar coordinates, so 10 on every axis draws a true circle, not an 18-gon (Figure 2; verified by a pixel test in `tests/e2e.mjs`).

| Pair | Axis A | Axis B | Relation |
|---|---|---|---|
| Energy | Excitement | Calm | spectrum (high vs low arousal; Russell, 1980) |
| Threat arc | **Tension** ◆ | Relief | setup → payoff |
| Challenge arc | **Frustration** ◆ | Fiero | setup → payoff |
| Grudge arc | **Anger** ◆ | Payback | setup → payoff |
| Social stance | Rivalry | Connection | spectrum (against vs with others) |
| Tone | **Sadness** ◆ | Amusement | spectrum (tragic vs comic) |
| Depth vs surface | Meaning | Sensation | design trade-off |
| Who's in charge | Wonder | Agency | design trade-off |
| Unknown vs known | Curiosity | Mastery | design trade-off |

◆ *Shadow emotion*: unpleasant in the moment but potentially a design goal. Marked by a warm band on the outer ring.

![Figure 2. Ratings of 10 on every axis draw a perfect circle.](docs/screenshots/all-tens-circle.png)
*Figure 2. All axes at 10.*

### 2.2 Negative emotions as design material

Evidence that unpleasant emotions contribute to player enjoyment:

- **Sadness.** Players reported enjoying and appreciating sadness in emotionally moving game moments (Bopp, Mekler & Opwis, 2016). Emotional challenge was appreciated more than conventional challenge (Bopp, Opwis & Mekler, 2018; Cole, Cairns & Gillies, 2015).
- **Frustration.** In very hard games, difficulty and avatar death enabled achievement and learning experiences (Petralito et al., 2017). Failure is central to the appeal of games (Juul, 2013).
- **Tension.** Higher suspense raised enjoyment of a shooter (Klimmt et al., 2009). Enjoyment of recreational fear follows an inverted U: moderate fear was most enjoyed (Andersen et al., 2020).
- **Anger.** People sometimes choose to become angry before a confrontation, and the anger improves performance (Tamir, Mitchell & Gross, 2008). Anger is approach-motivated (Carver & Harmon-Jones, 2009). Punishing norm violators engages reward-related brain areas (de Quervain et al., 2004).

Design decisions that follow from this evidence:

1. **Same scale, not a separate ring.** Shadow emotions are rated on the same 0–10 intensity scale as other axes. A separate ring would imply a different scale, frame them as defects, and hide their relationship to their payoffs.
2. **Setup opposite payoff.** Tension faces Relief, Frustration faces Fiero (Lazzaro, 2004, reports fiero following frustration), and Anger faces Payback. Genres built on these arcs (horror, soulslikes, revenge narratives) should stretch along these diameters. An unbalanced arc is diagnostic:
   - tension without relief indicates stress without release;
   - fiero without frustration indicates unearned wins;
   - anger without payback indicates an unresolved grievance, the condition that precedes rage-quitting.
3. **Intensity judged against a target, not maximised.** Given the inverted U above, a full circle is not the goal. Each game has a target profile, and each playtest gets a **target match** score:
   - the score is 100 − (mean absolute difference over axes rated in both) × 10;
   - a 10-point miss on every axis therefore scores 0%;
   - the six preset targets are illustrative starting points written for this tool, not research findings.

**Outcome measures.** *Overall fun* and *Absorption* are rated beside the chart, not on it. Enjoyment is the overall positive appraisal of the experience and can occur without flow (Mekler et al., 2014). Absorption is an attentional state studied as flow and immersion (Csikszentmihalyi, 1990; Jennett et al., 2008; Sweetser & Wyeth, 2005), not an emotion. Keeping both separate lets teams test which profiles testers actually enjoy.

### 2.3 Competition, schadenfreude, revenge and anger

Version 1 merged schadenfreude into Rivalry. Version 2 separates them because the literature distinguishes them:

- **Rivalry** is the drive to outperform others: it concerns the contest itself. Perceived competitiveness predicts flow and satisfaction (Sepehr & Head, 2018), and competition is a classic explanation of game enjoyment (Vorderer, Hartmann & Klimmt, 2003).
- **Schadenfreude** is pleasure at another's misfortune. It has three subforms (Wang, Lilienfeld & Rochat, 2019; Smith et al., 2009):
  - justice-based: the misfortune is deserved;
  - rivalry-based: a rival's loss is one's own gain;
  - aggression-based: pleasure in suffering for its own sake.

  Only the rivalry-based form concerns competition. Deservingness increases schadenfreude (van Dijk et al., 2005), and rival-team failures activate reward areas (Cikara, Botvinick & Fiske, 2011).
- **Revenge** is the active counterpart: the comeuppance is delivered rather than witnessed. It can repair mood (Chester & DeWall, 2017), but it satisfies mainly when the offender understands it as retribution (Gollwitzer, Meder & Schmitt, 2011). Its hedonic payoff is often mispredicted and can prolong rumination (Carlsmith, Wilson & Gilbert, 2008).
- **Anger ("rage")** is approach-motivated and can be instrumentally desired (Carver & Harmon-Jones, 2009; Tamir et al., 2008; Ford & Tamir, 2012). In gamer usage, "rage" also denotes frustration-driven loss of control ending in rage-quitting (Moreau et al., 2024). Competence-thwarting play raises aggressive feelings (Przybylski et al., 2014). Venting does not reduce anger (Bushman, 2002).

**Resulting model: a third arc, Anger ◆ ↔ Payback** (revenge, comeuppance, schadenfreude, gloating).

- **Placement.** Anger sits beside Frustration and Rivalry, from which it often arises; competitiveness, more than violence, raised post-play aggression (Adachi & Willoughby, 2011). Payback sits beside Fiero.
- **Design levers derived from the evidence:**
  - make the grievance personal;
  - make the offender aware of the retribution;
  - frame it as just (a just purpose reduced players' guilt; Hartmann & Vorderer, 2010);
  - give it a decisive end;
  - in multiplayer, limit rewards for aggression-based schadenfreude (griefers enjoy griefing at others' expense; Paul, Bowman & Banks, 2015).
- **Compatibility.** Version 1 data loads unchanged, with Anger and Payback blank, and preset targets gain the new axes automatically. Version 1 Rivalry ratings may include some schadenfreude.

### 2.4 Departures from Ekman's sixteen enjoyable emotions

Ekman's list (Paul Ekman Group, n.d.; Ekman, 2003) describes enjoyable emotions in everyday life. The game-specific changes:

| Ekman | This model | Rationale |
|---|---|---|
| Visual, auditory, tactile pleasure | Merged into **Sensation** (look, sound, game feel) | A single MDA aesthetic (Hunicke et al., 2004); game feel and juiciness are one design area (Swink, 2008; Hicks et al., 2019; Kao et al., 2024); one PXI scale, audiovisual appeal (Vanden Abeele et al., 2020). Hard to rate apart in a playtest. |
| Gustatory, olfactory pleasure | Cut | No channel in standard games. |
| Amusement, excitement, relief, wonder, fiero | Kept | Present in game-specific research (Lazzaro, 2004, 2009; Dormann & Biddle, 2009; Keltner & Haidt, 2003; Possler et al., 2018). |
| Contentment | **Calm** (contentment, relaxation, coziness) | Stress recovery is a major motive for play (Reinecke, 2009); coziness is an emerging aesthetic (Waszkiewicz & Bakun, 2020). |
| Naches, gratitude | Folded into **Connection** | Social bonding; relatedness is a core need (Ryan, Rigby & Przybylski, 2006); cooperation and interdependence increase closeness (Depping & Mandryk, 2017). |
| Schadenfreude | Own axis, **Payback**, including revenge | Distinct from competition (§2.3). |
| Elevation | Folded into **Meaning** | One route to appreciation or eudaimonic response (Haidt, 2003; Algoe & Haidt, 2009; Oliver & Bartsch, 2010; Oliver et al., 2016; Daneels et al., 2021). |
| Ecstasy/bliss | Dropped | Rare; no game research separates it from peak Fiero, Wonder or Absorption. |
| — | Added **Tension, Frustration, Anger, Sadness** | Shadow emotions (§2.2). |
| — | Added **Curiosity, Mastery, Agency** | PXI scales (Vanden Abeele et al., 2020); competence and autonomy in self-determination theory (Ryan et al., 2006; Przybylski, Rigby & Ryan, 2010; Tyack & Mekler, 2020); MDA Discovery and Expression (Hunicke et al., 2004); Lazzaro's Easy Fun. |
| — | Added **Rivalry, Meaning** | Competition and enjoyment (Sepehr & Head, 2018; Vorderer et al., 2003); meaningful play as a distinct outcome (Oliver et al., 2016; Daneels et al., 2021; Cole & Gillies, 2021). |

---

## 3. Procedure

**Before testing.** Enter Game and Build. Choose a target profile: start from a preset (Cozy, Horror, Hard action, Party, Revenge story, Narrative, Sandbox), then adjust it with **Edit target**. Targets are stored per game.

**During testing.** Watch for the signs listed in each emotion's guide (click an emotion name). For example, Tension shows as stillness and nervous laughter, and Fiero as raised arms and turning to share. Record timestamps in Notes.

**After testing.** Enter Tester and Date, then rate each axis. Input methods:

| Input | Effect |
|---|---|
| Drag a point, or click along an axis | Set that axis's value; the centre is 0 |
| Sliders (grouped by pair) | Set the value |
| <kbd>←</kbd>/<kbd>→</kbd> | Select an emotion (shown as a clock hand); works page-wide except in text fields |
| <kbd>0</kbd>–<kbd>9</kbd> | Rate the selected emotion; <kbd>1</kbd> then <kbd>0</kbd> = 10 |
| <kbd>Del</kbd> | Clear the selected emotion |
| <kbd>Enter</kbd> | Open the selected emotion's guide |
| <kbd>↑</kbd>/<kbd>↓</kbd> | Nudge the value (chart or slider focused) |

**Why notes.** Testers do not always report their own feelings accurately (a concern raised in review; no source is cited here). Once rating starts, a box under the chart asks about the selected emotion, e.g. *"What made you score Sadness a 10?"* The tester can describe the moment in their own words. The answer is optional and follows the selected emotion (<kbd>Esc</kbd> returns the keyboard to the chart). Below the box, **Your answers** fills in as the tester types, so they can review everything before saving. Every rated emotion is listed with its answer, or a yellow *No answer yet · Add why* marker if it has none (the matching slider row gets a yellow dot). Clicking an entry, its emotion name or the marker reopens that question. Answers can be skipped; **Next unanswered →** jumps to the next one without an answer. The speech-bubble button on each slider row also opens the box, and turns solid once a note exists. Notes are saved with the playtest; they appear in the exported image, the JSON, share links, the chart tooltip and, per emotion and tester, under **Saved & compare**, so a surprising score can be checked against what the tester actually describes. *(Design choice, not research-derived.)*

Optionally rate Overall fun and Absorption, then **Save playtest**. **Reset** returns the chart to blank (ratings and why notes) and keeps the target profile; it never alters saved playtests, and it can be undone. *Recommended practice (not research-derived):* save an observer rating as a separate playtest, so reported and observed experience can be compared.

**Comparison.** Under **Saved & compare**, overlay up to five playtests. A table shows every axis and the change from the oldest to the newest; **Overlay average** combines testers on one build. Each playtest shows its target match.

![Figure 3. Two builds overlaid against the target profile.](docs/screenshots/compare.png)
*Figure 3. Two builds compared against a target.*

**Sharing.**
- **Copy image** copies a summary card, including the tester's why notes and general notes, to the clipboard (paste with <kbd>Ctrl</kbd>+<kbd>V</kbd>, e.g. into Discord); if the clipboard is blocked, the image downloads instead.
- **Download PNG** saves the same card.
- **Copy link** encodes the current playtest and target in the URL fragment, which is not sent to the server; the recipient can add it with one click.
- **Share data** exports and imports JSON files, and de-duplicates on import.

![Figure 4. Exported summary card.](docs/screenshots/exported-image.png)
*Figure 4. Exported summary card. The card grows to fit the tester's why notes.*

---

## 4. Limitations

- **Not a validated instrument.** Validated scales such as the PXI (Vanden Abeele et al., 2020), PENS (Ryan et al., 2006) and GEQ (IJsselsteijn, de Kort & Poels, 2013) use multiple items per construct. This tool uses single-item ratings for speed and has no psychometric validation. Use the PXI alongside it when publishable measurement is required. The GEQ's proposed 7-factor structure was not supported in a validation study (Law, Brühlmann & Mekler, 2018).
- **Relief.** No peer-reviewed study measuring relief in games was found. The guidance is practitioner knowledge, supported indirectly by Andersen et al. (2020).
- **Revenge and schadenfreude as design goals.** The psychology is well studied, but the game-design guidance is extrapolated from it.
- **Coziness** research is recent, and **humour** design has comparatively little peer-reviewed work.
- **The three design trade-off pairings** (Meaning–Sensation, Wonder–Agency, Curiosity–Mastery) are the author's synthesis. The individual emotions are supported; their pairing is not.

---

## 5. Implementation

Static HTML, CSS and JavaScript with no build step. Plain scripts (not ES modules) keep `file://` working.

| Path | Contents |
|---|---|
| `js/model.js` | Axes, pairs, definitions, levers, signs, evidence notes, outcomes, presets |
| `js/references.js` | Cited sources (each verified to exist) |
| `js/chart.js` | Canvas 2D renderer shared by screen and PNG export |
| `js/app.js` | UI, storage, comparison, export/import |
| `TheoryOfFun.html` | Generated single-file bundle |
| `tools/build-single-file.mjs` | Rebuilds the bundle and the `?v=` cache-busting hashes; run after any edit |
| `tests/e2e.mjs` | End-to-end test driving Edge via DevTools, with no dependencies: `node tests/e2e.mjs <outDir> [--headed] [--page=TheoryOfFun.html]` |
| `.github/workflows/check.yml` | CI: syntax, reference integrity, bundle and stamp freshness. Pages serves `main` directly. |

Data format: `{ format: "theory-of-fun", version: 1, model: "tof-18-v2", axes: [...], games: { "<name>": { target: {axisId: 0-10} } }, playtests: [{ id, game, build, tester, date, notes, ratings: {axisId: 0-10}, outcomes: { enjoyment, absorption }, why: {axisId: "tester's note"} }] }`. `why` is optional; files without it still import.

**Credits.** [Monkey Studios](https://monkeystudios.io). Logo artwork © Monkey Studios; it is not covered by any code license added to this repository.

---

## References

Definitions and guides are paraphrased. Each source was verified: DOIs via OpenAlex/Crossref, books via ISBN records, web sources by retrieval. Claims were checked against abstracts.

- Adachi, P. J. C., & Willoughby, T. (2011). The effect of video game competition and violence on aggressive behavior: Which characteristic has the greatest influence? Psychology of Violence, 1(4), 259-274. [doi:10.1037/a0024908](https://doi.org/10.1037/a0024908) (used for: Rivalry)
- Algoe, S. B., & Haidt, J. (2009). Witnessing excellence in action: The "other-praising" emotions of elevation, gratitude, and admiration. The Journal of Positive Psychology, 4(2), 105-127. [doi:10.1080/17439760802650519](https://doi.org/10.1080/17439760802650519) (used for: Meaning)
- Andersen, M. M., Schjoedt, U., Price, H., Rosas, F. E., Scrivner, C., & Clasen, M. (2020). Playing with fear: A field study in recreational horror. Psychological Science, 31(12), 1497-1510. [doi:10.1177/0956797620972116](https://doi.org/10.1177/0956797620972116) (used for: Tension, Relief)
- Bopp, J. A., Mekler, E. D., & Opwis, K. (2016). Negative emotion, positive experience? Emotionally moving moments in digital games. Proceedings of CHI 2016, 2996-3006. [doi:10.1145/2858036.2858227](https://doi.org/10.1145/2858036.2858227) (used for: Sadness)
- Bopp, J. A., Opwis, K., & Mekler, E. D. (2018). "An odd kind of pleasure": Differentiating emotional challenge in digital games. Proceedings of CHI 2018, 1-12. [doi:10.1145/3173574.3173615](https://doi.org/10.1145/3173574.3173615) (used for: Sadness)
- Bushman, B. J. (2002). Does venting anger feed or extinguish the flame? Catharsis, rumination, distraction, anger, and aggressive responding. Personality and Social Psychology Bulletin, 28(6), 724-731. [doi:10.1177/0146167202289002](https://doi.org/10.1177/0146167202289002) (used for: Anger)
- Carlsmith, K. M., Wilson, T. D., & Gilbert, D. T. (2008). The paradoxical consequences of revenge. Journal of Personality and Social Psychology, 95(6), 1316-1324. [doi:10.1037/a0012165](https://doi.org/10.1037/a0012165) (used for: Payback)
- Carver, C. S., & Harmon-Jones, E. (2009). Anger is an approach-related affect: Evidence and implications. Psychological Bulletin, 135(2), 183-204. [doi:10.1037/a0013965](https://doi.org/10.1037/a0013965) (used for: Anger)
- Chester, D. S., & DeWall, C. N. (2017). Combating the sting of rejection with the pleasure of revenge: A new look at how emotion shapes aggression. Journal of Personality and Social Psychology, 112(3), 413-430. [doi:10.1037/pspi0000080](https://doi.org/10.1037/pspi0000080) (used for: Payback)
- Cikara, M., Botvinick, M. M., & Fiske, S. T. (2011). Us versus them: Social identity shapes neural responses to intergroup competition and harm. Psychological Science, 22(3), 306-313. [doi:10.1177/0956797610397667](https://doi.org/10.1177/0956797610397667) (used for: Payback)
- Cole, T., & Gillies, M. (2021). Thinking and doing: Challenge, agency, and the eudaimonic experience in video games. Games and Culture, 16(2), 187-207. [doi:10.1177/1555412019881536](https://doi.org/10.1177/1555412019881536) (cited in this README)
- Cole, T., Cairns, P., & Gillies, M. (2015). Emotional and functional challenge in core and avant-garde games. Proceedings of CHI PLAY 2015, 121-126. [doi:10.1145/2793107.2793147](https://doi.org/10.1145/2793107.2793147) (used for: Sadness)
- Csikszentmihalyi, M. (1990). Flow: The Psychology of Optimal Experience. Harper & Row. ISBN 978-0-06-016253-5. <https://openlibrary.org/isbn/9780060162535> (used for: Mastery, Absorption)
- Daneels, R., Bowman, N. D., Possler, D., & Mekler, E. D. (2021). The 'eudaimonic experience': A scoping review of the concept in digital games research. Media and Communication, 9(2), 178-190. [doi:10.17645/mac.v9i2.3824](https://doi.org/10.17645/mac.v9i2.3824) (used for: Meaning)
- de Quervain, D. J.-F., Fischbacher, U., Treyer, V., Schellhammer, M., Schnyder, U., Buck, A., & Fehr, E. (2004). The neural basis of altruistic punishment. Science, 305(5688), 1254-1258. [doi:10.1126/science.1100735](https://doi.org/10.1126/science.1100735) (used for: Payback)
- Denisova, A., Cairns, P., Guckelsberger, C., & Zendle, D. (2020). Measuring perceived challenge in digital games: Development & validation of the challenge originating from recent gameplay interaction scale (CORGIS). International Journal of Human-Computer Studies, 137, 102383. [doi:10.1016/j.ijhcs.2019.102383](https://doi.org/10.1016/j.ijhcs.2019.102383) (used for: Frustration)
- Depping, A. E., & Mandryk, R. L. (2017). Cooperation and interdependence: How multiplayer games increase social closeness. Proceedings of CHI PLAY 2017, 449-461. [doi:10.1145/3116595.3116639](https://doi.org/10.1145/3116595.3116639) (used for: Connection)
- Dormann, C., & Biddle, R. (2009). A review of humor for computer games: Play, laugh and more. Simulation & Gaming, 40(6), 802-824. [doi:10.1177/1046878109341390](https://doi.org/10.1177/1046878109341390) (used for: Amusement)
- Ekman, P. (2003). Emotions Revealed: Recognizing Faces and Feelings to Improve Communication and Emotional Life. Times Books. ISBN 978-0-8050-7275-4. <https://openlibrary.org/isbn/9780805072754> (used for: Relief)
- Ford, B. Q., & Tamir, M. (2012). When getting angry is smart: Emotional preferences and emotional intelligence. Emotion, 12(4), 685-689. [doi:10.1037/a0027149](https://doi.org/10.1037/a0027149) (used for: Anger)
- Gilleade, K. M., & Dix, A. (2004). Using frustration in the design of adaptive videogames. Proceedings of ACE 2004, 228-232. [doi:10.1145/1067343.1067372](https://doi.org/10.1145/1067343.1067372) (used for: Frustration)
- Gollwitzer, M., Meder, M., & Schmitt, M. (2011). What gives victims satisfaction when they seek revenge? European Journal of Social Psychology, 41(3), 364-374. [doi:10.1002/ejsp.782](https://doi.org/10.1002/ejsp.782) (used for: Payback)
- Haidt, J. (2003). Elevation and the positive psychology of morality. In C. L. M. Keyes & J. Haidt (Eds.), Flourishing: Positive Psychology and the Life Well-Lived (pp. 275-289). American Psychological Association. [doi:10.1037/10594-012](https://doi.org/10.1037/10594-012) (used for: Meaning)
- Hartmann, T., & Vorderer, P. (2010). It's okay to shoot a character: Moral disengagement in violent video games. Journal of Communication, 60(1), 94-119. [doi:10.1111/j.1460-2466.2009.01459.x](https://doi.org/10.1111/j.1460-2466.2009.01459.x) (used for: Payback)
- Hicks, K., Gerling, K., Dickinson, P., & Vanden Abeele, V. (2019). Juicy game design: Understanding the impact of visual embellishments on player experience. Proceedings of CHI PLAY 2019, 185-197. [doi:10.1145/3311350.3347171](https://doi.org/10.1145/3311350.3347171) (used for: Sensation)
- Hunicke, R., LeBlanc, M., & Zubek, R. (2004). MDA: A formal approach to game design and game research. Proceedings of the AAAI Workshop on Challenges in Game AI (WS-04-04). <https://users.cs.northwestern.edu/~hunicke/MDA.pdf> (used for: Curiosity, Connection, Sensation, Agency)
- IJsselsteijn, W. A., de Kort, Y. A. W., & Poels, K. (2013). The Game Experience Questionnaire. Technische Universiteit Eindhoven. <https://research.tue.nl/en/publications/the-game-experience-questionnaire> (used for: Tension, Mastery, Absorption)
- Jennett, C., Cox, A. L., Cairns, P., Dhoparee, S., Epps, A., Tijs, T., & Walton, A. (2008). Measuring and defining the experience of immersion in games. International Journal of Human-Computer Studies, 66(9), 641-661. [doi:10.1016/j.ijhcs.2008.04.004](https://doi.org/10.1016/j.ijhcs.2008.04.004) (used for: Absorption)
- Juul, J. (2013). The Art of Failure: An Essay on the Pain of Playing Video Games. MIT Press. ISBN 978-0-262-01905-7. <https://mitpress.mit.edu/9780262019057/the-art-of-failure/> (used for: Frustration, Fiero)
- Juul, J., & Begy, J. S. (2016). Good feedback for bad players? A preliminary study of 'juicy' interface feedback. Poster, Proceedings of the First Joint FDG/DiGRA Conference, Dundee. <https://www.jesperjuul.net/text/juiciness.pdf> (used for: Sensation)
- Kao, D., Ballou, N., Gerling, K., Breitsohl, H., & Deterding, S. (2024). How does juicy game feedback motivate? Testing curiosity, competence, and effectance. Proceedings of CHI 2024, 1-16. [doi:10.1145/3613904.3642656](https://doi.org/10.1145/3613904.3642656) (used for: Sensation)
- Keltner, D., & Haidt, J. (2003). Approaching awe, a moral, spiritual, and aesthetic emotion. Cognition and Emotion, 17(2), 297-314. [doi:10.1080/02699930302297](https://doi.org/10.1080/02699930302297) (used for: Wonder)
- Klimmt, C., Hartmann, T., & Frey, A. (2007). Effectance and control as determinants of video game enjoyment. CyberPsychology & Behavior, 10(6), 845-848. [doi:10.1089/cpb.2007.9942](https://doi.org/10.1089/cpb.2007.9942) (used for: Agency)
- Klimmt, C., Rizzo, A., Vorderer, P., Koch, J., & Fischer, T. (2009). Experimental evidence for suspense as determinant of video game enjoyment. CyberPsychology & Behavior, 12(1), 29-31. [doi:10.1089/cpb.2008.0060](https://doi.org/10.1089/cpb.2008.0060) (used for: Tension)
- Law, E. L.-C., Brühlmann, F., & Mekler, E. D. (2018). Systematic review and validation of the Game Experience Questionnaire (GEQ): Implications for citation and reporting practice. Proceedings of CHI PLAY 2018, 257-270. [doi:10.1145/3242671.3242683](https://doi.org/10.1145/3242671.3242683) (cited in this README)
- Lazzaro, N. (2004). Why We Play Games: Four Keys to More Emotion Without Story [White paper]. XEODesign, Inc. (Keys: Hard Fun, Easy Fun, Altered States, The People Factor.) <https://killscreen.com/content/files/xeodesign_whyweplaygames.pdf> (used for: Excitement, Tension, Frustration, Rivalry, Wonder, Curiosity, Relief, Fiero, Payback, Connection, Amusement)
- Lazzaro, N. (2009). Why we play: Affect and the fun of games. In A. Sears & J. A. Jacko (Eds.), Human-Computer Interaction: Designing for Diverse Users and Domains (pp. 173-194). CRC Press. [doi:10.1201/9781420088885-17](https://doi.org/10.1201/9781420088885-17) (cited in this README)
- Loewenstein, G. (1994). The psychology of curiosity: A review and reinterpretation. Psychological Bulletin, 116(1), 75-98. [doi:10.1037/0033-2909.116.1.75](https://doi.org/10.1037/0033-2909.116.1.75) (used for: Curiosity)
- Lynch, T., & Martins, N. (2015). Nothing to fear? An analysis of college students' fear experiences with video games. Journal of Broadcasting & Electronic Media, 59(2), 298-317. [doi:10.1080/08838151.2015.1029128](https://doi.org/10.1080/08838151.2015.1029128) (used for: Tension)
- Mekler, E. D., Bopp, J. A., Tuch, A. N., & Opwis, K. (2014). A systematic review of quantitative studies on the enjoyment of digital entertainment games. Proceedings of CHI 2014, 927-936. [doi:10.1145/2556288.2557078](https://doi.org/10.1145/2556288.2557078) (used for: Overall fun)
- Moreau, A., Bethencourt, A., Payet, V., Turina, M., Moulinard, J., Chabrol, H., & Chauchard, E. (2024). Rage in video gaming, characteristics of loss of control among gamers: A qualitative study. Psychology of Popular Media, 13(3), 331-337. [doi:10.1037/ppm0000481](https://doi.org/10.1037/ppm0000481) (used for: Anger)
- Oliver, M. B., & Bartsch, A. (2010). Appreciation as audience response: Exploring entertainment gratifications beyond hedonism. Human Communication Research, 36(1), 53-81. [doi:10.1111/j.1468-2958.2009.01368.x](https://doi.org/10.1111/j.1468-2958.2009.01368.x) (used for: Meaning)
- Oliver, M. B., Bowman, N. D., Woolley, J. K., Rogers, R., Sherrick, B. I., & Chung, M.-Y. (2016). Video games as meaningful entertainment experiences. Psychology of Popular Media Culture, 5(4), 390-405. [doi:10.1037/ppm0000066](https://doi.org/10.1037/ppm0000066) (used for: Sadness, Meaning, Connection)
- Pallavicini, F., Ferrari, A., & Mantovani, F. (2018). Video games for well-being: A systematic review on the application of computer games for cognitive and emotional training in the adult population. Frontiers in Psychology, 9, 2127. [doi:10.3389/fpsyg.2018.02127](https://doi.org/10.3389/fpsyg.2018.02127) (used for: Calm)
- Paul Ekman Group (n.d.). Sixteen enjoyable emotions [Blog post]. <https://www.paulekman.com/blog/sixteen-enjoyable-emotions/> (used for: Excitement, Wonder, Calm, Relief, Fiero, Payback, Connection, Amusement, Sensation)
- Paul, H. L., Bowman, N. D., & Banks, J. (2015). The enjoyment of griefing in online games. Journal of Gaming & Virtual Worlds, 7(3), 243-258. [doi:10.1386/jgvw.7.3.243_1](https://doi.org/10.1386/jgvw.7.3.243_1) (used for: Payback)
- Petralito, S., Brühlmann, F., Iten, G., Mekler, E. D., & Opwis, K. (2017). A good reason to die: How avatar death and high challenges enable positive experiences. Proceedings of CHI 2017, 5087-5097. [doi:10.1145/3025453.3026047](https://doi.org/10.1145/3025453.3026047) (used for: Frustration, Fiero)
- Piff, P. K., Dietze, P., Feinberg, M., Stancato, D. M., & Keltner, D. (2015). Awe, the small self, and prosocial behavior. Journal of Personality and Social Psychology, 108(6), 883-899. [doi:10.1037/pspi0000018](https://doi.org/10.1037/pspi0000018) (used for: Wonder)
- Poels, K., de Kort, Y., & IJsselsteijn, W. (2007). "It is always a lot of fun!": Exploring dimensions of digital game experience using focus group methodology. Proceedings of Future Play 2007, 83-89. [doi:10.1145/1328202.1328218](https://doi.org/10.1145/1328202.1328218) (used for: Excitement)
- Possler, D., Klimmt, C., & Raney, A. A. (2018). Gaming is awesome! A theoretical model on cognitive demands and the elicitation of awe during video game play. In N. D. Bowman (Ed.), Video Games: A Medium That Demands Our Attention (pp. 74-91). Routledge. [doi:10.4324/9781351235266-5](https://doi.org/10.4324/9781351235266-5) (used for: Wonder)
- Przybylski, A. K., Deci, E. L., Rigby, C. S., & Ryan, R. M. (2014). Competence-impeding electronic games and players' aggressive feelings, thoughts, and behaviors. Journal of Personality and Social Psychology, 106(3), 441-457. [doi:10.1037/a0034820](https://doi.org/10.1037/a0034820) (used for: Anger)
- Przybylski, A. K., Rigby, C. S., & Ryan, R. M. (2010). A motivational model of video game engagement. Review of General Psychology, 14(2), 154-166. [doi:10.1037/a0019440](https://doi.org/10.1037/a0019440) (cited in this README)
- Raney, A. A. (2004). Expanding disposition theory: Reconsidering character liking, moral evaluations, and enjoyment. Communication Theory, 14(4), 348-369. [doi:10.1111/j.1468-2885.2004.tb00319.x](https://doi.org/10.1111/j.1468-2885.2004.tb00319.x) (used for: Payback)
- Reinecke, L. (2009). Games and recovery: The use of video and computer games to recuperate from stress and strain. Journal of Media Psychology, 21(3), 126-142. [doi:10.1027/1864-1105.21.3.126](https://doi.org/10.1027/1864-1105.21.3.126) (used for: Calm)
- Russell, J. A. (1980). A circumplex model of affect. Journal of Personality and Social Psychology, 39(6), 1161-1178. [doi:10.1037/h0077714](https://doi.org/10.1037/h0077714) (used for: Excitement, Calm)
- Ryan, R. M., Rigby, C. S., & Przybylski, A. (2006). The motivational pull of video games: A self-determination theory approach. Motivation and Emotion, 30(4), 344-360. [doi:10.1007/s11031-006-9051-8](https://doi.org/10.1007/s11031-006-9051-8) (used for: Connection, Agency, Mastery)
- Schaekermann, M., Ribeiro, G., Wallner, G., Kriglstein, S., Johnson, D., Drachen, A., Sifa, R., & Nacke, L. E. (2017). Curiously motivated: Profiling curiosity with self-reports and behaviour metrics in the game "Destiny". Proceedings of CHI PLAY 2017, 143-156. [doi:10.1145/3116595.3116603](https://doi.org/10.1145/3116595.3116603) (used for: Curiosity)
- Sepehr, S., & Head, M. (2018). Understanding the role of competition in video gameplay satisfaction. Information & Management, 55(4), 407-421. [doi:10.1016/j.im.2017.09.007](https://doi.org/10.1016/j.im.2017.09.007) (used for: Rivalry)
- Smith, R. H., Powell, C. A. J., Combs, D. J. Y., & Schurtz, D. R. (2009). Exploring the when and why of schadenfreude. Social and Personality Psychology Compass, 3(4), 530-546. [doi:10.1111/j.1751-9004.2009.00181.x](https://doi.org/10.1111/j.1751-9004.2009.00181.x) (used for: Payback)
- Sweetser, P., & Wyeth, P. (2005). GameFlow: A model for evaluating player enjoyment in games. Computers in Entertainment, 3(3), 3. [doi:10.1145/1077246.1077253](https://doi.org/10.1145/1077246.1077253) (used for: Mastery, Absorption)
- Swink, S. (2008). Game Feel: A Game Designer's Guide to Virtual Sensation. Morgan Kaufmann. ISBN 978-0-12-374328-2. <https://openlibrary.org/isbn/9780123743282> (used for: Sensation)
- Tamir, M., Mitchell, C., & Gross, J. J. (2008). Hedonic and instrumental motives in anger regulation. Psychological Science, 19(4), 324-328. [doi:10.1111/j.1467-9280.2008.02088.x](https://doi.org/10.1111/j.1467-9280.2008.02088.x) (used for: Anger)
- To, A., Ali, S., Kaufman, G., & Hammer, J. (2016). Integrating curiosity and uncertainty in game design. Proceedings of DiGRA/FDG 2016. [doi:10.26503/dl.v2016i1.793](https://doi.org/10.26503/dl.v2016i1.793) (used for: Curiosity)
- Tyack, A., & Mekler, E. D. (2020). Self-determination theory in HCI games research: Current uses and open questions. Proceedings of CHI 2020, 1-22. [doi:10.1145/3313831.3376723](https://doi.org/10.1145/3313831.3376723) (cited in this README)
- van Dijk, W. W., Ouwerkerk, J. W., Goslinga, S., & Nieweg, M. (2005). Deservingness and schadenfreude. Cognition and Emotion, 19(6), 933-939. [doi:10.1080/02699930541000066](https://doi.org/10.1080/02699930541000066) (used for: Payback)
- Vanden Abeele, V., Spiel, K., Nacke, L., Johnson, D., & Gerling, K. (2020). Development and validation of the player experience inventory: A scale to measure player experiences at the level of functional and psychosocial consequences. International Journal of Human-Computer Studies, 135, 102370. [doi:10.1016/j.ijhcs.2019.102370](https://doi.org/10.1016/j.ijhcs.2019.102370) (used for: Meaning, Curiosity, Sensation, Agency, Mastery, Absorption)
- Vorderer, P., Hartmann, T., & Klimmt, C. (2003). Explaining the enjoyment of playing video games: The role of competition. In D. Marinelli (Ed.), ICEC 2003: Proceedings of the Second International Conference on Entertainment Computing. Carnegie Mellon University / ACM. <https://madoc.bib.uni-mannheim.de/50124> (used for: Rivalry)
- Wang, S., Lilienfeld, S. O., & Rochat, P. (2019). Schadenfreude deconstructed and reconstructed: A tripartite motivational model. New Ideas in Psychology, 52, 1-11. [doi:10.1016/j.newideapsych.2018.09.002](https://doi.org/10.1016/j.newideapsych.2018.09.002) (used for: Payback)
- Wardrip-Fruin, N., Mateas, M., Dow, S., & Sali, S. (2009). Agency reconsidered. Proceedings of DiGRA 2009: Breaking New Ground. [doi:10.26503/dl.v2009i1.369](https://doi.org/10.26503/dl.v2009i1.369) (used for: Agency)
- Waszkiewicz, A., & Bakun, M. (2020). Towards the aesthetics of cozy video games. Journal of Gaming & Virtual Worlds, 12(3), 225-240. [doi:10.1386/jgvw_00017_1](https://doi.org/10.1386/jgvw_00017_1) (used for: Calm)
