# Far Out

A small multiplayer game with private rooms: build animals, change the rules of space, and cook against friends.

- `public/` is the game. `server.mjs` hands it out and passes messages between people in the same room. It stores nothing.
- `worker.js` is the same server for Cloudflare Workers, set up by `wrangler.jsonc`. Put it online with `npx wrangler deploy`.
- Run it on a computer: `npm install`, then `npm start`, then open http://localhost:10000
- `public/shared/rooms.js` is the browser's side of rooms and saved progress. `build.mjs` and the `rooms.js` beside it are left over from the old setup and are not used.
- Building it with friends? Start with `CLAUDE.md`, `TASKS.md` and `DECISIONS.md`.
