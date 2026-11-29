# Tier 4 engine model (teardown bench)

Scripted Blender build of the heavy-duty inline six used by the Engine page teardown
(`src/ui/engine-teardown.ts`). Not a copy of any one manufacturer's engine: it is a generic modern
EPA 2010+ / Tier 4 Final 13-liter class layout (overhead cam, rear gear train, common rail, VGT turbo,
cooled EGR, closed crankcase ventilation, intake throttle, aftertreatment connection with NOx sensor and
hydrocarbon doser), sized to the simulator's `ENGINE_SPEC` (130 mm bore, 162 mm stroke, 256 mm rods,
firing order 1-5-3-6-2-4).

## Pipeline

```bash
pip install bpy==5.3.0          # Blender as a Python module, no UI needed
python3 build.py                # geometry            -> out/engine_geo.blend   (~3 min)
python3 bake.py                 # textures + export   -> out/engine_raw.glb     (~20 min on 4 cores)
./pack.sh                       # meshopt + quantize  -> public/models/tier4_engine.glb
```

`python3 build.py head valves` or `python3 bake.py turbo` builds/bakes only those parts (for quick looks).

## How it is made

* **Castings** (block, head, manifolds, turbo housings, covers, pan...) are unions of simple solids run
  through a voxel remesh, which fillets every join the way a sand casting is, then relaxed. Machined
  features (deck, bores, port faces, gasket faces) are then cut with exact booleans so they stay sharp,
  and the result is decimated to a triangle budget (`target=`).
* **Surfaces**: each object names a surface (`materials.py`: painted iron, raw cast iron, SiMo exhaust
  iron, cast aluminum, stainless, forged steel, rubber...). One layered Cycles shader gives every surface
  color variation, edge wear / paint chips (bevel-normal edge mask), oily grime in crevices and drip streaks
  (ambient occlusion), dust on top faces, heat discoloration (oxide on exhaust iron, straw-to-blue heat tint
  on stainless, driven by each object's `heat` property) and soot around hot joints.
* **Baking**: per teardown part, all its meshes are unwrapped into one atlas and baked to base color,
  metal/rough and a normal map, so each part ships as one material. Grime and soot are baked with the whole
  engine assembled, so dirt sits where neighboring parts trap it.
* **Structure**: every teardown part is a node `C_<partId>` (extras `comp`). Meshes are joined per sub-part;
  extras carry `sub` and `ex` (inspection-bench explode vector). Moving groups carry `spin` (crank / cam),
  `piston` / `rod` (cylinder number), `rockerCyl` / `rockerValve`, `bridgeCyl` / `bridgeValve`, `valve`
  and `inst` (per-cylinder sets). The app animates those nodes, so the GLB has no animation clips.
