# Decisions (newest first)

Choices other people's code depends on. Add yours at the top as: date, name: what was decided and where it is in the code.

- 2026-12-26, vidhaan-jain: Battles for more than two people are in `public/labs/animals/group.js`: a tournament (3 to 8 players, one fight at a time while the others watch) and two against two. The host shares one table, `T`, with everything decided so far, and the highest `n` wins, so the next player can take over when the host leaves. In a tournament the first of the two fighters runs the fight; in two against two the host does. A waiting match says what it is in `info.k` (`cup` or `team`).
- 2026-12-26, vidhaan-jain: `makeBattle` can hold four animals (`more`). Fighters 0 and 2 are one team, 1 and 3 the other (`f.tm`). `f.side` is something else: the side a strike swings from. A special move gets its rival as `g`; don't assume there are only two fighters in `F`.
- 2026-12-25, vidhaan-jain: The drawing garden (`public/hub/art.js`) stores a picture as a list of marks, not as an image, and nothing is kept on the server. While you draw, your last marks travel with your position (`d`). All marks are also in a second room called `art`, for friends who come later, and each browser keeps the pictures of its last four rooms (`far-out-art`). Marks refer to flowers, tools, colours and sizes by number, so add new ones at the END of a list and raise its limit in `mark` in `public/shared/net.js`.
- 2026-12-25, vidhaan-jain: Zero gravity (`public/hub/zero.js`) is for everybody in the room. A player shares only `z`, the moment they pressed the button, and each screen counts its own ten seconds. Somebody in a mini game stays on the ground. Anything on the planet that falls should check `zero.active`.
- 2026-12-25, vidhaan-jain: The space game's building is a snow globe (`public/hub/globe.js`). A place chosen there opens the game with `?at=<place id>`. A new place in the space game needs a line in `GLOBE` and a scene in that file.
- 2026-12-25, vidhaan-jain: The planet follows the Crossroads design. Places are laid out by `at` in `public/labs/labs.js`, and the Map (`public/hub/map.js`), the roads and the zone colours follow from there and from `ZONES`. In the design left is +x and up is +z, 5 of its pixels to a metre.
- 2026-12-25, vidhaan-jain: Nothing on the planet pushes one game over another: three equal roads and lights, a random order in the welcome card, and a random road to face when you land. Players find their own favourite.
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
