# Truck driveline and air brake hardware model

Scripted Blender build of everything between the flywheel housing and the road on the shared 3D truck
(`h3EnvChassis` in `src/ui/app.ts`), loaded by `src/ui/truck-model.ts` on the Powertrain and Air brakes pages:

* **Transmission**: automated 10-speed (twin-countershaft 5-speed main box with a planetary 2-speed range),
  clutch housing with the clutch actuator and release cross-shaft, XY shifter with the TCM, input and output
  shaft speed sensors, PTO covers, range cylinder with its air filter/regulator, output yoke.
* **Driveline**: two-piece main driveshaft with a slip yoke and a center carrier bearing, the inter-axle shaft,
  five U-joints (yokes are in phase on each shaft; paint-stick phasing marks on the yokes).
* **Tandem drive axles**: banjo housings with spindles and brake spiders, the forward-rear carrier with the
  power divider (inter-axle differential, air lockout cylinder and switch, 1:1 helical drive and driven gears) and
  thru-shaft output, rear-rear carrier. Real gear teeth (`gears.py`): spiral bevel ring and pinion (37:11, 30° spiral,
  common apex), straight bevel side gears (16) and spider pinions (10) in a two-piece case, helical gears. The
  forward-rear ring gear is on the right of its pinion with the opposite hand, because the helical pair turns that
  pinion backward, as on real tandems.
* **Wheel ends**: hubs with ABS tone rings and sensors, outboard-mounted drums, 22.5 in aluminum disc wheels
  (duals on 10 studs), drive and steer tires, axle shaft flanges, steer knuckles with oil-bath hub caps.
* **Air brakes**: S-cam brakes (shoes, rollers, anchor pin, cam tube), automatic slack adjusters, 30/30 spring
  brake chambers on the drive axles, type 24 service chambers up front, relay valve with the spring brake quick
  release, front quick release valve, ABS modulators, service hoses, spring brake lines and nylon control lines.
* **Inside** (shown by "See inside"): clutch pack, input shaft, main shaft and countershaft gears, range
  planetary, pinions, ring gears, differential cases with spider gears, the inter-axle differential gears.

It reuses the engine model's helpers and procedural wear shader (`tools/engine-model/lib.py`, `materials.py`,
`bake.py`); `surfaces.py` adds tire rubber, wheel aluminum, drum iron, axle paint, chamber paint and nylon lines.

```bash
pip install bpy==5.3.0
python3 tools/truck-model/build.py     # geometry -> out/truck_geo.blend (~10 s)
python3 tools/truck-model/bake.py      # textures, joins, wheel-end instances, export -> out/truck_raw.glb (~20 min)
tools/truck-model/pack.sh              # meshopt + quantize -> public/models/truck_driveline.glb
python3 tools/truck-model/preview.py out/truck_geo.blend out/prev side,trans,wheel   # quick Cycles check renders
python3 tools/truck-model/build.py ringpinion diff && python3 tools/truck-model/meshcheck.py tools/truck-model/out/truck_part.blend
```

`meshcheck.py` turns the axle gears by the app's kinematics (`src/ui/axle-gears.ts`) and counts tooth overlaps:
the right signs give zero at every step, flipped signs give dozens. Run it after changing any gear.

All positions are in truck coordinates (`layout.py`: +x forward, +y up, +z driver side, meters) and must agree
with `h3EnvChassis` (wheel centers, axle positions, crossmember openings) and `src/ui/truck-model.ts`.
The drive and steer wheel ends are built once (left side) and instanced; the right side is the same mesh with a
mirrored node. glTF extras: `spin` + `axis` (node turned by the app at that speed: eng, in, cs, ms, out, ring,
ds, ia, ringF/R, pinF/R, sideFL/FR/RL/RR, spF/R, iadIn, spI, drive, thru, wheel), `wheel` / `side` on the wheel-end roots, `slack` / `push` for the brake linkage,
`pick` (part id for clicks), `inside` (internals) and `shell` (cases that go clear in the see-inside view),
`td` (teardown unit, `tag.td()`; the wheel-end prototype uses `shaft` and `we*`, which the app maps per wheel) and
`sub` (its piece on the inspection bench). The ids match `src/ui/powertrain-teardown-data.ts`.
