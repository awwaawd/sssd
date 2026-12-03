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
