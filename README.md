# Theory of Fun: playtest emotion radar

A small, free tool for indie game developers. During or straight after a playtest, rate how strongly the game made you (or your tester) feel **18 game emotions** from 0 to 10. The ratings are drawn on a circular radar chart. You can save every playtest, overlay playtests to see whether a new build changed how the game *feels*, and share the result as an image or as data.

Every emotion comes with a definition, the design levers that tend to cause it, how to spot it in a playtester, and the published research behind it.

![The radar with a playtest, a cozy target shape and the Wonder info panel open](docs/screenshots/info-panel.png)

---

## 1. Open it (no install)

Pick **one** of these. None needs an installer, an account, or any developer tools.

**A. Use the hosted link (easiest).**
Open **https://mahirnav.github.io/TheoryOfFun/** in Edge or Chrome.

**B. Download one file and double-click it (works offline).**
1. Go to https://github.com/mahirnav/TheoryOfFun and click the file **`TheoryOfFun.html`**.
2. Click the **Download raw file** button (the ↓ arrow, top right of the file view).
3. Double-click the downloaded `TheoryOfFun.html`. It opens in your web browser.

**C. Download the whole folder.**
On the GitHub page click **Code → Download ZIP**, right-click the ZIP and choose **Extract All…**, then double-click **`index.html`** in the extracted folder. Don't double-click it from inside the ZIP without extracting, or the page will appear without its styles and scripts.

**To close it**, just close the browser tab. Nothing keeps running in the background.

**Where is my data?** Saved playtests are stored inside the browser you used, on your PC only. Nothing is uploaded. Open the tool the same way, in the same browser, next time and your playtests will still be there. The hosted link and a downloaded file keep separate lists, so move data between them with export and import. Clearing browser data deletes them, so use **Share data → Download .json** now and then as a backup.

Tested on Windows 11 with Microsoft Edge, both from a double-clicked file and headless (see `tests/e2e.mjs`). Google Chrome uses the same engine. Firefox wasn't tested, though everything except copying an image to the clipboard is standard. If any browser blocks clipboard images, **Copy image** downloads the PNG instead and tells you so.

---

## 2. Using it in a playtest

**Before the session (2 minutes, once per game)**
1. In the **Rate** panel, type the **Game** name and the **Build**.
2. Choose a **Target shape**: the profile you *want* this game to produce. Start from an illustrative preset (Cozy, Horror, Hard action, Party, Narrative, Sandbox), then click **Edit target** and drag the dashed shape until it describes your intent. A cozy game should not aim for maximum Tension. Targets are saved per game.

**During the session**
- Watch for the signs listed in each emotion's panel (click any emotion name). For example, Tension shows as stillness, held breath and nervous laughter, and Fiero as arms in the air and turning to share the moment. Jot timestamps in **Notes**.

**Straight after the session (about 1 minute)**
1. Fill in **Tester** and **Date**.
2. Rate each axis: *"How strongly did you feel ___?"* (0 = not at all, 10 = intensely). **0 and blank are different**: 0 means "this could have happened, and it didn't", while blank means "doesn't apply here", such as Rivalry in a solo game. Only rated axes count toward averages and the target match. You can:
   - drag a point on the chart, or click anywhere along an axis;
   - use the sliders, which are grouped by opposing pair;
   - drag a point all the way into the centre for 0;
   - use the keyboard, from anywhere on the page except while typing in a text box. <kbd>←</kbd>/<kbd>→</kbd> move the selected emotion (shown as a clock hand), <kbd>0</kbd>–<kbd>9</kbd> rate it (type <kbd>1</kbd> then <kbd>0</kbd> for 10), <kbd>Del</kbd> clears it, and <kbd>Enter</kbd> opens its guide. With the chart or a slider focused, <kbd>↑</kbd>/<kbd>↓</kbd> nudge the value. If a guide is open, <kbd>←</kbd>/<kbd>→</kbd> flip through the emotions. The same controls are listed under the chart.
3. Optionally rate **Overall fun** and **Absorption**. These are kept off the chart on purpose (see §3).
4. Press **Save playtest**. The form clears for the next tester but keeps the game and build.

**Reset** (next to Edit target) clears the chart back to a blank slate: every rating, the outcomes, ticked overlays and any shared-link overlay. If the game has a target shape, the target stays. Saved playtests are never touched, and an **Undo** button appears for a few seconds.

> Practical tip, not research-backed: have the tester rate first, then save your own observer rating as a separate playtest with the tester field set to "Observer: <name>". The gap between how a tester *reports* feeling and what you *saw* is often the most useful finding.

**Comparing builds**
Open **Saved & compare** and tick up to five playtests. They're overlaid on the chart in distinct colours and line styles, a side-by-side table shows every axis, and the Δ column shows newest minus oldest. **Overlay average of ticked** draws the average of several testers on one build. Each playtest also shows its **target match** percentage.

![Two builds overlaid against the target](docs/screenshots/compare.png)

**Sharing with other devs**
- **Copy image** copies a clean summary card to the clipboard, so you can press <kbd>Ctrl</kbd>+<kbd>V</kbd> in Discord. **Download PNG** saves the same card as a file.
- **Copy link** copies a link to the hosted app with the current playtest (and the game's target) packed into it, so you can paste it in Discord. Whoever opens it sees your playtest overlaid on their chart and can add it with one click. The data rides after the `#` in the link, which browsers never send to the server.
- **Share data → Download .json** exports the ticked playtests (or all of them) plus the game's target. Another dev loads it under **Share data → Import**, either by dropping the file or by pasting the text from **Copy data as text**. Imported playtests are added next to theirs, and duplicates are skipped.

![The exported image](docs/screenshots/exported-image.png)

---

## 3. The emotion model

### What the chart shows
18 axes arranged as **9 opposing pairs**. Each pair sits on one diameter, so its two ends are directly across from each other (exactly 180°). Rings mark 2, 4, 6, 8 and 10. Between axes, the outline is drawn in polar coordinates, so the radius changes smoothly with the angle. That makes **10 on every axis a perfect circle**, not an 18-sided polygon (verified by a pixel test in `tests/e2e.mjs`).

| Pair | One end | Other end | Kind of pair |
|---|---|---|---|
| Energy | Excitement | Calm | spectrum (high vs low arousal) |
| Threat arc | **Tension** ◆ | Relief | *arc*: setup → payoff |
| Challenge arc | **Frustration** ◆ | Fiero | *arc*: setup → payoff |
| Grudge arc | **Anger** ◆ | Payback | *arc*: setup → payoff |
| Social stance | Rivalry | Connection | spectrum (against vs with others) |
| Tone | **Sadness** ◆ | Amusement | spectrum (tragic vs comic) |
| Depth vs surface | Meaning | Sensation | design trade-off |
| Who's in charge | Wonder | Agency | design trade-off |
| Unknown vs known | Curiosity | Mastery | design trade-off |

◆ = **shadow emotion**: unpleasant in the moment, but something a game may deliberately want. Shadow emotions are marked by a warm band on the outer ring.

![All tens draw a perfect circle](docs/screenshots/all-tens-circle.png)

### Negative emotions that make fun possible (the key design decision)

The research is clear that unpleasant emotions are part of what players enjoy:

- Most players describing emotionally moving game moments said they enjoyed and appreciated the sadness they felt (Bopp, Mekler & Opwis, 2016).
- Emotionally challenging experiences were appreciated *more* than conventional challenge (Bopp, Opwis & Mekler, 2018; see also Cole, Cairns & Gillies, 2015).
- In very hard games, achievement and learning moments were *enabled by* difficulty and avatar death (Petralito et al., 2017). Juul (2013) argues that failure is central to why games matter.
- Raising suspense in a shooter raised enjoyment (Klimmt et al., 2009).
- At a haunted attraction, enjoyment had an **inverted-U** relationship with fear: moderate fear was most enjoyed, not maximum fear (Andersen et al., 2020).
- People sometimes *choose* to get angry before a confrontation, and the anger helps them perform (Tamir, Mitchell & Gross, 2008). Anger is an approach emotion that pushes toward its target (Carver & Harmon-Jones, 2009), and punishing someone who broke trust engages reward-related brain areas (de Quervain et al., 2004).

Several ways to show this were considered: opposing pairs, a separate ring for negative emotions, and reframing the axes as experience qualities. The model combines three of them:

1. **Negative emotions are first-class axes, not a separate ring.** Tension, Frustration, Anger and Sadness are rated on the same 0–10 intensity scale as everything else. A separate ring would put them on a different scale, imply they are defects to minimise, and hide the fact that they *pay off* in positive emotions. They're visually marked as shadow emotions, so nobody mistakes a high rating for a bug.
2. **Setup and payoff sit directly across from each other (opposing pairs).** Tension sits opposite Relief, Frustration opposite Fiero (Lazzaro, 2004, reports fiero arising after frustration), and Anger opposite Payback. A horror game, a soulslike or a revenge story *should* stretch its shape along those diameters, and a lopsided arc is diagnostic. Lots of tension with no relief suggests stress without release. Lots of fiero with no frustration suggests the wins are unearned. Lots of anger with no payback suggests a grudge with nowhere to go, which is when players rage-quit.
3. **The axes are experience qualities, rated by intensity, and judged against a per-game target.** The question is always "how strongly did you feel X?", never "how good was X?". Because the Andersen et al. (2020) inverted-U shows more isn't always better, the tool doesn't treat a full circle as the goal. You set a **target shape** per game and get a **target match** score: 100 minus the mean absolute difference over axes rated in both, scaled so a 10-point miss on every axis would be 0%. The six presets are **my own illustrative starting points, not research findings**.

Finally, **Overall fun** and **Absorption** (flow/immersion) are rated *beside* the chart, not on it. A systematic review describes enjoyment as the overall positive appraisal (valence) of the whole experience and finds it can occur without flow (Mekler et al., 2014). Absorption is a state of attention studied as flow and immersion (Csikszentmihalyi, 1990; Jennett et al., 2008; Sweetser & Wyeth, 2005), not an emotion. Keeping both off the radar lets you learn *which shapes your testers actually enjoy* instead of assuming bigger is better.

### How it differs from Ekman's sixteen enjoyable emotions, and why

Ekman's list (Paul Ekman Group, n.d.; Ekman, 2003) describes enjoyable emotions in everyday life. Games need different things.

| Ekman's emotion | Here | Why |
|---|---|---|
| Visual, auditory, tactile pleasure | Merged into **Sensation** (look, sound and game feel) | MDA lists "Sensation" as one aesthetic (Hunicke et al., 2004). Game feel and juicy feedback are studied as one design area (Swink, 2008; Hicks et al., 2019; Kao et al., 2024), and PXI measures audiovisual appeal as one scale (Vanden Abeele et al., 2020). Three separate axes would be hard to rate apart in a playtest. |
| Gustatory, olfactory pleasure | **Cut** | Standard games have no channel for taste or smell. |
| Amusement, excitement, relief, wonder, fiero | **Kept** | All appear in game-specific research as well (Lazzaro, 2004, later published as a book chapter, Lazzaro, 2009; Dormann & Biddle, 2009; Keltner & Haidt, 2003; Possler et al., 2018). |
| Contentment | **Calm** (contentment, relaxation, coziness) | Recovery from stress is a major reason people play (Reinecke, 2009), and cozy games are an emerging design aesthetic (Waszkiewicz & Bakun, 2020). |
| Naches, gratitude | Folded into **Connection** | Both are social bonding emotions. Relatedness is a core need in games (Ryan, Rigby & Przybylski, 2006), and cooperation and interdependence increase closeness (Depping & Mandryk, 2017). |
| Schadenfreude | Its own axis, **Payback**, widened to include revenge | It is not the same feeling as competing (see the next section). The first version of this tool folded it into Rivalry, and that was a mistake. |
| Elevation | Folded into **Meaning** | Elevation (Haidt, 2003; Algoe & Haidt, 2009) is one route to the broader "appreciation" or eudaimonic response games can produce (Oliver & Bartsch, 2010; Oliver et al., 2016; Daneels et al., 2021). |
| Ecstasy/bliss | **Dropped** | It's a rare, self-transcendent peak. I found no game-specific research separating it from peak Fiero, Wonder or deep absorption, which are covered by those axes and the Absorption outcome. |
| *(not in Ekman)* | **Added: Tension, Frustration, Anger, Sadness** | The shadow emotions that make fun possible (above). |
| *(not in Ekman)* | **Added: Curiosity, Mastery, Agency** | Central in validated player-experience instruments: PXI measures Curiosity, Mastery and Autonomy (Vanden Abeele et al., 2020), and self-determination theory centres competence and autonomy (Ryan et al., 2006; Przybylski, Rigby & Ryan, 2010; reviewed by Tyack & Mekler, 2020). MDA calls them Discovery and Expression (Hunicke et al., 2004), and Lazzaro's Easy Fun centres curiosity. |
| *(not in Ekman)* | **Added: Rivalry, Meaning** | How competitive a game feels strongly predicts flow and satisfaction (Sepehr & Head, 2018). Competition is also a classic explanation of game enjoyment (Vorderer, Hartmann & Klimmt, 2003). Meaningful, reflective experiences are a distinct, well-studied outcome of play (Oliver et al., 2016; Daneels et al., 2021; Cole & Gillies, 2021). |

### Competition, schadenfreude, revenge and rage are different things

Version 1 of this tool folded schadenfreude into Rivalry. A reviewer pushed back: competing is not the same as enjoying your opponent's suffering, and neither is the satisfaction of revenge after being wronged. The research agrees, so version 2 separates them:

- **Rivalry** is the drive to measure yourself against someone and come out ahead. It's about the *contest*.
- **Schadenfreude** is pleasure at someone else's misfortune, and it has distinct forms. A review identifies justice-based schadenfreude (the misfortune is deserved), rivalry-based schadenfreude (a rival's failure is your gain) and aggression-based schadenfreude (pleasure in suffering for its own sake) (Wang, Lilienfeld & Rochat, 2019; see also Smith et al., 2009). Deservingness strongly increases it (van Dijk et al., 2005), and a rival team's failure activates reward areas in sports fans (Cikara, Botvinick & Fiske, 2011). Only one of the three forms is about competition.
- **Revenge** is schadenfreude's active twin: you deliver the comeuppance instead of watching it happen. Punishing people who broke trust engages reward areas (de Quervain et al., 2004), and revenge can repair a bad mood (Chester & DeWall, 2017). The catch is that it satisfies mainly when the offender *understands* it as payback (Gollwitzer, Meder & Schmitt, 2011). People also mispredict how good it will feel, and punishing can keep them ruminating (Carlsmith, Wilson & Gilbert, 2008).
- **"Rage"** is anger. Anger is approach-motivated (Carver & Harmon-Jones, 2009) and can be *wanted* when a confrontation is coming (Tamir et al., 2008; Ford & Tamir, 2012). But gamers also use "rage" for frustration-driven loss of control that ends in rage-quitting (Moreau et al., 2024), and play that thwarts competence raises aggressive feelings (Przybylski et al., 2014). Venting doesn't drain anger, and if anything it feeds it (Bushman, 2002).

So the model now has a third arc: **Anger ◆ ↔ Payback** (revenge, comeuppance, schadenfreude, gloating). The satisfaction of rage being answered is the payoff end of that diameter. Anger sits next to Frustration and Rivalry, because it often grows out of either one (Adachi & Willoughby, 2011, found competitiveness more than violence raised aggression after play). Payback sits next to Fiero, its sibling payoff. The design implications in the app follow from the research:
- make the grievance personal;
- let the offender know it's payback;
- frame it as just (Hartmann & Vorderer, 2010, found fighting for a just purpose reduced players' guilt);
- give it a decisive end;
- in multiplayer, be careful with tools that reward aggression-type schadenfreude. Griefers do enjoy griefing (Paul, Bowman & Banks, 2015), at other players' expense.

![The Payback panel: definition, levers, playtest signs and the arc it closes](docs/screenshots/payback-panel.png)

Saved data from version 1 still loads. Anger and Payback are simply blank on old playtests, and preset targets fill in the new axes automatically. Rivalry ratings made under version 1 may include some schadenfreude, so keep that in mind when comparing across the change.

### Is this a validated questionnaire? No, and that's deliberate.

Validated instruments such as the **PXI** (Vanden Abeele et al., 2020), the **PENS** (Ryan et al., 2006) and the **GEQ** (IJsselsteijn, de Kort & Poels, 2013) use many items per construct and take minutes to complete. That's right for research and too slow to repeat after every playtest. This tool uses **one quick rating per emotion**, which is **not psychometrically validated**. Treat the chart as a structured design conversation and a way to track change across builds, not as a measurement instrument. If you need publishable numbers, run the PXI alongside it. The GEQ in particular should be used with care: a systematic review and validation study found no support for its originally proposed 7-factor structure (Law, Brühlmann & Mekler, 2018).

### Where the evidence is thin
The app says so where it applies:
- **Relief**: I found no peer-reviewed study that measures relief in games directly. Its levers are practitioner knowledge, supported indirectly by the arousal-dynamics findings of Andersen et al. (2020).
- **Revenge and schadenfreude as design goals**: the psychology is well studied, but I found almost no game-design research on them. The Payback levers are extrapolated from that psychology.
- **Coziness**: academic work on it is young.
- **Humour**: there's less recent peer-reviewed design work than for most other axes.
- **The three design trade-off pairs** (Meaning–Sensation, Wonder–Agency, Curiosity–Mastery) are **my own design synthesis**. The research supports each emotion individually, but not their pairing.

---

## 4. Credits

Made by [Monkey Studios](https://monkeystudios.io). The Monkey Studios logo (top left, also the browser-tab icon) and the wordmark in the footer both link there. Logo artwork © Monkey Studios. It isn't covered by any code license added to this repo later.

## 5. For developers

No build step. `index.html` loads plain scripts (not ES modules, so it also works from `file://`):

| File | What it is |
|---|---|
| `js/model.js` | the 18 axes, their pairs, definitions, levers, signs, evidence notes, outcome ratings and target presets |
| `js/references.js` | every cited source (each one checked to exist) |
| `js/chart.js` | the Canvas 2D radar renderer, shared by the screen and the PNG export |
| `js/app.js` | UI, local storage, compare, export and import |
| `TheoryOfFun.html` | **generated** single-file bundle. After editing anything, run `node tools/build-single-file.mjs`: it rebuilds this file and re-stamps the `?v=` cache-busting hashes on the CSS/JS links in `index.html` |
| `tests/e2e.mjs` | end-to-end test that drives real Edge through the DevTools protocol, with no npm packages: `node tests/e2e.mjs <outDir> [--headed] [--page=TheoryOfFun.html]` |
| `.github/workflows/check.yml` | CI: checks that the scripts parse, every cited source exists, and the bundle and cache-busting stamps are current. The site is served by GitHub Pages straight from `main`. |

The data format (`.json`) is `{ format: "theory-of-fun", version: 1, model: "tof-18-v2", axes: [...], games: { "<name>": { target: {axisId: 0-10} } }, playtests: [{ id, game, build, tester, date, notes, ratings: {axisId: 0-10}, outcomes: { enjoyment, absorption } }] }`.

---

## 6. References

All definitions and guides in the app are written in my own words. Each source below was checked to exist: DOIs were resolved through OpenAlex/Crossref, books through their ISBN records, and web sources by loading the URL. Claims were checked against abstracts. The Paul Ekman Group diagram is not included.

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
