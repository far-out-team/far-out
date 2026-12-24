# Far Out

A small multiplayer game with private rooms: build animals, change the rules of space, and cook against friends.

- `public/` is the game. `server.mjs` hands it out and passes messages between people in the same room. It stores nothing.
- `worker.js` is the same server for Cloudflare Workers, set up by `wrangler.jsonc`. Put it online with `npx wrangler deploy`.
- Run it on a computer: `npm install`, then `npm start`, then open http://localhost:10000
- `build.mjs` makes `public/` from the game's source folder. `rooms.js` is the browser's side of rooms and saved progress.
