# Far Out

What it is: a free multiplayer browser game. You explore an alien planet with games inside: Unnatural Selection (build animals and fight with them), Universe in a tank (change the rules of space), Recipe for Disaster (cook, and cook against friends) and History Lab (change moments in history, together or as a race; its building is on the Flipside) and Root of All Evil (grow plants that survive, fly as a bee, fight turf wars; on the Flipside too). Friends join a private room through a link.
Live game: https://play.far-out-game.workers.dev

Built with: plain JavaScript, HTML and CSS, with Three.js for the 3D (already in `public/shared/three.min.js`). There is no build step. It needs Node 22.19 or newer (the game itself runs on 20, but the tests and publishing do not).

How to run it:
1. Once: `npm install`
2. `npm start`, then open http://localhost:10000
3. After changing anything in `public/`, stop it with Ctrl+C, start it again and reload the page. The server reads the files only when it starts.

To try it with two players, open the room link in a second, private browser window.

## Who does what

People are named by their GitHub username.

- PrishaMittal and vidhaan-jain, co-owners: ideas and basic gameplay
- Shreehansolo: improving the gameplay, and the physics behind it

The work is split by kind, not by folder, so two people can need the same file. That is why everybody claims a task and its files in TASKS.md first.

## Where things are

- `public/labs/animals/`: Unnatural Selection
- `public/labs/space/`: Universe in a tank
- `public/labs/kitchen/`: Recipe for Disaster
- `public/labs/history/`: History Lab. Its events are in `data/`, explained in `data/README.txt`
- `public/labs/plants/`: Root of All Evil. `engine.js` has all rules, real plants and texts (it runs in Node too), `plant.js` draws a plant from its parts, `scene.js` the habitats, `fly.js` the bee, `turf.js` the turf war, `friends.js` playing it together, `game.js` the rest. Its building is `public/hub/root.js`
- `public/hub/`, `public/index.html`: the planet you walk on. `public/labs/labs.js` is the list of places
- `public/shared/`, `server.mjs`, `worker.js`: rooms, saving and going online. Every part uses `public/shared/`, so tell the group before changing it
- `public/photos/`, `public/trailer/`: the public photo and video pages

## Rules for every Claude

- Read TASKS.md and DECISIONS.md before starting.
- Never work on main. Make a new branch for each task.
- Before starting, claim the task: write it in your person's section of TASKS.md with the files or folder it will change, and ask your person to tell the group.
- Look at open pull requests and everyone's claimed tasks first. Your person can see claims only once they are on GitHub, so ask them to check with the group too. If somebody has claimed a file you need, stop and tell your person. One goes first and merges, then the other pulls and starts.
- Change only the files you claimed. If you need another one, ask your person, then add it to the claim.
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

- `node test/plants.mjs`: Root of All Evil: its rules, growing, flying, turf wars, its door, two players, a challenge with somebody watching, a phone
- `node test/history.mjs`: History Lab, alone, at its door, with two players, with somebody watching and on a phone
- `node test/room.mjs` and `node test/tough.mjs`: private rooms. Run these after any change in `public/shared/`, `server.mjs` or `worker.js`
- `node test/games.mjs`, `node test/gamesroom.mjs`, `node test/places.mjs`, `node test/roads.mjs`, `node test/globe.mjs`, `node test/beast.mjs`, `node test/art.mjs`, `node test/artjoin.mjs`, `node test/zero.mjs`, `node test/map.mjs`, `node test/unlocks.mjs`, `node test/petroom.mjs`: the planet
- `node test/tunnel.mjs`: jumping into the tunnel, the fall, the far side, its caves and its ice, and all of it with a friend
- `node test/feel.mjs`: walking speed, jumps, the view that comes round behind you, and slopes. `QUIET=1` in front makes it quick
- `node test/snow.mjs` (or `alone`, `two`, `phone`): the Flipside's maps, zero gravity, launch pads and snowballs there
- `node test/rides.mjs` (or `alone`, `two`, `phone`): the rollercoaster, the ferris wheel and the tallest building on the Flipside
- `node test/turn.mjs`: looking around while you walk, with a mouse and on a phone
- `node test/back.mjs`: every way back out, deleting your own animals, and the tip about Shift
- `node test/battle.mjs`, `node test/edit.mjs`, `node test/share.mjs`, `node test/world.mjs`: Unnatural Selection
- `node test/group.mjs unit` (or `cup`, `team`, `leave`, `watch`): tournaments and two against two, with four or five browsers. `node test/fourperf.mjs` measures how smooth they are
- `node test/spaceperf.mjs` and `node test/wildperf.mjs`: how smoothly space and the animal World run
- `node test/duel.mjs animals` (or `space`, `kitchen`): a match between two players
- `node test/watch.mjs animals` (or `space`, `kitchen`): watching a match

`SITE=https://play.far-out-game.workers.dev/` in front of a command tests the live game instead (in Git Bash or on a Mac).
