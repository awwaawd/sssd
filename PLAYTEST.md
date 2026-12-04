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
| Taxi | 8 fares between districts, 2 VIP fares | Stop at the pickup, then drive to the drop-off and stop again. VIPs pay more but cancel if you run a red, crash or hit anyone |
| Courier | 4 routes | Three road stops; stop at each one |
| Race | 5 circuits | Road checkpoints against the clock; cars stall off-road, so stay on the road |
| Work | Quarry haul | Dump truck: load at the quarry, then press G at the port drop |
| Water | Keys harbour run | Boat: pass every buoy around Shoeless Keys |
| Air | Coastal flight | Plane: fly through 7 rings, then land on the VCIA runway and stop |
| Explore | District sightseeing, District tour | Walk to each district sign; finish the J tour |
| Police | Getaway, Most wanted | Earn one (or three) wanted stars, then lose the police without getting busted |
| Driving | Wait for green, Driving test | Stop at a red light and go on green; drive Emerald Springs → Vice Beach with no offences |
| Challenge | Top speed, Emergency stop, Cloud base | Reach 110 mph; stop from 90 mph inside a marker; climb to 350 ft and land |
| Collectibles | 12 seashells | Pink shells on the district pads (dots on the minimap), $25 each |

### How the missions were tested

- **Real browser input:** on a fresh save the tutorial started by itself. Pressing E next to the car got in and advanced it to step 2. Holding W drove the car to 57 mph, and holding Space stopped it. Pressing O opened the board (then 25 jobs; now 31), paid $50 and finished the tutorial. A real mouse click on a job's Start button started a taxi fare.
- **Mission logic only:** a test script placed the right vehicle (or the player) on each step in turn, with speed 0 and the dump bed raised where needed. All 24 scripted jobs completed and paid out. The District tour job was not scripted; it completes when the J tour is finished. This proves the step, stop, dump, ring, landing and on-foot checks, not that each route is comfortable to drive.
- **Marker placement:** every ground marker was checked against the game's own ground and collision rules. Road and pad markers sit on drivable ground with no wall, buoys are on water, and sign markers are walkable. Two markers were inside buildings and were moved to the nearest free spot.
- **Police and driving jobs (scripted):** Getaway and Most wanted completed when the wanted level was raised and then cleared. A simulated bust during Getaway failed it with "Busted · the police caught you". A crash during a VIP fare failed it with "Job failed · you crashed into traffic". In Wait for green, stopping 30 m from a red signal advanced the job, and crossing the line on green completed it with no wanted star. The driving test completed when its checkpoints were visited in order. The game clock was moved forward to cycle the lights.
- **Not yet driven end to end with real keys:** every job, because the game runs below 1 fps in software WebGL here. Race time limits are estimates (route length at about 36 units/s), so they may be too tight or too loose.

## Traffic, lights, pedestrians and police (added 2026-12-04)

- **Traffic:** 10 cars drive the roads between districts in the right-hand lane. At each district centre they follow a curve onto a new road instead of turning on the spot. They brake for the player and for cars ahead going the same way. Driving into one knocks your car back.
- **Traffic lights:** each of the 16 roads into a district centre has a signal 22 m before the junction. Roads at each junction take turns: 14 s green, then 2 s amber. Traffic stops at the line on red, and on amber unless it's already too close to stop. Running a red in a car (crossing the stop line toward a red signal above about 9 mph) adds a wanted star.
- **Passing:** a traffic car held up by the player for 3 s honks, pulls into the other lane to pass, then moves back. Oncoming traffic doesn't yield to a car that's passing, so the two can overlap.
- **Pedestrians:** 16 people walk between random spots in the six districts, pausing now and then. They jump aside when you drive at them above walking speed. If you hit one above about 27 mph, they fall over and get back up somewhere else 5 s later.
- **Wanted level:** crashing into traffic above about 13 mph, or knocking someone down, adds a star (up to 3). The stars and police messages appear under the district banner.
  - **The chase:** a police car with a flashing light bar spawns about 100 m away and chases you. Its top speed rises with each star: 54, 59 and 65 mph. Your car tops out near 57 mph.
  - **Busted:** if it stays within 7 m while you're on foot or below about 7 mph for 2.5 s, you're busted. You're fined $50 per star, and the wanted level clears.
  - **Escaping:** stay more than 150 m away for 12 s and you lose a star, and the police leave once all the stars are gone.
- **Tested:** the game loads with no errors. All 10 cars, 16 pedestrians, 16 signals and the police car are created, and the cars kept moving through the capture. Draw calls are about 170 before the new parts; the signals add two instanced draws.
- **Scripted checks (teleport, not real keys):**
  - With the player's car parked 8 m ahead of a traffic car in its lane, the traffic car slowed to 0.03 units/s and stopped about 1.8 m later. Placing the player's car 2 m from a traffic car at speed 20 reversed it to about −0.4. Driving at a pedestrian at speed 10 made them jump about 4 m aside.
  - A traffic car stopped 1.35 m before the line on red, then curved onto the next road, moving at most 1 m per 0.05 s step.
  - Over 200 simulated seconds, traffic made 54 turns and no car was stuck for more than 13 s, so there was no gridlock. A traffic car does wait as long as the player stands in its lane.
  - Hitting a pedestrian at speed 20 knocked them down and added a star. A crash into traffic also added a star.
  - A traffic car stuck behind the player on foot waited 3 s, pulled out, passed 6.5 m away and was back in its lane after 6.9 s. Crossing a stop line on red added a star right at the line, and crossing on amber didn't.
  - The police car spawned 108 m away and closed to 30 m in 4 s. Parking next to it busted the player and fined $50. Holding the player 400 m away lost the police after 12 s.
- **Not tested with real keys:** all of the above, because of the frame rate here.

## Real-key playtest (added 2026-12-04)

This round used real keyboard and mouse events sent through DevTools (`Input.dispatchKeyEvent`, `Input.dispatchMouseEvent`), with no teleporting. A small driver script read the game state and chose which keys to hold: it follows the road between district centres, stops for red lights, traffic and pedestrians, walks to vehicles and presses E, opens the board with O, and clicks Start. To get a drivable frame rate in software WebGL, the test browser ran at 200×125 with shadows off and a 260 m draw distance. That gave about 6 fps, so game time ran at about a third of real time. Each game step is still capped at 0.05 s, so the driving physics were the same as normal.

| Job | Result with real keys |
| --- | --- |
| Getting started (tutorial) | Passed: walked to the car, E, drove to the marker, O. Paid $50 |
| Taxi Vice Beach → Emerald Springs | Passed, paid $260. The car picked up a wanted star on the way and was busted ($50 fine); the fare carried on |
| Courier: Beach parcels | Failed (out of time) because of a bug found here: the car stuck on a sign post in the road (fixed below) |
| Race: Fort Dash | Failed at first because of a bug found here: the clock started 662 m from the start (fixed below). Rerun after the fix: passed, paid $207 |
| Wait for green | First step passed (stopped at a red). The bot then drove off the wrong way, which exposed a dead end (fixed below) |
| Taxi Vice Beach → Shoeless Keys (after the fixes) | Passed, paid $229, driving past the spot where the sign post used to block the road |
| Seashell | One picked up while driving; paid $25 |
| District sightseeing (second session) | First two signs reached on foot with real W/A/D, including the moved Shoeless Keys sign. Stopped by the test's 4-minute cap on the long walk to Grassrivers, not by a bug |
| Quarry haul (second session) | Passed, $420: walked to the dump truck, E, loaded at the quarry face, stopped at the port and pressed G |
| Keys harbour run (second session) | Reached buoy 6 of 7 in the boat with real keys. It caught on the island shore on the way to buoy 7 when the 4-minute test cap ended the run; the route to buoy 7 needs a check for a clear water line |
| Top speed (second session) | Passed, $150 |
| Emergency stop (second session) | Passed, $180: above 90 mph, then stopped inside the Emerald Springs marker, waiting at red lights on the way |
| Getaway (second session) | First try: got the star, then the car pinned against the road edge over water while fleeing (bug 5). After the fix: the driver rammed traffic up to three stars, snagged on a kerb, and the police busted it. The job failed with "Busted · the police caught you" and a $150 fine, which is the intended result |
| Driving test (second session) | Passed, $220, stopping at red lights along the route |
| VIP Vice Beach → Mount Kalaga (second session) | Passed, $380, with no offences |
| Coastal flight (third session) | Passed, $500: took off, flew all seven rings, landed on the VCIA runway and stopped. The player was placed next to the plane before the job; every input after that was real |
| Cloud base (third session) | First try failed (out of time): the plane ran along the ground into the invisible map edge at x = −1100 and was held there at 7 mph, too slow to climb (bug 6). After the fix: passed, $220 (climbed past 350 ft, landed and stopped) |
| Keys harbour run (third session) | Buoys 1–6 reached with real keys from the marina in under 30 s. Buoy 7 sits east of Shoeless Keys while buoy 6 is west of it, so the boat has to go back round the north side; the straight line, which the minimap line also shows, runs over the island. The test driver only steers straight at markers, so it beached there |
| Keys harbour run (fourth session, new route) | Passed, $300: all seven buoys and back to the marina in under 40 s, with no beaching |
| Taxi Emerald Springs → VCIA (fourth session) | Passed, $210 |
| Courier: Inland supplies (fourth session) | Parcel 1 delivered; the 4-minute test cap ran out on the way to parcel 2 |
| Race: Zoo Run (fourth session) | Out of time at the last checkpoint. The driver stopped at every red light (about 20 s in total), and the limit assumed no stops. Race limits are now looser (route length ÷ 30 m/s + 20 s, was ÷ 36 + 12) |
| J district tour (fourth session) | Several stops reached by car; the 4-minute cap ended the run part-way round |
| Most wanted (fourth session) | Reached three stars with real crashes, lost one, then picked it up again by hitting traffic while fleeing; the cap ended the run. The test driver drives recklessly while fleeing |
| VIP Grassrivers → Emerald Springs (fifth session) | Passed, $380, no offences |
| Courier: Beach parcels (fifth session) | Passed, $220 (less a $50 bust on the way), through the road where the sign post used to block |
| Taxi Vice Beach → Emerald Springs (fifth session) | Passed again, $260, picking up several wanted stars from traffic on the way (bug 11) |
| Wait for green (fifth session) | Failed with "you ran a red light": the driver was held up by traffic, reversed to get free and backed over a stop line on red. The game counting that is reasonable |
| Race: Coastal Sprint (fifth session) | Out of time: the driver wandered off the route at the east edge of Vice Beach |
| Most wanted (fifth session) | Reached three stars again; the driver then caught on a pad corner while fleeing in a straight line |
| Wait for green (sixth session) | Passed, $120: stopped before the line on red, waited, went on green with no star |
| Taxi VCIA → Mount Kalaga (sixth session) | Passed, $283 |
| VIP Grassrivers → Emerald Springs (sixth session) | Failed 12 s in with "you crashed into traffic" while still driving to the pickup, before the judge was aboard (bug 12) |
| Courier: Fort and port (sixth session) | Ran out of time: the car spent about 2.5 minutes wedged in the inside corner where the Mount Kalaga pad, the water and the road meet, at (−1, −325). The driver reversed and drove back in each time; a player would turn while reversing |
| Race: Fort Dash, second run (sixth session) | The driver waited indefinitely at the Mount Kalaga junction because two roads' signals overlap there (bug 13) |

Bugs found and fixed:

- **Sign posts in the road.** Three of the six district signs (Shoeless Keys, Grassrivers and Emerald Springs) stood with a post in a road lane. Each post has a collision box, so a car that touched one stopped dead in the middle of the road. This bug is in the base build. Those signs, with their posts and collision boxes, now move to the nearest clear spot beside the road at load, and the sightseeing markers follow them.
- **Timed jobs started the clock straight away.** Races, taxis, couriers, the driving test and VIP fares started timing when you accepted the job, even from the other side of the map. Fort Dash gave 19 s with the start 662 m away. The clock now starts at the first marker, and the timer says "Clock starts at the first marker" until then. Challenges whose first step is the task itself (top speed, climb) still time from the start.
- **Cars stuck to walls with a phantom speed.** Driving into a building held the car against it, with the speedometer showing about 21 mph while the car stood still. A car that is pressed against something now bounces back.
- **Cars stopped dead at road edges (bug 5).** In the base build, a car whose next step would leave solid ground (a road edge over water, a shoreline) simply doesn't move, and holding W keeps a phantom speed. Cars, the truck and boats that are pressed against a wall or an edge now try the move at up to ±60° from their heading and slide along the first clear direction, turning slightly to follow it; if nothing is clear they bounce back. With W held at 25° into the water edge of the Vice Beach–Emerald Springs road, the car slid along the edge from 341 m to 684 m at full speed instead of stopping.
- **Vehicles soft-locked at the map edge (bug 6).** The world ends at ±1100 with an invisible wall and no message. A vehicle that reaches it stays held against it at a crawl, and the plane can't climb below about 25 mph. A vehicle within 10 m of the edge and heading outward is now turned back towards the island, with the note "Edge of the map · turning back". With the plane parked at the west edge facing out and only W held, it turned round, took off and climbed to 115 when R was added.
- **Wanted stars for being hit (bug 11).** Any traffic car within 3.4 m of a moving player counted as "crashed into traffic", even when it turned into you at a junction or hit you from behind. That handed out stars during ordinary jobs and could get you busted mid-fare. Now it's only your fault, and only knocks your car back, when the traffic car is ahead of you in your direction of travel. Check: a traffic car 2.2 m behind a player moving at 10 m/s gave no star and left the speed alone; the player driving into the back of one still got a star and was knocked back.
- **Boat route crossed land.** In the Keys harbour run, buoy 7 sat on the far side of Shoeless Keys from buoy 6, and the buoy 5 → 6 leg also clipped land. The buoys are now placed so every leg is open water, and the run ends "Back to the marina" round the north side.
- **Tutorial marker on the far side of the map.** Step 2 always pointed at the road out of Vice Beach, even after you got into the Grassrivers car (475 m or more away). It now points at the road out of whichever district your car is in (75 m away in the Grassrivers check).
- **No hint when the job's vehicle is far away.** When the boat or plane a job needs is more than 250 m away and you're not in a car, the objective now adds "Tip: take a car most of the way, then walk."
- **VIP fares and the driving test failed before they began (bug 12).** A bump on the way to the VIP pickup, or before the driving test's first checkpoint, failed the job. Offences now count only once the passenger is aboard or the test has started. Checked: a crash before pickup was ignored, and a crash after pickup failed the fare with "Job failed · you crashed into traffic".
- **Red-light stars from the wrong road (bug 13).** The roads into Mount Kalaga from Emerald Springs and from VCIA meet at a narrow angle and overlap 22 m from the centre, so a car there counted as being on both roads. Their lights alternate, so a player crossing on green could get a star from the other road's red. Only the road whose centre line the car is closest to now counts. Checked: crossing on the green VCIA road added no star, and crossing on the red Emerald Springs road still did.
- **Wait for green could not be finished after driving away.** If you stopped at a red light and then drove off somewhere else, the second step could never complete. Leaving the light now resets the job to "stop at a red light", with a message.

Not covered by real-key runs in the time available: the rest of sightseeing, the full J tour and Most wanted (both started, not finished), the other courier and race routes, and the remaining taxi fares. Those were covered only by the earlier scripted checks.

Polish notes from watching the runs (not changed):

- Inside corners where a district pad meets the water next to a road, as at the Mount Kalaga pad's corner (−1, −325), can trap a car until you reverse and turn.
- At busy district centres, traffic can still hold you up for a few seconds when cars and the player wait on each other.




- Traffic and the player can wait on each other at a district centre for a few seconds until the traffic car pulls round.
- The wanted level can rise during ordinary jobs from small bumps with traffic, and a bust doesn't affect the job you're on.
