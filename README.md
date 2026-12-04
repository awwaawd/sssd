# sssd

## Leonida / Coastal Routes (v123 offline build)

[`index.html`](index.html) is the Leonida v123 offline prototype from AWD-6, plus a render-quality pass appended as a separate `<script>` block at the end of the file. It is a single self-contained file: three.js r160 is inlined and it makes no network requests. Open it directly in a browser (`file://` works) with WebGL enabled.

The original build had SHA-256 `5055b6d391846b60f1f7068dff36177edef7b862c32917ad2a6b8c79114ba325` (777,001 bytes). Everything before the final `<script>` block is unchanged from that build.

**How to play:** a short tutorial starts on first launch. Then press **O** for the job board: taxi fares, deliveries, races, a quarry haul, a boat run, a flight, sightseeing and challenges. There are also 12 seashells to find. Follow the yellow marker and the yellow line on the minimap. Traffic stops at red lights. Run a red, crash into traffic or knock someone down and the police come after you: get away, or get busted and fined.

See [PLAYTEST.md](PLAYTEST.md) for controls, missions and playtest results, and [RENDERING.md](RENDERING.md) for the render-quality pass.
