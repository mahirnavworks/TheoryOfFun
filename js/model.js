/* Theory of Fun: the emotion model.
 *
 * 16 axes arranged as 8 opposing pairs. Axis i sits directly across from axis i + 8.
 * Every definition, lever and sign below is written in our own words. The `sources`
 * arrays point at keys in js/references.js, and every key there is a checked source.
 *
 * Plain script (no modules) so the app works when index.html is double-clicked (file://).
 */
(function () {
  "use strict";

  // Pair types: what kind of opposition joins the two ends of a diameter.
  var PAIR_TYPES = {
    arc: {
      label: "Arc pair",
      blurb: "Setup and payoff. The negative end usually has to happen first for the positive end to land. A game built on this arc stretches the shape along the whole diameter."
    },
    spectrum: {
      label: "Spectrum pair",
      blurb: "Two ends of one continuum (energy, tone or social stance). A moment usually sits nearer one end, but a whole session can visit both."
    },
    tradeoff: {
      label: "Design trade-off pair",
      blurb: "Not emotional opposites but competing design pulls: tuning for one usually costs some of the other. Grouping these as pairs is our own design synthesis, not an empirical finding."
    }
  };

  // Order matters: index i is opposite index i + 8. Clockwise from the top.
  var AXES = [
    {
      id: "excitement", name: "Excitement", aka: "thrill, rush, adrenaline",
      shadow: false, pair: "calm", pairType: "spectrum", pairName: "Energy",
      pairWhy: "High-energy versus low-energy pleasure. In Russell's circumplex model of affect, aroused-pleasant and calm-pleasant states lie on opposite sides of the arousal dimension.",
      lineage: "Kept from Ekman's list.",
      definition: "A pleasant, high-energy state: your pulse picks up because things are moving fast, the stakes feel live and something good might be about to happen. It differs from Tension in where it points. Excitement leans toward an outcome you want, and tension braces against one you fear.",
      levers: [
        "Escalate pace: speed, enemy density, and music tempo that ramps toward a peak.",
        "Time pressure that still leaves a way out, so players feel chased rather than doomed.",
        "Risk-reward bets and near misses, such as a big jump or a last-second dodge.",
        "Spectacle used sparingly. A crescendo needs quiet before it to feel like one.",
        "Unlocks and surprises that open new possibilities."
      ],
      signs: [
        "Leaning toward the screen, faster and denser inputs.",
        "Vocal bursts (\"go, go, go!\") and a raised voice.",
        "Laughing or whooping right after a near miss.",
        "Retelling moments afterwards as a chain of \"and then...\"."
      ],
      evidence: "Excitement appears in Ekman's enjoyable emotions and in Lazzaro's player observations. Russell's circumplex grounds the high- vs low-arousal opposition with Calm.",
      sources: ["ekmanBlog", "lazzaro2004", "russell1980", "poels2007"]
    },
    {
      id: "tension", name: "Tension", aka: "fear, suspense, dread, anxiety",
      shadow: true, pair: "relief", pairType: "arc", pairName: "Threat arc",
      pairWhy: "Relief is tension released. You cannot feel relieved about a danger you never felt, so a horror or stealth game stretches the shape along this whole line.",
      lineage: "Added. Not in Ekman's list because it is not enjoyable in itself, but games research shows players seek it.",
      definition: "Bracing for harm or loss, anywhere from a sharp scare to slow dread or suspense about how something will turn out. It is unpleasant in the moment, yet an experiment found more suspense led to more game enjoyment, and a field study of recreational horror found enjoyment peaks at moderate fear rather than maximum fear.",
      levers: [
        "Uncertainty about the threat: hide it, show it only partly, make it unpredictable.",
        "Vulnerability: scarce resources, a fragile avatar, no way to fight back.",
        "Real stakes: progress, a companion or resources the player can lose.",
        "Sound design and silence, since audio often builds dread better than visuals.",
        "Peaks and valleys. Give recovery time so fear stays in the enjoyable band instead of tipping into stress."
      ],
      signs: [
        "Going still, holding breath, gripping the controller.",
        "Startles, flinches and nervous laughter.",
        "Slower, more careful movement and checking corners.",
        "Too much: looking away, asking to stop, or quitting. Past the sweet spot, fear stops being fun."
      ],
      evidence: "Klimmt et al. (2009) raised suspense in a shooter and found higher enjoyment. Andersen et al. (2020) found an inverted-U between fear and enjoyment. Lynch & Martins (2015) linked interactivity and realism to game-induced fear. The GEQ measures tension directly.",
      sources: ["klimmt2009", "andersen2020", "lynch2015", "ijsselsteijn2013", "lazzaro2004"]
    },
    {
      id: "frustration", name: "Frustration", aka: "struggle, being stuck, failing",
      shadow: true, pair: "fiero", pairType: "arc", pairName: "Challenge arc",
      pairWhy: "Fiero is frustration overcome. The feeling of triumph is roughly proportional to how real the struggle was.",
      lineage: "Added. Lazzaro's Hard Fun pairs it with fiero, and research on failure in games shows that struggle enables later enjoyment.",
      definition: "Feeling blocked from a goal by failing, not understanding, or not being able to execute. In the right form (fair, readable and learnable) it is the fuel of challenge and the precondition for fiero. In the wrong form (unclear goals, bad controls, randomness that feels unfair) it drives people to quit. Rate the challenge kind here, and note interface or controls frustration separately.",
      levers: [
        "Difficulty a little above the player's current skill, rising as they improve.",
        "Fair, readable failure: telegraphed attacks and an obvious cause of death.",
        "Fast retry loops, so failure costs seconds rather than minutes.",
        "Obstacles that need a new idea, not just more repetitions.",
        "Optional assists, or a way around, for players who hit a wall."
      ],
      signs: [
        "Sighs, groans and swearing, with repeated deaths at the same spot.",
        "Productive: \"one more try\" and visibly changing strategy.",
        "Destructive: blaming the game (\"that's cheap\"), mashing buttons, putting the controller down.",
        "Asking the observer for help, or what they are supposed to do."
      ],
      evidence: "Lazzaro (2004) reports fiero arising after frustration. Petralito et al. (2017) found Dark Souls III players enjoyed hard sessions, with achievement made possible by difficulty and avatar death. Juul (2013) argues failure is central to why games matter. Gilleade & Dix (2004) treat frustration as a design signal, and CORGIS measures perceived challenge.",
      sources: ["lazzaro2004", "petralito2017", "juul2013", "gilleade2004", "denisova2020"]
    },
    {
      id: "rivalry", name: "Rivalry", aka: "competition, one-upmanship, schadenfreude",
      shadow: false, pair: "connection", pairType: "spectrum", pairName: "Social stance",
      pairWhy: "Playing against others versus playing with them. Many games mix both (team versus team), but each moment usually leans one way.",
      lineage: "Absorbs Ekman's schadenfreude (taking pleasure in a rival's misfortune).",
      definition: "The pleasure of measuring yourself against someone else: wanting to beat them, the satisfaction of doing it, and the guilty grin when a rival slips. In single-player games this can point at AI rivals, ghosts or leaderboards. If there is no one to compare against, leave it unrated.",
      levers: [
        "Visible comparison: scores, leaderboards, kill feeds, race positions.",
        "Direct interference: sabotage, steals and blocking.",
        "Comeback mechanics that keep matches close, so both sides stay invested.",
        "Short rounds with instant rematches.",
        "Expressive tools for taunting and celebrating (emotes, kill cams)."
      ],
      signs: [
        "Trash talk, glancing at an opponent's screen.",
        "Cheering at others' mistakes (schadenfreude).",
        "Demanding a rematch straight away.",
        "Heated reactions to losing, which tip into negativity if the loss felt unfair."
      ],
      evidence: "Lazzaro (2004) lists competition, and the schadenfreude it produces, under her People Factor. Vorderer, Hartmann & Klimmt (2003) examine competition as an explanation for game enjoyment; we could not access its full text to confirm specific results. Schadenfreude is on Ekman's list, and Greitemeyer et al. (2010) show it can be measured after play. Evidence on schadenfreude as a design goal is thin, so treat that part as practitioner knowledge.",
      sources: ["vorderer2003", "ekmanBlog", "lazzaro2004", "greitemeyer2010"]
    },
    {
      id: "sadness", name: "Sadness", aka: "poignancy, grief, melancholy, being moved",
      shadow: true, pair: "amusement", pairType: "spectrum", pairName: "Tone",
      pairWhy: "Tragic versus comic: opposite emotional tones for the same moment. The bittersweet payoff of sadness, feeling that it meant something, sits on its neighbouring axis, Meaning.",
      lineage: "Added. Not enjoyable in itself, but players report valuing sad and emotionally moving game moments.",
      definition: "The ache of loss, melancholy or tragedy, felt through the game. Players often value it: in survey studies, most people describing emotionally moving game moments said they enjoyed or appreciated the sadness, and emotionally challenging experiences were appreciated more than conventional challenge.",
      levers: [
        "Attachment before loss: time with a character or place before it is taken away.",
        "Complicity: choices that cost something, or losses the player helped cause.",
        "Removing agency at key moments, when the player cannot prevent what happens.",
        "Quiet space after the moment. Don't cut straight to combat or a loot screen.",
        "Restraint in music and presentation, rather than milking the moment."
      ],
      signs: [
        "Falling quiet, sitting still after a scene, wet eyes.",
        "\"Oh no\" or \"wait...\", followed by slower, hesitant play.",
        "Wanting to talk about it in the debrief, or asking whether it could have gone differently.",
        "Too much: disengagement or annoyance (\"this is just depressing\") means the sadness is not earning meaning."
      ],
      evidence: "Bopp, Mekler & Opwis (2016) analysed 121 accounts of emotionally moving moments and found players largely enjoyed and appreciated negative emotions such as sadness. Bopp, Opwis & Mekler (2018) found emotional challenge was appreciated more than conventional challenge. Cole, Cairns & Gillies (2015) distinguish emotional from functional challenge.",
      sources: ["bopp2016", "bopp2018", "cole2015", "oliver2016"]
    },
    {
      id: "meaning", name: "Meaning", aka: "elevation, appreciation, insight",
      shadow: false, pair: "sensation", pairType: "tradeoff", pairName: "Depth vs surface",
      pairWhy: "A moment designed to linger and be reflected on, versus a moment designed to be felt right now through the senses. Both matter, and tuning a scene for one often means toning down the other. (Our design synthesis.)",
      lineage: "Absorbs Ekman's elevation (being moved by seeing goodness or virtue).",
      definition: "The reflective sense that the game touched on something that matters: being moved by kindness or sacrifice, gaining an insight, or seeing your own life differently. Media psychology calls this appreciation, or eudaimonic experience, and distinguishes it from fun as plain pleasure. A game can be meaningful without being cheerful.",
      levers: [
        "Themes that connect to players' real lives and relationships.",
        "Moral choices with weight, where every option costs something.",
        "Characters who show courage, kindness or sacrifice (triggers for elevation).",
        "Room to reflect: epilogues, quiet walks, letters, endings that aren't rushed.",
        "Mechanics that express the theme, so the system itself carries the message."
      ],
      signs: [
        "Thoughtful pauses, and linking the game to their own life in the debrief.",
        "Words like \"beautiful\", \"made me think\", \"I needed that\".",
        "Lingering on the credits or an epilogue.",
        "Recommending the game for what it said, not just how it played."
      ],
      evidence: "Oliver & Bartsch (2010) separate appreciation from hedonic enjoyment. Oliver et al. (2016) found meaningful games were linked to story and to needs for insight and relatedness. Daneels et al. (2021) review eudaimonic game experience. Haidt (2003) and Algoe & Haidt (2009) define elevation. PXI measures Meaning.",
      sources: ["oliver2010", "oliver2016", "daneels2021", "haidt2003", "algoe2009", "abeele2020"]
    },
    {
      id: "wonder", name: "Wonder", aka: "awe, the sublime, breathtaking beauty",
      shadow: false, pair: "agency", pairType: "tradeoff", pairName: "Who's in charge",
      pairWhy: "Awe tends to make the self feel small in front of something vast and given. Agency makes the player the author. In design terms this is authored spectacle versus player-driven systems. (Our design synthesis; the small-self effect of awe is from Piff et al., 2015.)",
      lineage: "Kept from Ekman's list (wonder). Also one of Lazzaro's Easy Fun emotions.",
      definition: "Meeting something so vast, beautiful or strange that your mind has to stretch to take it in. Awe research defines it by two features: perceived vastness, and a need to update your understanding to accommodate what you are seeing.",
      levers: [
        "Scale contrast: a tiny avatar and an enormous structure, creature or vista.",
        "Reveals after confinement, such as leaving a cave onto a cliff edge.",
        "The strange and impossible: alien physics, unusual geometry, odd beauty.",
        "Time and control to look: a free camera, a pause in the action, a photo mode.",
        "A musical swell or sudden silence timed with the reveal.",
        "Lower the task load during the reveal, because awe needs spare attention. Don't stage a vista in the middle of a fight."
      ],
      signs: [
        "Stopping to look and slowly panning the camera.",
        "\"Whoa\", \"wow\", or a long silent stare.",
        "Taking screenshots, or pointing at the screen.",
        "Detouring just to get a better view."
      ],
      evidence: "Keltner & Haidt (2003) define awe by vastness and accommodation, and Piff et al. (2015) show it shrinks the sense of self. Possler, Klimmt & Raney (2018) model awe in games and argue that the high task demands of play can get in the way of it. Wonder also appears on Ekman's list and in Lazzaro's Easy Fun.",
      sources: ["keltner2003", "piff2015", "possler2018", "ekmanBlog", "lazzaro2004"]
    },
    {
      id: "curiosity", name: "Curiosity", aka: "mystery, exploration, wanting to find out",
      shadow: false, pair: "mastery", pairType: "tradeoff", pairName: "Unknown vs known",
      pairWhy: "The pull of what you don't know yet, versus command over what you already know. Endless novelty prevents mastery, and fully mastered systems leave nothing to discover (explore versus exploit). (Our design synthesis.)",
      lineage: "Added. Central to Lazzaro's Easy Fun, MDA's Discovery aesthetic and the PXI.",
      definition: "The pull to find out what is behind the door, how a system works, or what happens next. Psychology describes it as a response to a noticed gap in your knowledge that feels closable, so it needs both a question and a sense that the answer is within reach.",
      levers: [
        "Visible but unreachable: places, items and characters the player can see before they can get to them.",
        "Open questions such as mysteries, locked doors, unexplained symbols and rumours.",
        "Systems that reward experimenting, for example combining things or using tools in odd ways.",
        "Varied, slightly unpredictable outcomes, so trying again is interesting.",
        "Breadcrumbs that make the gap feel small enough to close."
      ],
      signs: [
        "Leaving the critical path to check things out.",
        "\"What's that?\", \"What does this do?\"",
        "Trying odd interactions, and reading item text or lore.",
        "Stating guesses aloud, then testing them."
      ],
      evidence: "Loewenstein (1994) frames curiosity as an information gap. To et al. (2016) apply curiosity and uncertainty to game design. Schaekermann et al. (2017) profile curiosity in Destiny players. PXI measures Curiosity, and MDA lists Discovery as an aesthetic.",
      sources: ["loewenstein1994", "to2016", "schaekermann2017", "abeele2020", "hunicke2004", "lazzaro2004"]
    },
    {
      id: "calm", name: "Calm", aka: "contentment, relaxation, coziness",
      shadow: false, pair: "excitement", pairType: "spectrum", pairName: "Energy",
      pairWhy: "Low-energy versus high-energy pleasure (Russell's circumplex). A cozy game wants this end, and an arcade shooter wants the other.",
      lineage: "Kept from Ekman's list (contentment) and broadened to include relaxation and coziness.",
      definition: "A low-energy, pleasant state of safety and ease, where nothing urgent is demanded of you. Survey research shows many people use games to recover from stress, and game scholars have started describing a \"cozy\" aesthetic built on safety, abundance and softness. Academic work on coziness is still young.",
      levers: [
        "Few or forgiving fail states, with no punishment for walking away.",
        "Self-paced goals and gentle routine loops (tending, crafting, decorating, collecting).",
        "Abundance over scarcity: resources and time feel plentiful.",
        "A safe home base, plus soft visuals and ambient sound.",
        "Small, steady signs of progress instead of big tests."
      ],
      signs: [
        "Relaxed posture and slower, deliberate inputs.",
        "Humming, sighing contentedly, saying \"this is so chill\".",
        "Playing on past the planned stop without any urgency.",
        "Too far: calm turning into boredom (checking a phone, drifting attention, \"what do I do now?\")."
      ],
      evidence: "Reinecke (2009) found recovery from stress is a significant part of game use. Waszkiewicz & Bakun (2020) theorise cozy game aesthetics. Pallavicini et al. (2018) review games for emotional well-being. Contentment is on Ekman's list.",
      sources: ["reinecke2009", "waszkiewicz2020", "pallavicini2018", "ekmanBlog", "russell1980"]
    },
    {
      id: "relief", name: "Relief", aka: "release, phew, safety regained",
      shadow: false, pair: "tension", pairType: "arc", pairName: "Threat arc",
      pairWhy: "The payoff end of the threat arc. Relief's size depends on the tension that came before it.",
      lineage: "Kept from Ekman's list. Also reported by Lazzaro.",
      definition: "The release when a threat passes, a danger ends or a long struggle finally stops. It is pleasant largely because of the strain before it, so in games it is almost always produced on purpose by first building tension or frustration.",
      levers: [
        "Safe rooms, save points and checkpoints straight after danger.",
        "Unmistakable all-clear signals: music resolves, lights come up, enemies stop spawning.",
        "Respite pacing: a quiet stretch after every intense peak.",
        "Rescue and recovery moments, such as healing, reinforcements or a friendly face.",
        "Clear confirmation that progress is safe (\"Game saved\")."
      ],
      signs: [
        "An audible exhale, a slump, shoulders dropping.",
        "\"Oh thank god\", or laughter as the tension drains.",
        "A short pause before carrying on.",
        "Missing: if testers never seem relieved, the threat may not have felt real, or the release isn't clearly signalled."
      ],
      evidence: "Relief is on Ekman's list and among the emotions Lazzaro (2004) observed in players. Andersen et al. (2020) link enjoyment to arousal that rises and falls \"just right\", which supports designing tension-then-release rhythms. We found no peer-reviewed study that measures relief in games directly, so treat the design levers as practitioner knowledge.",
      sources: ["ekmanBlog", "ekman2003", "lazzaro2004", "andersen2020"]
    },
    {
      id: "fiero", name: "Fiero", aka: "triumph, \"YES!\", hard-won pride",
      shadow: false, pair: "frustration", pairType: "arc", pairName: "Challenge arc",
      pairWhy: "The payoff end of the challenge arc. Fiero is frustration overcome.",
      lineage: "Kept from Ekman's list. Lazzaro's game research made it the signature emotion of Hard Fun.",
      definition: "The pride-filled rush of overcoming something difficult; Ekman borrowed the Italian word for it. In games it is the signature payoff of hard challenge, and it scales with how difficult and how fair the struggle felt. Easy wins produce little of it.",
      levers: [
        "Real difficulty first: there is no fiero without a genuine chance of failing.",
        "A clear, decisive win moment (the boss falls, slow-motion, a big sound, a pause).",
        "Challenges that need learning, so the win proves growth.",
        "Visible records of the achievement: trophies, times, scars.",
        "Opt-in harder challenges for players who want more."
      ],
      signs: [
        "Arms up, a fist pump, shouting \"YES!\".",
        "Turning to the observer or friends to share it straight away.",
        "Retelling the fight blow by blow.",
        "Wanting to show someone, or take a screenshot of, the victory."
      ],
      evidence: "Fiero comes from Ekman's list and is central to Lazzaro's (2004) Hard Fun. Petralito et al. (2017) report that hard-earned achievements, enabled by failure, drive positive experiences in very difficult games. Juul (2013) discusses why failure makes success meaningful.",
      sources: ["ekmanBlog", "lazzaro2004", "petralito2017", "juul2013"]
    },
    {
      id: "connection", name: "Connection", aka: "belonging, teamwork, gratitude, naches",
      shadow: false, pair: "rivalry", pairType: "spectrum", pairName: "Social stance",
      pairWhy: "Playing with others versus against them.",
      lineage: "Absorbs Ekman's gratitude and naches (pride in someone you helped or taught).",
      definition: "The warmth of being with and for others: cooperating, belonging, being grateful for help, or feeling proud of a friend you taught. Self-determination theory calls the underlying need relatedness. In single-player games, rate the bond with companion characters. If there is no one to connect with, leave it unrated.",
      levers: [
        "Shared goals with interdependence: roles that need each other, so no one can finish alone.",
        "Ways to help and give, such as revives, gifts, carrying someone through.",
        "Light-touch communication (pings, emotes) for players who don't want voice chat.",
        "Companion characters who notice and react to the player.",
        "Teaching moments where a stronger player can lift up a newer one (naches)."
      ],
      signs: [
        "Talking to each other, coordinating, saying \"thanks!\" or \"nice!\".",
        "Laughing together and looking at each other rather than the screen.",
        "Protecting, or waiting for, a teammate or companion.",
        "Referring to an NPC companion by name with affection."
      ],
      evidence: "Ryan, Rigby & Przybylski (2006) link relatedness to game enjoyment. Depping & Mandryk (2017) show cooperation and interdependence increase social closeness between players. Oliver et al. (2016) tie meaningful games to relatedness. Naches and gratitude are on Ekman's list, and Lazzaro's People Factor and MDA's Fellowship cover social play.",
      sources: ["ryan2006", "depping2017", "oliver2016", "ekmanBlog", "lazzaro2004", "hunicke2004"]
    },
    {
      id: "amusement", name: "Amusement", aka: "humour, silliness, laughter",
      shadow: false, pair: "sadness", pairType: "spectrum", pairName: "Tone",
      pairWhy: "Comic versus tragic: opposite emotional tones.",
      lineage: "Kept from Ekman's list.",
      definition: "The light pleasure of finding something funny: jokes, absurd physics, slapstick failure, playful teasing between friends. In games, humour comes both from authored writing and from systems producing ridiculous situations nobody scripted.",
      levers: [
        "Comedic writing and characters with timing.",
        "Physics and ragdoll slapstick.",
        "Emergent chaos, where systems collide in unexpected ways.",
        "Failure that is funny rather than punishing.",
        "Social features that let players tease and prank each other."
      ],
      signs: [
        "Laughing, grinning, a snort.",
        "\"Did you see that?\", then retelling it to others.",
        "Deliberately repeating the funny thing.",
        "Quoting lines afterwards."
      ],
      evidence: "Amusement is on Ekman's list. Dormann & Biddle (2009) review humour in computer games, and Lazzaro (2004) observed amusement as part of social play. We found less recent peer-reviewed work on designing humour into games than for most other axes.",
      sources: ["ekmanBlog", "dormann2009", "lazzaro2004"]
    },
    {
      id: "sensation", name: "Sensation", aka: "sensory delight, game feel, juice",
      shadow: false, pair: "meaning", pairType: "tradeoff", pairName: "Depth vs surface",
      pairWhy: "Immediate pleasure through the senses, versus reflective depth that lingers. (Our design synthesis.)",
      lineage: "Merges Ekman's visual, auditory and tactile pleasures. Taste and smell are cut because standard games have no channel for them.",
      definition: "Pleasure through the senses: beautiful visuals, satisfying sound, and game feel, the tactile, kinesthetic pleasure of controls that respond crisply and give rich feedback. It is the first of MDA's aesthetics (\"game as sense-pleasure\"). Juicy feedback reliably improves how appealing a game looks, though its effect on other experiences is mixed.",
      levers: [
        "Responsive input: low latency, readable animation, cancel windows.",
        "Juicy feedback such as particles, screen shake, hit-stop and squash-and-stretch. Tune it, because too much becomes noise.",
        "Make feedback scale with how well the player did, not just how loud it is.",
        "Satisfying sounds for the core verbs (jump, hit, collect).",
        "A cohesive art and audio direction.",
        "Haptics and rumble tied to meaningful events."
      ],
      signs: [
        "Repeating an action just to feel or hear it.",
        "Playing with movement for its own sake.",
        "\"This feels good\", \"so crunchy\", turning the volume up.",
        "Too much: squinting, wincing, or getting lost in the effects."
      ],
      evidence: "MDA lists Sensation as an aesthetic, and Swink (2008) defines game feel. Hicks et al. (2019) found visual embellishments raise visual appeal but affect competence only in some conditions. In Juul & Begy's (2016) small study, players rated a juicy version as higher quality, but the differences were not significant. Kao et al. (2024) found feedback that depends on the player's success raised competence and curiosity, while simply amplifying feedback lowered them. PXI measures Audiovisual Appeal.",
      sources: ["hunicke2004", "swink2008", "hicks2019", "juul2016", "kao2024", "abeele2020", "ekmanBlog"]
    },
    {
      id: "agency", name: "Agency", aka: "autonomy, freedom, expression, impact",
      shadow: false, pair: "wonder", pairType: "tradeoff", pairName: "Who's in charge",
      pairWhy: "The player as author, versus being made small by something vast and given. Player-driven systems versus authored spectacle. (Our design synthesis.)",
      lineage: "Added. Autonomy is a core need in self-determination theory and a PXI scale, and Expression is an MDA aesthetic.",
      definition: "The feeling that your choices are your own and that they matter: freedom to pursue goals your way, to express yourself, and to see the world respond to what you did. Self-determination research calls the underlying need autonomy. Perceived influence on the game world (\"effectance\") has been shown to drive enjoyment.",
      levers: [
        "Several viable approaches to the same problem.",
        "Choices with visible, lasting consequences.",
        "Customisation and creation tools (builds, characters, levels, outfits).",
        "Systemic interactions that allow unscripted solutions.",
        "A world that clearly reacts to what the player did."
      ],
      signs: [
        "Trying unscripted solutions, and surprising the observer.",
        "Talking about \"my build\" or \"my plan\".",
        "Spending time customising.",
        "Low agency: \"I wanted to... but it wouldn't let me\"."
      ],
      evidence: "Ryan, Rigby & Przybylski (2006) link autonomy to game enjoyment. Klimmt, Hartmann & Frey (2007) found that reducing effectance lowered enjoyment. Wardrip-Fruin et al. (2009) reconsider agency in games. PXI measures Autonomy, and MDA lists Expression.",
      sources: ["ryan2006", "klimmt2007", "wardripfruin2009", "abeele2020", "hunicke2004"]
    },
    {
      id: "mastery", name: "Mastery", aka: "competence, skill, flow of control",
      shadow: false, pair: "curiosity", pairType: "tradeoff", pairName: "Unknown vs known",
      pairWhy: "Command over the known, versus the pull of the unknown (exploit versus explore). (Our design synthesis.)",
      lineage: "Added. Competence is a core need in self-determination theory, and it appears as Mastery in the PXI and Competence in the GEQ.",
      definition: "The steady satisfaction of being good at something and getting better: the controls feel natural, you understand the system, and your plans work. Unlike Fiero's spike, mastery is a sustained feeling. Its peak, with challenge matching skill, is close to what flow theory describes.",
      levers: [
        "Clear goals and immediate feedback on performance.",
        "Learnable patterns, with depth that rewards practice.",
        "A difficulty curve that keeps challenge close to skill.",
        "Responsive, consistent controls.",
        "Visible progress in skill, not just in stats."
      ],
      signs: [
        "Smooth, confident inputs, with errors dropping over the session.",
        "Explaining their strategy unprompted.",
        "Optimising, style play, setting their own challenges.",
        "\"Okay, I get it now\", \"I've got this\"."
      ],
      evidence: "Ryan, Rigby & Przybylski (2006) found competence predicted enjoyment. PXI (Mastery) and GEQ (Competence) measure it. Csikszentmihalyi (1990) and Sweetser & Wyeth (2005, GameFlow) tie optimal experience to challenge matching skill.",
      sources: ["ryan2006", "abeele2020", "ijsselsteijn2013", "csikszentmihalyi1990", "sweetser2005"]
    }
  ];

  // Outcome ratings, kept OFF the radar on purpose (see README: enjoyment is the overall
  // valence of the experience, not one more emotion; absorption is a state, not an emotion).
  var OUTCOMES = [
    {
      id: "enjoyment", name: "Overall fun", aka: "overall enjoyment",
      definition: "The tester's overall verdict: how much did they enjoy the session? It is recorded separately from the radar because research treats enjoyment as the overall positive appraisal of the whole experience, not as one more emotion. Comparing this number across shapes tells you which shapes your testers actually enjoy.",
      signs: ["Asking to keep playing.", "Talking about it unprompted afterwards.", "Asking when the next build is out."],
      sources: ["mekler2014"]
    },
    {
      id: "absorption", name: "Absorption", aka: "flow, immersion, losing track of time",
      definition: "How deeply the tester was pulled in: losing track of time and their surroundings, with attention fully on the game. Flow and immersion are well studied and measured by the GEQ and PXI, but they are states of attention rather than emotions, so they sit beside the chart instead of on it.",
      signs: ["Not noticing the observer or ignoring their phone.", "Surprise at how much time has passed.", "Slow to answer when spoken to."],
      sources: ["csikszentmihalyi1990", "jennett2008", "sweetser2005", "ijsselsteijn2013", "abeele2020"]
    }
  ];

  // Illustrative target shapes. These are OUR starting points for discussion,
  // not research findings. Order follows AXES.
  var PRESET_ORDER = ["excitement", "tension", "frustration", "rivalry", "sadness", "meaning", "wonder", "curiosity",
                      "calm", "relief", "fiero", "connection", "amusement", "sensation", "agency", "mastery"];
  function preset(arr) { var o = {}; PRESET_ORDER.forEach(function (id, i) { o[id] = arr[i]; }); return o; }
  var PRESETS = [
    { id: "cozy",      name: "Cozy / life-sim",         values: preset([3, 1, 2, 1, 3, 5, 5, 6, 10, 3, 3, 7, 6, 8, 7, 5]) },
    { id: "horror",    name: "Horror / survival",       values: preset([6, 10, 4, 1, 4, 4, 4, 7, 2, 8, 5, 2, 2, 7, 4, 4]) },
    { id: "souls",     name: "Hard action / soulslike", values: preset([7, 7, 7, 2, 4, 4, 7, 6, 2, 7, 10, 3, 2, 7, 5, 9]) },
    { id: "party",     name: "Party / versus",          values: preset([9, 4, 3, 9, 1, 1, 2, 3, 2, 4, 7, 8, 10, 7, 4, 4]) },
    { id: "narrative", name: "Narrative / story-led",   values: preset([4, 5, 2, 1, 8, 10, 7, 8, 5, 5, 3, 7, 4, 6, 6, 3]) },
    { id: "sandbox",   name: "Sandbox / toy",           values: preset([5, 2, 3, 2, 1, 3, 6, 9, 6, 2, 5, 4, 8, 9, 10, 6]) },
    { id: "full",      name: "Everything at 10 (circle)", values: preset([10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10]) }
  ];

  // Sanity checks run at load: opposites must be exactly N/2 apart and symmetric.
  var N = AXES.length;
  AXES.forEach(function (a, i) {
    var opp = AXES[(i + N / 2) % N];
    if (opp.id !== a.pair || opp.pair !== a.id) {
      throw new Error("Model error: " + a.id + " is not directly across from its pair " + a.pair);
    }
  });

  window.TOF_MODEL = {
    version: "tof-16-v1",
    AXES: AXES,
    OUTCOMES: OUTCOMES,
    PAIR_TYPES: PAIR_TYPES,
    PRESETS: PRESETS,
    byId: AXES.reduce(function (m, a) { m[a.id] = a; return m; }, {})
  };
})();
