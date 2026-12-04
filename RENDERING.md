# Render quality pass

The pass is one `<script>` block at the end of `index.html`. It runs after the original game code and changes only how the world is drawn, not gameplay, collisions or the tour.

## What it changes

- **Static batching.** On the fifth rendered frame, the pass merges every opaque, untextured mesh that hasn't moved since frame 2 into shared buffers. Meshes using the game's shared colour materials become one vertex-coloured batch per 260 × 260 tile. Any other material gets its own batch per tile. Vehicles, the player, the tour marker, the train, animals and anything animated stay separate. This merges about 4,600 meshes and cuts draw calls from about 1,700 to about 140 per frame.
- **Sun shadows.** Soft shadow maps (2048², PCF soft) cover an area 170 units across that follows the player or vehicle. Buildings, palms, props, vehicles and the player cast shadows. The sun direction changes with time of day, so sunset shadows are long.
- **Sky dome.** A gradient sky with a sun disc, sun halo and horizon glow, plus stars at night. Fog uses the sky's horizon colour so distant terrain blends into it.
- **Car paint, glass and tyres.** Drivable cars use clear-coated paint and glossy glass that reflect a prefiltered copy of the sky. Tyres are matte. Only these materials sample the environment map, because image-based lighting on the whole world halved the frame rate in software WebGL.
- **Water.** Small wave normals feed a Fresnel sky reflection and a sun glint, added on top of the original shoreline and foam shader.
- **Resolution.** Pixel ratio cap raised from 1.6 to 2.
- **Time of day.** T now cycles day, sunset and night light, sky, fog and exposure together.

## Checklist and rounds

No outside reference images were used. Each round was scored against this checklist (✅ met, ⚠️ partly met, ❌ not met):

1. Sun shadows under buildings, palms, vehicles and the player
2. Gradient sky with sun and horizon glow, and stars at night
3. Fog matches the sky horizon
4. Car paint and glass reflect the sky without washing out the body colour
5. Water reflects the sky with Fresnel and sun glint
6. Pixel ratio up to 2 with antialiasing
7. Under 300 draw calls per frame
8. No boot errors and no gameplay changes

| Round | Change | Result |
| --- | --- | --- |
| 0 (original build) | none | 1 ✅ (no boot errors); 1,700 draw calls, no shadows, flat clear-colour sky |
| 1 | Batching, shadows, sky, world-wide environment lighting, car paint | Shadows and 141 draw calls ✅. The red car washed out to pink ❌. World-wide environment lighting halved the frame rate in software WebGL (0.58 → 0.31 fps at 960×600) |
| 2 | Environment map only on cars; matte clearcoat, no metalness | Car colour fixed ✅. Sunset too dark ⚠️ |
| 3 | Brighter sunset ambient | Little visible change: roads at sunset still very dark ⚠️. Sky and water barely in frame from the high camera, and night not captured |
| 4 | Sunset sun raised (elevation 0.2 → 0.34), stronger fill light and exposure; eye-level and night captures | Sunset roads read as dark grey asphalt, not black ✅. Eye-level shots show the sky gradient, the sea reflecting it, and stars and lamp light pools at night ✅. All 8 items met. Draw calls: about 140 by day, about 290 at night |

## Caveats

- All screenshots were taken in software WebGL (SwiftShader, 1 CPU core) at 1440×900 with a device pixel ratio of 1, because 2× captures timed out. The frame rate on a real GPU has not been measured. In software the game stays at roughly 0.3–0.6 fps, limited by pixel fill, not draw calls.
- The batch is built on frame 5. If an object starts moving only after a rare event, it is frozen in the batch. The pass excludes every object that was seen moving or changing visibility while testing T, J, V, G and riding the boat and plane, but new animated props added later must be added to `dynamicRoots`.
- The models themselves (box geometry, low-poly palms) are unchanged. This pass improves lighting and materials only.
