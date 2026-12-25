# Far Out

What it is: a free multiplayer browser game. You explore an alien planet with three games inside: Unnatural Selection (build animals and fight with them), Universe in a tank (change the rules of space) and Recipe for Disaster (cook, and cook against friends). Friends join a private room through a link.
Live game: https://play.far-out-game.workers.dev

Built with: plain JavaScript, HTML and CSS, with Three.js for the 3D (already in `public/shared/three.min.js`). There is no build step. It needs Node 22.19 or newer (the game itself runs on 20, but the tests and publishing do not).

How to run it:
1. Once: `npm install`
2. `npm start`, then open http://localhost:10000
3. After changing anything in `public/`, stop it with Ctrl+C, start it again and reload the page. The server reads the files only when it starts.

To try it with two players, open the room link in a second, private browser window.

## Who owns what

Nobody has been given a part yet. Replace each [name] with a first name or nickname only, because this repo is public. Until then, ask your person which part they are working on.

- [name]: Unnatural Selection, `public/labs/animals/`
- [name]: Universe in a tank, `public/labs/space/`
- [name]: Recipe for Disaster, `public/labs/kitchen/`
- [name]: the planet, `public/hub/`, `public/index.html` and `public/labs/labs.js` (the list of places), `public/photos/`, `public/trailer/`
- [name]: rooms, saving and going online, `public/shared/`, `server.mjs`, `worker.js`, `wrangler.jsonc`

Every part uses `public/shared/`. Tell the group before changing it, and have only one person change it at a time.

## Rules for every Claude

- Read TASKS.md and DECISIONS.md before starting.
- Never work on main. Make a new branch for each task.
- Stay in the area of the person you are working for. Ask them before changing anything outside it.
- Do one small task per branch.
- Test the change before you commit it (see below), and commit when it works.
- Don't push. Your person does that in GitHub Desktop. The one exception is when your person asks you to push.
- When a task is done, tick it off in your person's section of TASKS.md.
- If you make a choice other people's code depends on, add it to DECISIONS.md.
- Never save passwords or API keys in this folder.
- This repo is public. Don't put emails, phone numbers or full names in files or commit messages.
- Edit the files in `public/` directly. Don't run `build.mjs`. It is left over from the old setup and empties `public/` first.
- Many lines in this code are very long. Change only the part you need and don't reformat files, or everyone gets conflicts.

## Putting the game online

Merging on GitHub does not change the live game. It goes online only when it is published to Cloudflare, from the one computer that is signed in there. After merging, ask the person with that computer to publish.

For that person's Claude, and only when they ask: get the latest main, run the tests, then `npx wrangler deploy`, then check the live game.

## Tests

Start the game first, then run one in another terminal. They open a hidden Chrome. On Windows it is found by itself; elsewhere set `CHROME` to where Chrome is.

- `node test/room.mjs` and `node test/tough.mjs`: private rooms. Run these after any change in `public/shared/`, `server.mjs` or `worker.js`
- `node test/games.mjs`, `node test/gamesroom.mjs`, `node test/places.mjs`: the planet
- `node test/battle.mjs`, `node test/edit.mjs`, `node test/share.mjs`, `node test/world.mjs`: Unnatural Selection
- `node test/spaceperf.mjs`: how smoothly space runs
- `node test/duel.mjs animals` (or `space`, `kitchen`): a match between two players
- `node test/watch.mjs animals` (or `space`, `kitchen`): watching a match

`SITE=https://play.far-out-game.workers.dev/` in front of a command tests the live game instead (in Git Bash or on a Mac).
