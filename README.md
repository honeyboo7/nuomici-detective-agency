# Mochi Detective Agency 🔍🍡

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/honeyboo7/nuomici-detective-agency/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/honeyboo7/nuomici-detective-agency/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

A pink mochi spot-the-difference detective game for the make.fun competition.

Blink clues. Accuse early. Name the culprit. From 4 of 7 clues you may call the culprit for an early bonus — or keep searching for certainty.

MOCHI DETECTIVE AGENCY — 72 SCENES · 504 CLUES · 6 CASES · 3 SUSPECTS.
Six cases (Who Stole the First Blossom? Who Dimmed the Harbor Lantern?
Who Ate the Cake? Who Moved the North Star? Who Took the Pearl?
Who Melted the Snowman's Nose?), twelve scenes each. Every scene shows a
before/after pair; each of its 7 differences is a clue. Finding one pins
an evidence card to the board with red string: a colour smear, a mark
left behind, a habit trace. The seven cards name traits of one preset
culprit among three suspects — match the evidence to the trait chips,
accuse, and take the CASE CLOSED verdict stamp. A wrong accusation
costs 100 points and sends you back to the board.

- 72 playable deterministic procedural scenes, 7 verified differences per
  scene, 504 total clues (Sakura Garden, Lantern Harbor, Mochi Bakery,
  Star Observatory, Coral Reef, Snow Village — 12 each), each difference
  a real mutation: recolor, vanish, accessory, pattern, grow, shrink.
- Evidence board: every find becomes a numbered evidence card; suspect
  trait chips light up where the evidence matches, and the accuse screen
  lays all seven cards beside the three suspects before the verdict.
- Scene Replay: hold E (or the REPLAY button) and before/after blink-swap
  in sync for up to 2s (7s cooldown) — hiding clues flicker, found ones
  stay ringed. It never marks a position.
- Evidence Pulse: at streak x3+ the board glows around one hiding clue's
  neighbourhood — never the exact spot.
- Witness tips, a 1.9× magnifier lens, countdown timer, star ratings,
  and case files tracking all 72 scenes and their verdicts.
- Click either picture to mark a clue. E replay · H witness tip ·
  M magnifier · A case files · ←/→ scene · 1/2/3 difficulty ·
  Space pause · R retry.

- Play: `node serve.ts`, then open http://localhost:8080
- Screenshots: staged from real gameplay (1280×720)
- Hand in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`

No libraries, no network requests, no external assets — everything is
canvas-drawn and Web-Audio-synthesized in `game/`.
