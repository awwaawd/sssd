# Leonida v123 playtest

Build: `index.html` (SHA-256 `5055b6d3…ba325`), opened from `file://` in headless Chromium. Date: 2026-12-03.

## Method

The tester sent all inputs as real browser key events (Chrome DevTools `Input.dispatchKeyEvent` keyDown/keyUp, held for durations), not by calling game functions. The game's own debug globals (`window.leonida`, `window.tourProgress`) and HUD text were read to confirm each result. A small closed-loop script held A/D to steer along the road between district centres.

## Controls

From the in-game help (toggled with **H**; the hint shows "H · Controls"):

| Key | Action | Tested |
| --- | --- | --- |
| W / ↑, S / ↓ | Walk forward/back · accelerate/reverse | ✅ (letters only) |
| A / ←, D / → | Turn · steer | ✅ (letters only) |
| E | Enter / exit nearby vehicle (within 7 m) | ✅ car |
| Space | Brake | ✅ |
| J | Start / cancel district tour (replay after completion) | ✅ start |
| R / F | Climb / descend in aircraft | ❌ not tested |
| P | Route phone (pick destination) | ❌ not tested |
| T | Cycle time of day | ❌ not tested |
| C | Cycle camera | ❌ not tested |
| M | Hide HUD | ❌ not tested |
| X | Recover to district centre (also exits the vehicle) | ❌ not tested |
| H | Toggle controls panel | ❌ not tested |
| G | Toggle quarry vehicle raise (only in that vehicle, not in help) | ❌ not tested |
| V | Reference view (hides HUD, not in help) | ❌ not tested |
| O | Open / close the job board (Esc also closes it) | ✅ |

## Verified

- **Boot:** loads with `bootErrors` empty; HUD shows district "Vice Beach", "On foot", "E · Enter car".
- **Walking:** holding W moved the player ~10 m forward, A turned left (+0.62 rad in ~3 s), S walked backward.
- **Enter vehicle:** E next to the red car at Vice Beach switched to `ride: "car"`; HUD shows "E · Exit car" and "0 mph · car".
- **Driving:** holding W reached the car's top speed of 52 units/s (HUD "116 mph"); A/D steer.
- **Braking:** holding Space slowed the car from 52 to under 1 unit/s within about 1 s of game time (HUD 116 → 39 → 14 → 5 → 0 mph).
- **Exit / re-enter:** E with the car stopped places the player 3 m beside it ("On foot"); E again re-enters.
- **Tour:** J starts the tour ("Tour 0/6 · Vice Beach · J to cancel"), shows a mint ring marker and minimap route. Driving the car along the roads triggered all six checkpoints in order: Vice Beach → Shoeless Keys → Grassrivers & Wildland Zoo → Emerald Springs & Quarry → VCIA & Port Gellhorn → Mount Kalaga & Fort Leonida. The HUD then showed "Tour complete · All six districts visited" and "Tour complete · J to replay"; `tourProgress = {entered: 6, completed: true}`.

## Blockers and caveats

- **Low frame rate in software WebGL.** On a machine without a GPU (ANGLE/SwiftShader, 1 CPU core), the game ran at roughly 1 frame per second at 1440×900 and 640×400. A blank page ran at 47 fps. The scene issues about 1,700 draw calls per frame. This matches the earlier report that the browser "stalled": it is slow, not frozen. The loop caps each step at 0.05 s, so game time runs much slower than real time on slow hardware. It has not been measured on real GPU hardware.
- **Off-road means stuck.** Cars can only move where the ground is at least 1.4 high (roads and district pads). The roads between districts are 18 wide. Leaving the road at a pad edge, onto the shoreline, stopped the car until it reversed. Steering aimed straight at a district centre drove off the road. Following the road line worked. This is expected from the collision rules, but players should know about it.
- **Checkpoint 1 is free.** The tour starts at Vice Beach, where the player spawns, so the first checkpoint triggers almost immediately.
- **Not tested:** boat, plane (R/F, and the rule that you must land before exiting), utility/quarry vehicle (G), swimming, phone routing (P), time of day (T), camera modes (C), HUD toggles (M/H/V), recovery (X), arrow keys, J cancel/replay, touch/mobile layout, and audio. A video recording was attempted but the capture encoder could not keep up on this machine, so only screenshots were captured.

## Missions and things to do (added 2026-12-04)

A first-run tutorial starts automatically. After it, press **O** for the job board. The yellow panel under the logo always shows the current objective, the distance to the next marker and the time left. A yellow beam marks the next marker in the world, and a yellow dashed line on the minimap points to it. If a job needs a vehicle you're not in, a yellow arrow floats over the nearest one. Cash and best times are saved in the browser.

| Category | Jobs | What you do |
| --- | --- | --- |
| Start | Getting started (automatic) | Get in the car, drive to a marker, open the job board. Pays $50 |
| Taxi | 8 fares between districts | Stop at the pickup, then drive to the drop-off and stop again |
| Courier | 4 routes | Three road stops; stop at each one |
| Race | 5 circuits | Road checkpoints against the clock; cars stall off-road, so stay on the road |
| Work | Quarry haul | Dump truck: load at the quarry, then press G at the port drop |
| Water | Keys harbour run | Boat: pass every buoy around Shoeless Keys |
| Air | Coastal flight | Plane: fly through 7 rings, then land on the VCIA runway and stop |
| Explore | District sightseeing, District tour | Walk to each district sign; finish the J tour |
| Challenge | Top speed, Emergency stop, Cloud base | Reach 110 mph; stop from 90 mph inside a marker; climb to 350 ft and land |
| Collectibles | 12 seashells | Pink shells on the district pads (dots on the minimap), $25 each |

### How the missions were tested

- **Real browser input:** on a fresh save the tutorial started by itself. Pressing E next to the car got in and advanced it to step 2. Holding W drove the car to 57 mph, and holding Space stopped it. Pressing O opened the board (25 jobs), paid $50 and finished the tutorial. A real mouse click on a job's Start button started a taxi fare.
- **Mission logic only:** a test script placed the right vehicle (or the player) on each step in turn, with speed 0 and the dump bed raised where needed. All 24 scripted jobs completed and paid out. The District tour job was not scripted; it completes when the J tour is finished. This proves the step, stop, dump, ring, landing and on-foot checks, not that each route is comfortable to drive.
- **Marker placement:** every ground marker was checked against the game's own ground and collision rules. Road and pad markers sit on drivable ground with no wall, buoys are on water, and sign markers are walkable. Two markers were inside buildings and were moved to the nearest free spot.
- **Not yet driven end to end with real keys:** every job, because the game runs below 1 fps in software WebGL here. Race time limits are estimates (route length at about 36 units/s), so they may be too tight or too loose.

## Traffic and pedestrians (added 2026-12-04)

- **Traffic:** 10 cars drive the roads between districts in the right-hand lane and pick a new road at each district centre. They brake for the player and for cars ahead. Driving into one knocks your car back.
- **Pedestrians:** 16 people walk between random spots in the six districts, pausing now and then. They jump aside when you drive at them above walking speed. They don't take damage.
- **Tested:** the game loads with no errors. All 10 cars and 16 pedestrians spawn, and the cars kept moving through the capture. A wide shot shows cars in their lane on the Vice Beach roads and a pedestrian on the pad. Draw calls are about 170.
- **Scripted checks (teleport, not real keys):** with the player's car parked 8 m ahead of a traffic car in its lane, the traffic car slowed to 0.03 units/s and stopped about 1.8 m later. Placing the player's car 2 m from a traffic car at speed 20 reversed it to about −0.4. Driving at a pedestrian at speed 10 made them jump about 4 m aside. No errors.
- **Not tested with real keys:** all of the above, because of the frame rate here.
