# Decisions (newest first)

Choices other people's code depends on. Add yours at the top as: date, name: what was decided and where it is in the code.

- 2026-12-25: Music notes travel as `t: [instrument, [[note, when, instrument, number], ...]]` (`public/shared/net.js`). A note is its place on the instrument plus 20 for each octave (`noteCode` in `public/hub/music.js`), and 100 more when it is let go, or 200 more when it was played with Sustain. 400 more means that a loop plays it: those are sent early with their exact time. Players in the garden share one beat: `j: [beats per minute, when beat 0 was, when that was decided, by whom, now, [[player, delay], ...]]`. Whoever changed the speed last decides it. The volume sliders are only for your own ears and are not sent. Only instruments with `hold` in `BAND` stop when you let go. The number goes up by one each time, so nobody hears a note twice. Friends on an older version of the page should reload. New instruments go at the end of `BAND`.
- 2026-12-25: Holding hands travels as `h: [player, 0 no / 1 asking / 2 holding, when]`. Two people hold hands only when both say 2, so nobody can hold a hand without a yes (`public/hub/starstruck.js`).
- 2026-12-25: Starstruck is its own scene, high above the planet at `SKY` in `public/hub/starstruck.js`. In `main.js`, `E` is the world you are in (planet or island): use it for ground, seats and things to bounce on, and `P` only for the planet.
- 2026-12-25: Bonuses for speed and jumping go through `finds.speed` and `finds.jump` in `public/hub/finds.js`. They are off while a game with medals is on, so medals mean the same for everybody.
- 2026-12-25: To make something bouncy, add it to `tops` in `public/hub/world.js`. A seat whose sixth value is 1 or 2 is for lying down.
- 2026-12-25: Things on the planet and in the kitchen that hold still are joined into big pieces (`public/hub/batch.js`). You don't have to do anything: what moves, changes colour or is hidden is drawn on its own again by itself. If you change the points of a shape by hand, set `needsUpdate` on its position, or the change will not show.
- 2026-12-25: Graphics settings change how sharp and how far, never what is in the world. Don't take things away on Light; make them cheaper to draw. `node test/planet.mjs` fails when the planet needs too many pieces.
- 2026-12-25: Make glows on the planet with `P.glow`, not with your own `THREE.Sprite`. All of them are drawn together. Lists that change in every picture need `setUsage(THREE.DynamicDrawUsage)`, or the graphics chip waits for them.
- 2026-12-25: The animal that follows you on the planet (`public/hub/pet.js`) is seen only by you. Showing it to friends needs a new field in `public/shared/net.js`, which the group should agree on first. It uses the lab's own `engine.js`, `evolve.js`, `body.js` and `creature.js`, so a new helper those files borrow from another lab file must be added to `pet.js` too; `node test/planet.mjs` shows when one is missing.
- 2026-12-25: Rewards for exploring are in `FINDS` in `public/hub/finds.js`. Shards, ducks and secrets all count as finds. Medal limits for the mini games are `medal` in `PLAY` in `public/hub/games.js`.
- 2026-12-25: The blue goalkeeper and rival in football come out only when nobody else is near the pitch (`blues` in `public/hub/games.js`).
- 2026-12-25: Pan frying, baking and grilling must be stopped in time (`TIMED` in `public/labs/kitchen/kitchen.js`). Too early leaves the food as it was and is not sent. Too late sends one extra move, `X.` (`tok.burn` in `rules.js`), so every browser judges the same charcoal. Computer chefs never burn anything.
- 2026-12-25: Free cooking and the cook-off use the same marks (`marks` in `public/labs/kitchen/rules.js`). Change the judging there and both change.
- 2026-12-25: A discovery in Universe in a tank is "gold" unless its name is in `EASY` in `public/labs/space/goals.js`. If you add a "Try this" button, add what it does to `EASY`; `node test/tank.mjs` tells you what is missing. "Can you do this?" only suggests gold ones.
- 2026-12-25: New special moves go at the end of `BMOVES` in `public/labs/animals/battle.js`. Two players name a move by its place in that list, so putting one in the middle mixes them up.
- 2026-12-25: The final test in the Lab is acted out by `makeOmen` in `public/labs/animals/omen.js`. A new habitat needs an entry there, or its final test has nothing to show.
- 2026-12-25: Whether a hunt ends in a catch comes from `huntOdds` in `public/labs/animals/engine.js`. Use the same function anywhere else that talks about catching prey.
- 2026-12-25: In Unnatural Selection's World nobody is waiting where you land. Each kind of animal gets a home that suits it (`LIVES` and `homeOf` in `public/labs/animals/life.js`), and its name shows only after you have found it (`S.seen`, saved with your progress). A new real species needs a line in `LIVES`.
- 2026-12-25: The biomes are 320 m apart (`CW` in `world.js`). Plants and rocks are all remembered, but only those near or in front of the camera are drawn (`cull`), so add them with `place`, `fixed` or `grove`, not straight to the scene.
- 2026-12-25: `public/` is the real source of the game. Edit it directly. `build.mjs` is no longer used.
- 2026-12-25: The trailer file is sent by `worker.js`, not straight from Cloudflare, because phones need to ask for parts of a video.
- 2026-12-25: Each place in space keeps its own picture quality (`Qs` in `public/labs/space/game.js`), so one heavy place doesn't make the others blurry.
- 2026-12-25: Mini games share only a round number and a score. Everybody plays the same round on their own screen. The football is moved by whoever touched it last (`public/hub/games.js`).
- 2026-12-24: What a player shares with the room must be listed in two places in `public/shared/net.js`: in `clean`, which limits what is accepted from others, and in `send`. A field missing from either one never arrives.
- 2026-12-24: Never trust what arrives from another player. Limit numbers, shorten text, and use `esc` before showing it on a page.
- 2026-12-24: People can watch matches (`public/shared/match.js`). A change to a match must also work for the people watching.
- 2026-12-24: Unnatural Selection opens straight in the lab. There is no walk-in museum hall, only the skeleton building outside.
- 2026-12-24: The game runs on Cloudflare's free plan. `worker.js` and `server.mjs` do the same job, so a change to rooms must go in both.
- 2026-12-24: Rooms are private and joined by a link. There is no public lobby, no Google sign-in and no Firebase.
- 2026-12-24: Progress is saved in each player's own browser. The server stores nothing. Old saves must keep working after every change.
- 2026-12-24: `public/shared/carried.js` holds animals and progress brought from the first version. Don't change its "at" times, or old saves could replace newer ones.
- From the start: Character names and wording are plain English.
