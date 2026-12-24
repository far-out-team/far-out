# Far Out

A small multiplayer game with private rooms: build animals, change the rules of space, and cook against friends.

- `public/` is the game. `server.mjs` hands it out and passes messages between people in the same room. It stores nothing.
- `render.yaml` tells Render how to run it on the free plan.
- Run it on a computer: `npm install`, then `npm start`, then open http://localhost:10000
- `build.mjs` makes `public/` from the game's source folder. `rooms.js` is the browser's side of rooms and saved progress.
