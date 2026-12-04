# Real-key playtest driver

Plays the job board with real keyboard and mouse events sent through the Chrome DevTools Protocol. `ctl.js` is injected into the page and only reads game state to decide which keys to hold. Every move in the game comes from those key events.

1. Start a Chromium-based browser with remote debugging and open `index.html` (the scripts use `agent-browser`).
2. `./setup.sh` opens the game at 200×125 with shadows off and a 260 m draw distance, so software WebGL reaches about 6 fps.
3. `CDP_HTTP=http://127.0.0.1:<port> MAXMIN=6 node bot.mjs <job-id> [<job-id> …]`. Job ids are listed by `missions.list` in the page. The log goes to `$LOG` (default `/tmp/playtest-log.txt`).

What the driver does:

- Follows the road network between district centres, and stops for red lights, traffic and pedestrians.
- Walks to the vehicle a job needs and presses E.
- Uses G at dump markers and R/F for altitude.
- Reverses out when stuck.

It steers straight at markers on water and in the air, and it drives recklessly in the police jobs. Failures caused by the driver rather than the game are marked as such in `PLAYTEST.md`.
