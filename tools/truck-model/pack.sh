#!/usr/bin/env bash
# Compress the exported model for the web: meshopt geometry + quantization, WebP textures kept, node names and
# extras kept (the app finds the spinning shafts, wheels, slack adjusters and parts by them).
set -euo pipefail
cd "$(dirname "$0")"
npx --yes gltfpack@0.21.0 -i out/truck_raw.glb -o ../../public/models/truck_driveline.glb -cc -kn -ke -km -vp 14 -vt 12
ls -la ../../public/models/truck_driveline.glb
