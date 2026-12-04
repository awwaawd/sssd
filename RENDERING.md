# Render quality pass

The pass is one `<script>` block at the end of `index.html`. It runs after the original game code and changes only how the world is drawn, not gameplay, collisions or the tour.

## What it changes

- **Static batching.** On the fifth rendered frame, the pass merges every opaque, untextured mesh that hasn't moved since frame 2 into shared buffers. Meshes using the game's shared colour materials become one vertex-coloured batch per 260 × 260 tile. Any other material gets its own batch per tile. Vehicles, the player, the tour marker, the train, animals and anything animated stay separate. This merges about 4,600 meshes and cuts draw calls from about 1,700 to about 140 per frame.
- **Sun shadows.** Soft shadow maps (2048², PCF soft) cover an area 170 units across that follows the player or vehicle. Buildings, palms, props, vehicles and the player cast shadows. The sun direction changes with time of day, so sunset shadows are long.
- **Sky dome.** A gradient sky with a sun disc, sun halo and horizon glow, plus stars at night. Fog uses the sky's horizon colour so distant terrain blends into it.
- **Car paint, glass and tyres.** Drivable cars use clear-coated paint and glossy glass that reflect a prefiltered copy of the sky. Tyres are matte. Only these materials sample the environment map, because image-based lighting on the whole world halved the frame rate in software WebGL.
- **Water.** Small wave normals feed a Fresnel sky reflection and a sun glint, added on top of the original shoreline and foam shader.
- **Car models.** The four cars get a rounded, bevelled body with wheel arches. Each also has a glass cabin, a centre pillar, bumpers, a grille, mirrors, side trim, and head and tail lights. The wheels have five-spoke rims, spin with speed, and the front pair steers with A/D. The utility truck and the original box parts (now hidden) are unchanged.
- **Boat and dump-truck models.** The two boats get a lofted V-hull with a pointed bow, colour bands, an anti-fouling bottom and a flat transom. Each also has a deck, a centre console with a windscreen, a helm seat, a rear bench, an outboard motor, stainless bow rails and nav lights. The dump truck gets an extruded cab with a hood, windscreen and side glass, a chrome grille and bumper, headlights and tail lights, mirrors, an exhaust stack, a fuel tank, an amber roof beacon that flashes while you drive, and wheels that spin. Its dump bed (G) keeps working and gains a headboard with a cab guard, side ribs and a hinge beam.
- **Plane and player models.** The plane gets a lathed fuselage with a rounded nose and tapered tail, a cheatline, cabin windows, cockpit glass, swept and tapered wings with winglets, under-wing engines on pylons, a tail fin and stabilisers, landing gear, wingtip nav lights and a blinking tail strobe. The player gets a rounded torso, a head with sunglasses, hair and a sun hat, and arms and legs that swing when walking or swimming. Pedestrians are baked from the player model, so they get the new shape too, with their own shirt and shorts colours.
- **Building detail.** Every building now has window bands on all four sides (the base build only banded two), with mullions and a sill line. About 38% of the window panes and the shop glass glow warm at night and faintly at sunset. The street face gets shop glass, a door and a coloured awning, and blocks taller than 14 m get balconies with railings on every other floor. These parts are merged into 63 meshes (one per material per 260 m tile) when the page loads, rather than through the static batch, because the page can yield between script blocks and the batch may already have run. Draw calls went from about 170 to about 207.
- **Clouds by time of day.** Clouds are white by day, peach at sunset and dark blue-grey at night, instead of staying white.
- **Palms.** Every palm is rebuilt with a curved, tapered, ringed trunk, ten drooping two-sided fronds in two greens, and coconuts. The original palms are removed; their collision boxes are kept.
- **Rooftops.** Buildings get AC units, vents, and, on taller buildings, a water tank on legs with an antenna.
- **Light halos.** Street lamps and storefront lights get soft glows at sunset and night. The car you're driving shows headlight and tail-light glows, a pool of headlight light on the road, and brighter brake lights when you hold Space.
- **Particles.** Exhaust puffs on roads, sandy dust off-road, thicker tyre smoke when braking hard, and spray behind boats.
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

Added for rounds 5 and later (models and effects):

9. Cars have rounded bodies with wheel arches, glass, lights and wheels that turn
10. Palms have curved trunks and drooping fronds
11. Rooftops have detail
12. Lamps and car lights glow at night
13. Driving leaves exhaust or dust, braking leaves tyre smoke, and boats leave spray

| Round | Change | Result |
| --- | --- | --- |
| 0 (original build) | none | 1 ✅ (no boot errors); 1,700 draw calls, no shadows, flat clear-colour sky |
| 1 | Batching, shadows, sky, world-wide environment lighting, car paint | Shadows and 141 draw calls ✅. The red car washed out to pink ❌. World-wide environment lighting halved the frame rate in software WebGL (0.58 → 0.31 fps at 960×600) |
| 2 | Environment map only on cars; matte clearcoat, no metalness | Car colour fixed ✅. Sunset too dark ⚠️ |
| 3 | Brighter sunset ambient | Little visible change: roads at sunset still very dark ⚠️. Sky and water barely in frame from the high camera, and night not captured |
| 4 | Sunset sun raised (elevation 0.2 → 0.34), stronger fill light and exposure; eye-level and night captures | Sunset roads read as dark grey asphalt, not black ✅. Eye-level shots show the sky gradient, the sea reflecting it, and stars and lamp light pools at night ✅. All 8 items met. Draw calls: about 140 by day, about 290 at night |
| 5 | New car, palm and rooftop models; light halos; particles | 9, 10 and 11 ✅. A first capture showed only brown terrain, because the camera was still swinging into place inside the ground after a scripted 180° turn. Retaking it after a longer wait was fine |
| 6 | Night drive and hard braking | 12 ✅ (lamp, headlight and tail-light glows). 13 ✅ for exhaust and tyre smoke; boat spray is captured in a later round. About 160 draw calls by day; 94k triangles |

## Caveats

- All screenshots were taken in software WebGL (SwiftShader, 1 CPU core) at 1440×900 with a device pixel ratio of 1, because 2× captures timed out. The frame rate on a real GPU has not been measured. In software the game stays at roughly 0.3–0.6 fps, limited by pixel fill, not draw calls.
- The batch is built on frame 5. If an object starts moving only after a rare event, it is frozen in the batch. The pass excludes every object that was seen moving or changing visibility while testing T, J, V, G and riding the boat and plane, but new animated props added later must be added to `dynamicRoots`.
- The buildings' main shapes are still boxes, with the detail above added on their faces. Both boats started on a shallow bank where the beach is drawn over the hull, so each is moved at load to the nearest clear water (within a few metres).
- Night captures used the game's own `keys` set to hold W and Space, because real key holds are too slow at this frame rate. They show what the effects look like, not that the input path works.
