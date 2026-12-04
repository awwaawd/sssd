#!/bin/sh
# Opens the game at a size software WebGL can drive (about 6 fps), with the tutorial marked done.
# Shadows off and a 260 m draw distance are test-browser settings only; gameplay code is untouched.
agent-browser set viewport 200 125 >/dev/null
agent-browser open "file://$(cd "$(dirname "$0")/../.." && pwd)/index.html" >/dev/null; sleep 55
agent-browser eval "(()=>{renderer.shadowMap.enabled=false;scene.traverse(o=>{if(o.isLight&&o.castShadow)o.castShadow=false;if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.needsUpdate=true)});camera.far=260;camera.updateProjectionMatrix();return JSON.stringify([bootErrors,missions.active])})()"
