"""Surfaces the truck driveline adds to the engine model's set (tools/engine-model/materials.py)."""
import materials as MT

MT.SURF.update({
    "trans_alu": ((0.6, 0.6, 0.6), 0.85, 0.58, "cast", 1.0, 0.9),
    "axle_paint": ((0.045, 0.045, 0.05), 0.0, 0.55, "paint", 1.0, 0.6),
    "ds_paint": ((0.09, 0.09, 0.1), 0.0, 0.5, "paint", 0.8, 0.3),
    "drum": ((0.3, 0.24, 0.19), 0.6, 0.78, "cast", 1.0, 1.0),
    "rust": ((0.28, 0.17, 0.1), 0.3, 0.85, "cast", 0.8, 1.0),
    "tire": ((0.03, 0.03, 0.032), 0.0, 0.88, "plastic", 0.6, 0.5),
    "wheel_alu": ((0.78, 0.78, 0.8), 1.0, 0.16, "metal", 0.35, 0.0),
    "wheel_steel": ((0.72, 0.72, 0.7), 0.0, 0.42, "paint", 0.8, 0.2),
    "chamber": ((0.06, 0.06, 0.065), 0.0, 0.5, "paint", 0.9, 0.3),
    "nylon_red": ((0.55, 0.06, 0.05), 0.0, 0.45, "plastic", 0.5, 0.0),
    "nylon_green": ((0.08, 0.35, 0.12), 0.0, 0.45, "plastic", 0.5, 0.0),
    "nylon_blue": ((0.08, 0.2, 0.5), 0.0, 0.45, "plastic", 0.5, 0.0),
    "nylon_yellow": ((0.75, 0.6, 0.05), 0.0, 0.45, "plastic", 0.5, 0.0),
    "zinc": ((0.66, 0.64, 0.55), 1.0, 0.35, "metal", 0.6, 0.1),
    "red_plastic": ((0.5, 0.05, 0.04), 0.0, 0.35, "plastic", 0.5, 0.0),
    "lens": ((0.5, 0.35, 0.1), 0.0, 0.08, "plastic", 0.2, 0.0),
    "lining": ((0.25, 0.22, 0.19), 0.0, 0.9, "plastic", 0.4, 0.8),
})
