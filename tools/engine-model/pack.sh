#!/usr/bin/env bash
# Compress the exported model for the web: meshopt geometry compression + quantization, WebP textures kept as-is,
# node names and extras kept (the app finds the teardown parts by them).
set -euo pipefail
cd "$(dirname "$0")"
npx --yes gltfpack@0.21.0 -i out/engine_raw.glb -o ../../public/models/tier4_engine.glb -cc -kn -ke -km -vp 14 -vt 12
ls -la ../../public/models/tier4_engine.glb
