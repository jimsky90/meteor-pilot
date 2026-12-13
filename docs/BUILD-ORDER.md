# Build order (the daily engineer follows this list top to bottom)

One line per round. Skip a line when AUDIT-PROGRESS.md shows it done. Each plan has the exact spec:
- X = docs/EXCITEMENT-PLAN.md
- W = docs/WEAPONS-PLAN.md
- A = docs/SHIP-ART-PLAN.md
- S = docs/AUDIO-PLAN.md (demos in docs/audio/, reference engine in docs/audio/reference-engine.js)

1. X1 hot start and new daily timeline
2. X4 close-call chains
3. W1 blasters online (starter weapon, rock HP, heat, rubble, mission rules)
4. A2 engines and lights that feel powered
5a. S1 one mixer, loudness targets and ducking (+ audio_test.py)
5b. S2 adaptive music engine (replaces the music half of X9)
5c. S3 original themes and motifs (menu, daily, chapters, boss, Dawn, credits)
5d. S10 every level has its own music and sound (owner request)
5. W2 + A6 + S6 weapon feel and visual hooks (hits, cracks, sound, heat bar, tutorial, Classic setting; mounts, muzzle flash, bullets #7cf3ff)
6. X2 waves and formations
6c. S4 stars, close calls and rewards in key; one sound per meaning
7. A1 every ship gets its own body
8. W4 fair dailies (weapon of the day, armed ghosts, Classic mode). Must land before W5.
9. A4 hit, crack, split and burst
10. W3 motherships vs blasters
11. A3 six meteor families
11b. S5 warnings and set pieces that cut through
12. X3 boost lanes
13. W7 weapon boosts in the lanes, Surge power-up
14. W5 the weapon line (seven more weapons)
15. W6 the Armory (re-run the tools/econ model first)
16. A10 paints v2 (fix Prismatic and Black Hole)
17. X6 perfect clears
18. X9 camera follows the waves (music part done in S2)
19. A7 ship damage states
20. A5 the Silence mothership (move the radio window off the top during boss fights)
21. X5 new threats each sector
22. X8 finale at 3:48
23. X7 flight plans
24. A8 Hangar showcase
25. W8 weapon goals
26. X10 bonus goals
27. A11 ghost and wingmen as holograms
28. A12 canvas fallback and Low graphics keep up
29. A9 three new earned ships (Lantern, Talon, Dawn)
30. S7 voice limits, priorities and variety
31. S8 speaker or headphones setting, stereo by position
32. S9 calm effects, battery and phone behavior

When an item touches window.CR, bump PB_VER (and CH_FMT where the plan says). Weapons prototype scripts: tools/weapons/.
