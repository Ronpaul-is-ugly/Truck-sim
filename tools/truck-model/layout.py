"""Where everything sits on the truck, in the web app's truck coordinates (meters): +x toward the front bumper,
+y up from the ground, +z toward the driver's (left) side. These match h3EnvChassis in src/ui/app.ts and the
constants in src/ui/truck-model.ts, so the model drops straight onto the shared truck."""

TR_Y = 1.18          # crank / transmission centerline height
BELL_X = 0.745       # flywheel housing rear face (clutch housing front face)
CASE_F, CASE_R = 0.47, 0.02   # main case front / rear
AUX_R = -0.20        # range (auxiliary) housing rear face
YOKE_X = -0.27       # output yoke ears
J = {                # U-joint centers (x, y)
    "j0": (-0.36, 1.18),    # transmission output
    "j1": (-1.84, 1.08),    # behind the center carrier bearing
    "j2": (-3.58, 0.84),    # forward-rear axle (power divider) input
    "j3": (-4.30, 0.74),    # forward-rear thru-shaft output
    "j4": (-4.98, 0.5904),  # rear-rear pinion input (on the rear-rear pinion axis)
}
import math as _m
# pinion axis tilt (nose up): forward-rear follows the power divider input / thru-shaft line (j2 -> j3),
# rear-rear points along the inter-axle shaft. Both pinion axes pass through their ring gear apex (axle center).
PHI_F = _m.atan2(0.84 - 0.74, -3.58 + 4.30)
PHI_R = _m.atan2(0.74 - 0.52, -4.30 + 5.3)
CARRIER_X = -1.72
AXLES = {"fr": -4.0, "rr": -5.3}  # forward-rear and rear-rear axle centers
AXLE_Y = 0.52        # axle / wheel center height (tire radius 0.52 on the ground)
STEER_X = 2.2
# wheel end (left side, +z); right side is mirrored
SPIDER_Z = 0.90      # brake spider / dust shield
MOUNT_Z = 1.132      # between the two dual wheel discs (mirror plane of inner/outer wheel)
INNER_Z, OUTER_Z = 0.98, 1.284  # dual tire centers
STEER_MOUNT_Z = 1.172
STEER_TIRE_Z = 1.02
TIRE_R, TIRE_W = 0.52, 0.28
RIM_R = 0.286        # 22.5 in bead seat
CAM_DX, CAM_Y = 0.14, 0.40     # drive axle S-cam shaft, relative to the axle center x
SLACK_Z = 0.66
SLACK_L = 0.15       # slack adjuster length, cam to clevis
FRONT_CAM = (2.33, 0.43)
FRONT_SLACK_Z = 0.74
