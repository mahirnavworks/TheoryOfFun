/* Theory of Fun: reference list.
 * Every entry was checked to exist (DOIs resolved via OpenAlex/Crossref, books via
 * ISBN records, web sources by loading the URL) before being cited. See README.md
 * for the same list in prose and NOTES-FOR-REVIEW.md for caveats.
 */
window.TOF_REFS = {
  // --- Starting point
  ekmanBlog: { cite: "Paul Ekman Group (n.d.). Sixteen enjoyable emotions [Blog post].", url: "https://www.paulekman.com/blog/sixteen-enjoyable-emotions/" },
  ekman2003: { cite: "Ekman, P. (2003). Emotions Revealed: Recognizing Faces and Feelings to Improve Communication and Emotional Life. Times Books. ISBN 978-0-8050-7275-4.", url: "https://openlibrary.org/isbn/9780805072754" },

  // --- Game design frameworks
  lazzaro2004: { cite: "Lazzaro, N. (2004). Why We Play Games: Four Keys to More Emotion Without Story [White paper]. XEODesign, Inc. (Keys: Hard Fun, Easy Fun, Altered States, The People Factor.)", url: "https://killscreen.com/content/files/xeodesign_whyweplaygames.pdf" },
  lazzaro2009: { cite: "Lazzaro, N. (2009). Why we play: Affect and the fun of games. In A. Sears & J. A. Jacko (Eds.), Human-Computer Interaction: Designing for Diverse Users and Domains (pp. 173-194). CRC Press.", doi: "10.1201/9781420088885-17" },
  hunicke2004: { cite: "Hunicke, R., LeBlanc, M., & Zubek, R. (2004). MDA: A formal approach to game design and game research. Proceedings of the AAAI Workshop on Challenges in Game AI (WS-04-04).", url: "https://users.cs.northwestern.edu/~hunicke/MDA.pdf" },
  swink2008: { cite: "Swink, S. (2008). Game Feel: A Game Designer's Guide to Virtual Sensation. Morgan Kaufmann. ISBN 978-0-12-374328-2.", url: "https://openlibrary.org/isbn/9780123743282" },
  juul2013: { cite: "Juul, J. (2013). The Art of Failure: An Essay on the Pain of Playing Video Games. MIT Press. ISBN 978-0-262-01905-7.", url: "https://mitpress.mit.edu/9780262019057/the-art-of-failure/" },

  // --- Player-experience instruments and motivation
  ryan2006: { cite: "Ryan, R. M., Rigby, C. S., & Przybylski, A. (2006). The motivational pull of video games: A self-determination theory approach. Motivation and Emotion, 30(4), 344-360.", doi: "10.1007/s11031-006-9051-8" },
  przybylski2010: { cite: "Przybylski, A. K., Rigby, C. S., & Ryan, R. M. (2010). A motivational model of video game engagement. Review of General Psychology, 14(2), 154-166.", doi: "10.1037/a0019440" },
  tyack2020: { cite: "Tyack, A., & Mekler, E. D. (2020). Self-determination theory in HCI games research: Current uses and open questions. Proceedings of CHI 2020, 1-22.", doi: "10.1145/3313831.3376723" },
  abeele2020: { cite: "Vanden Abeele, V., Spiel, K., Nacke, L., Johnson, D., & Gerling, K. (2020). Development and validation of the player experience inventory: A scale to measure player experiences at the level of functional and psychosocial consequences. International Journal of Human-Computer Studies, 135, 102370.", doi: "10.1016/j.ijhcs.2019.102370" },
  ijsselsteijn2013: { cite: "IJsselsteijn, W. A., de Kort, Y. A. W., & Poels, K. (2013). The Game Experience Questionnaire. Technische Universiteit Eindhoven.", url: "https://research.tue.nl/en/publications/the-game-experience-questionnaire" },
  law2018: { cite: "Law, E. L.-C., Brühlmann, F., & Mekler, E. D. (2018). Systematic review and validation of the Game Experience Questionnaire (GEQ): Implications for citation and reporting practice. Proceedings of CHI PLAY 2018, 257-270.", doi: "10.1145/3242671.3242683" },
  poels2007: { cite: "Poels, K., de Kort, Y., & IJsselsteijn, W. (2007). \"It is always a lot of fun!\": Exploring dimensions of digital game experience using focus group methodology. Proceedings of Future Play 2007, 83-89.", doi: "10.1145/1328202.1328218" },
  mekler2014: { cite: "Mekler, E. D., Bopp, J. A., Tuch, A. N., & Opwis, K. (2014). A systematic review of quantitative studies on the enjoyment of digital entertainment games. Proceedings of CHI 2014, 927-936.", doi: "10.1145/2556288.2557078" },
  denisova2020: { cite: "Denisova, A., Cairns, P., Guckelsberger, C., & Zendle, D. (2020). Measuring perceived challenge in digital games: Development & validation of the challenge originating from recent gameplay interaction scale (CORGIS). International Journal of Human-Computer Studies, 137, 102383.", doi: "10.1016/j.ijhcs.2019.102383" },

  // --- Flow, immersion
  csikszentmihalyi1990: { cite: "Csikszentmihalyi, M. (1990). Flow: The Psychology of Optimal Experience. Harper & Row. ISBN 978-0-06-016253-5.", url: "https://openlibrary.org/isbn/9780060162535" },
  sweetser2005: { cite: "Sweetser, P., & Wyeth, P. (2005). GameFlow: A model for evaluating player enjoyment in games. Computers in Entertainment, 3(3), 3.", doi: "10.1145/1077246.1077253" },
  jennett2008: { cite: "Jennett, C., Cox, A. L., Cairns, P., Dhoparee, S., Epps, A., Tijs, T., & Walton, A. (2008). Measuring and defining the experience of immersion in games. International Journal of Human-Computer Studies, 66(9), 641-661.", doi: "10.1016/j.ijhcs.2008.04.004" },

  // --- Negative emotions that make fun possible
  bopp2016: { cite: "Bopp, J. A., Mekler, E. D., & Opwis, K. (2016). Negative emotion, positive experience? Emotionally moving moments in digital games. Proceedings of CHI 2016, 2996-3006.", doi: "10.1145/2858036.2858227" },
  bopp2018: { cite: "Bopp, J. A., Opwis, K., & Mekler, E. D. (2018). \"An odd kind of pleasure\": Differentiating emotional challenge in digital games. Proceedings of CHI 2018, 1-12.", doi: "10.1145/3173574.3173615" },
  cole2015: { cite: "Cole, T., Cairns, P., & Gillies, M. (2015). Emotional and functional challenge in core and avant-garde games. Proceedings of CHI PLAY 2015, 121-126.", doi: "10.1145/2793107.2793147" },
  petralito2017: { cite: "Petralito, S., Brühlmann, F., Iten, G., Mekler, E. D., & Opwis, K. (2017). A good reason to die: How avatar death and high challenges enable positive experiences. Proceedings of CHI 2017, 5087-5097.", doi: "10.1145/3025453.3026047" },
  gilleade2004: { cite: "Gilleade, K. M., & Dix, A. (2004). Using frustration in the design of adaptive videogames. Proceedings of ACE 2004, 228-232.", doi: "10.1145/1067343.1067372" },
  klimmt2009: { cite: "Klimmt, C., Rizzo, A., Vorderer, P., Koch, J., & Fischer, T. (2009). Experimental evidence for suspense as determinant of video game enjoyment. CyberPsychology & Behavior, 12(1), 29-31.", doi: "10.1089/cpb.2008.0060" },
  andersen2020: { cite: "Andersen, M. M., Schjoedt, U., Price, H., Rosas, F. E., Scrivner, C., & Clasen, M. (2020). Playing with fear: A field study in recreational horror. Psychological Science, 31(12), 1497-1510.", doi: "10.1177/0956797620972116" },
  lynch2015: { cite: "Lynch, T., & Martins, N. (2015). Nothing to fear? An analysis of college students' fear experiences with video games. Journal of Broadcasting & Electronic Media, 59(2), 298-317.", doi: "10.1080/08838151.2015.1029128" },

  // --- Emotion theory
  russell1980: { cite: "Russell, J. A. (1980). A circumplex model of affect. Journal of Personality and Social Psychology, 39(6), 1161-1178.", doi: "10.1037/h0077714" },
  keltner2003: { cite: "Keltner, D., & Haidt, J. (2003). Approaching awe, a moral, spiritual, and aesthetic emotion. Cognition and Emotion, 17(2), 297-314.", doi: "10.1080/02699930302297" },
  piff2015: { cite: "Piff, P. K., Dietze, P., Feinberg, M., Stancato, D. M., & Keltner, D. (2015). Awe, the small self, and prosocial behavior. Journal of Personality and Social Psychology, 108(6), 883-899.", doi: "10.1037/pspi0000018" },
  haidt2003: { cite: "Haidt, J. (2003). Elevation and the positive psychology of morality. In C. L. M. Keyes & J. Haidt (Eds.), Flourishing: Positive Psychology and the Life Well-Lived (pp. 275-289). American Psychological Association.", doi: "10.1037/10594-012" },
  algoe2009: { cite: "Algoe, S. B., & Haidt, J. (2009). Witnessing excellence in action: The \"other-praising\" emotions of elevation, gratitude, and admiration. The Journal of Positive Psychology, 4(2), 105-127.", doi: "10.1080/17439760802650519" },
  loewenstein1994: { cite: "Loewenstein, G. (1994). The psychology of curiosity: A review and reinterpretation. Psychological Bulletin, 116(1), 75-98.", doi: "10.1037/0033-2909.116.1.75" },

  // --- Specific experiences in games
  possler2018: { cite: "Possler, D., Klimmt, C., & Raney, A. A. (2018). Gaming is awesome! A theoretical model on cognitive demands and the elicitation of awe during video game play. In N. D. Bowman (Ed.), Video Games: A Medium That Demands Our Attention (pp. 74-91). Routledge.", doi: "10.4324/9781351235266-5" },
  to2016: { cite: "To, A., Ali, S., Kaufman, G., & Hammer, J. (2016). Integrating curiosity and uncertainty in game design. Proceedings of DiGRA/FDG 2016.", doi: "10.26503/dl.v2016i1.793" },
  schaekermann2017: { cite: "Schaekermann, M., Ribeiro, G., Wallner, G., Kriglstein, S., Johnson, D., Drachen, A., Sifa, R., & Nacke, L. E. (2017). Curiously motivated: Profiling curiosity with self-reports and behaviour metrics in the game \"Destiny\". Proceedings of CHI PLAY 2017, 143-156.", doi: "10.1145/3116595.3116603" },
  klimmt2007: { cite: "Klimmt, C., Hartmann, T., & Frey, A. (2007). Effectance and control as determinants of video game enjoyment. CyberPsychology & Behavior, 10(6), 845-848.", doi: "10.1089/cpb.2007.9942" },
  wardripfruin2009: { cite: "Wardrip-Fruin, N., Mateas, M., Dow, S., & Sali, S. (2009). Agency reconsidered. Proceedings of DiGRA 2009: Breaking New Ground.", doi: "10.26503/dl.v2009i1.369" },
  vorderer2003: { cite: "Vorderer, P., Hartmann, T., & Klimmt, C. (2003). Explaining the enjoyment of playing video games: The role of competition. In D. Marinelli (Ed.), ICEC 2003: Proceedings of the Second International Conference on Entertainment Computing. Carnegie Mellon University / ACM.", url: "https://madoc.bib.uni-mannheim.de/50124" },
  depping2017: { cite: "Depping, A. E., & Mandryk, R. L. (2017). Cooperation and interdependence: How multiplayer games increase social closeness. Proceedings of CHI PLAY 2017, 449-461.", doi: "10.1145/3116595.3116639" },
  dormann2009: { cite: "Dormann, C., & Biddle, R. (2009). A review of humor for computer games: Play, laugh and more. Simulation & Gaming, 40(6), 802-824.", doi: "10.1177/1046878109341390" },
  hicks2019: { cite: "Hicks, K., Gerling, K., Dickinson, P., & Vanden Abeele, V. (2019). Juicy game design: Understanding the impact of visual embellishments on player experience. Proceedings of CHI PLAY 2019, 185-197.", doi: "10.1145/3311350.3347171" },
  juul2016: { cite: "Juul, J., & Begy, J. S. (2016). Good feedback for bad players? A preliminary study of 'juicy' interface feedback. Poster, Proceedings of the First Joint FDG/DiGRA Conference, Dundee.", url: "https://www.jesperjuul.net/text/juiciness.pdf" },
  kao2024: { cite: "Kao, D., Ballou, N., Gerling, K., Breitsohl, H., & Deterding, S. (2024). How does juicy game feedback motivate? Testing curiosity, competence, and effectance. Proceedings of CHI 2024, 1-16.", doi: "10.1145/3613904.3642656" },

  // --- Calm, recovery, cozy
  reinecke2009: { cite: "Reinecke, L. (2009). Games and recovery: The use of video and computer games to recuperate from stress and strain. Journal of Media Psychology, 21(3), 126-142.", doi: "10.1027/1864-1105.21.3.126" },
  waszkiewicz2020: { cite: "Waszkiewicz, A., & Bakun, M. (2020). Towards the aesthetics of cozy video games. Journal of Gaming & Virtual Worlds, 12(3), 225-240.", doi: "10.1386/jgvw_00017_1" },
  pallavicini2018: { cite: "Pallavicini, F., Ferrari, A., & Mantovani, F. (2018). Video games for well-being: A systematic review on the application of computer games for cognitive and emotional training in the adult population. Frontiers in Psychology, 9, 2127.", doi: "10.3389/fpsyg.2018.02127" },

  // --- Meaning / eudaimonic
  oliver2010: { cite: "Oliver, M. B., & Bartsch, A. (2010). Appreciation as audience response: Exploring entertainment gratifications beyond hedonism. Human Communication Research, 36(1), 53-81.", doi: "10.1111/j.1468-2958.2009.01368.x" },
  oliver2016: { cite: "Oliver, M. B., Bowman, N. D., Woolley, J. K., Rogers, R., Sherrick, B. I., & Chung, M.-Y. (2016). Video games as meaningful entertainment experiences. Psychology of Popular Media Culture, 5(4), 390-405.", doi: "10.1037/ppm0000066" },
  daneels2021: { cite: "Daneels, R., Bowman, N. D., Possler, D., & Mekler, E. D. (2021). The 'eudaimonic experience': A scoping review of the concept in digital games research. Media and Communication, 9(2), 178-190.", doi: "10.17645/mac.v9i2.3824" },
  cole2021: { cite: "Cole, T., & Gillies, M. (2021). Thinking and doing: Challenge, agency, and the eudaimonic experience in video games. Games and Culture, 16(2), 187-207.", doi: "10.1177/1555412019881536" },

  // --- Competition, anger, revenge and schadenfreude (added in v2 of the model)
  sepehr2018: { cite: "Sepehr, S., & Head, M. (2018). Understanding the role of competition in video gameplay satisfaction. Information & Management, 55(4), 407-421.", doi: "10.1016/j.im.2017.09.007" },
  adachi2011: { cite: "Adachi, P. J. C., & Willoughby, T. (2011). The effect of video game competition and violence on aggressive behavior: Which characteristic has the greatest influence? Psychology of Violence, 1(4), 259-274.", doi: "10.1037/a0024908" },
  carver2009: { cite: "Carver, C. S., & Harmon-Jones, E. (2009). Anger is an approach-related affect: Evidence and implications. Psychological Bulletin, 135(2), 183-204.", doi: "10.1037/a0013965" },
  tamir2008: { cite: "Tamir, M., Mitchell, C., & Gross, J. J. (2008). Hedonic and instrumental motives in anger regulation. Psychological Science, 19(4), 324-328.", doi: "10.1111/j.1467-9280.2008.02088.x" },
  ford2012: { cite: "Ford, B. Q., & Tamir, M. (2012). When getting angry is smart: Emotional preferences and emotional intelligence. Emotion, 12(4), 685-689.", doi: "10.1037/a0027149" },
  przybylski2014: { cite: "Przybylski, A. K., Deci, E. L., Rigby, C. S., & Ryan, R. M. (2014). Competence-impeding electronic games and players' aggressive feelings, thoughts, and behaviors. Journal of Personality and Social Psychology, 106(3), 441-457.", doi: "10.1037/a0034820" },
  moreau2024: { cite: "Moreau, A., Bethencourt, A., Payet, V., Turina, M., Moulinard, J., Chabrol, H., & Chauchard, E. (2024). Rage in video gaming, characteristics of loss of control among gamers: A qualitative study. Psychology of Popular Media, 13(3), 331-337.", doi: "10.1037/ppm0000481" },
  bushman2002: { cite: "Bushman, B. J. (2002). Does venting anger feed or extinguish the flame? Catharsis, rumination, distraction, anger, and aggressive responding. Personality and Social Psychology Bulletin, 28(6), 724-731.", doi: "10.1177/0146167202289002" },
  dequervain2004: { cite: "de Quervain, D. J.-F., Fischbacher, U., Treyer, V., Schellhammer, M., Schnyder, U., Buck, A., & Fehr, E. (2004). The neural basis of altruistic punishment. Science, 305(5688), 1254-1258.", doi: "10.1126/science.1100735" },
  vandijk2005: { cite: "van Dijk, W. W., Ouwerkerk, J. W., Goslinga, S., & Nieweg, M. (2005). Deservingness and schadenfreude. Cognition and Emotion, 19(6), 933-939.", doi: "10.1080/02699930541000066" },
  wang2019: { cite: "Wang, S., Lilienfeld, S. O., & Rochat, P. (2019). Schadenfreude deconstructed and reconstructed: A tripartite motivational model. New Ideas in Psychology, 52, 1-11.", doi: "10.1016/j.newideapsych.2018.09.002" },
  smith2009: { cite: "Smith, R. H., Powell, C. A. J., Combs, D. J. Y., & Schurtz, D. R. (2009). Exploring the when and why of schadenfreude. Social and Personality Psychology Compass, 3(4), 530-546.", doi: "10.1111/j.1751-9004.2009.00181.x" },
  cikara2011: { cite: "Cikara, M., Botvinick, M. M., & Fiske, S. T. (2011). Us versus them: Social identity shapes neural responses to intergroup competition and harm. Psychological Science, 22(3), 306-313.", doi: "10.1177/0956797610397667" },
  gollwitzer2011: { cite: "Gollwitzer, M., Meder, M., & Schmitt, M. (2011). What gives victims satisfaction when they seek revenge? European Journal of Social Psychology, 41(3), 364-374.", doi: "10.1002/ejsp.782" },
  chester2017: { cite: "Chester, D. S., & DeWall, C. N. (2017). Combating the sting of rejection with the pleasure of revenge: A new look at how emotion shapes aggression. Journal of Personality and Social Psychology, 112(3), 413-430.", doi: "10.1037/pspi0000080" },
  carlsmith2008: { cite: "Carlsmith, K. M., Wilson, T. D., & Gilbert, D. T. (2008). The paradoxical consequences of revenge. Journal of Personality and Social Psychology, 95(6), 1316-1324.", doi: "10.1037/a0012165" },
  raney2004: { cite: "Raney, A. A. (2004). Expanding disposition theory: Reconsidering character liking, moral evaluations, and enjoyment. Communication Theory, 14(4), 348-369.", doi: "10.1111/j.1468-2885.2004.tb00319.x" },
  paul2015: { cite: "Paul, H. L., Bowman, N. D., & Banks, J. (2015). The enjoyment of griefing in online games. Journal of Gaming & Virtual Worlds, 7(3), 243-258.", doi: "10.1386/jgvw.7.3.243_1" },
  hartmann2010: { cite: "Hartmann, T., & Vorderer, P. (2010). It's okay to shoot a character: Moral disengagement in violent video games. Journal of Communication, 60(1), 94-119.", doi: "10.1111/j.1460-2466.2009.01459.x" }
};
