# Wildflower Valley

Iris's horse website, with a welcome page, a horse learning area, and a playable 3D valley. Bears, wolves, snakes, frogs, birds, rabbits, and deer wander without hurting you.

Run `node server.cjs` and open http://localhost:4183. No installation or build is required. Use `node --test tests/game.test.cjs` for gameplay checks. With npm installed, `npm start` and `npm test` also work. Set `PORT` to override the preview port. Opening files directly supports learning and the illustrated game fallback; 3D modules need HTTP hosting.

The home page links to `game.html` and `learn.html`. The small Menu box returns to the home page. Learning includes a clickable anatomy diagram, coat colors, care and behavior lessons, and a three-question quiz. Further reading links to the British Horse Society, RSPCA, World Horse Welfare, and the American Museum of Natural History.

- WASD / arrow keys: move. Shift: gallop. Space: jump.
- Gallop toward the river and press Space near the bank for a longer leap. Short jumps do not cross the water; an unfinished crossing returns you to the bank.
- Scroll to zoom the 3D camera. WebGL graphics include an animated horse, textured coats, grass, woodland, water, sunlight, and shadows. The illustrated view remains available automatically if 3D cannot initialize.
- Click and hold in the meadow to steer with a mouse or touchscreen.
- Walk up to a person to pick up a quiet rider. Press E to let them off.
- Start with 500 coins. Open the coat collection to buy and wear six horse looks; the spotted coat is free.
- Collect meadow coins or step into the golden race ring northeast of spawn. Follow eight flags and race a deer, wolf, and rabbit to earn more coins.
- Coins, purchased coats, selected coat, and adventure goals save in this browser. The world and collectible coins reset on reload.

The site is static HTML, CSS, Canvas, and WebGL JavaScript. Three.js 0.170.0 is vendored locally with its MIT license in `vendor/THREE-LICENSE.txt`. Optional Google Fonts have local system fallbacks. There are no accounts, payments, analytics, or required remotely hosted game assets.

Pushes to main go live automatically within about two minutes. Local edits do not publish until pushed.
