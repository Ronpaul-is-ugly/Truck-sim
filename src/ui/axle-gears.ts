// Axle gear train (tools/truck-model/parts_axles.py). Ring 37 : pinion 11, side gears 16, spider pinions 10, helical
// pair 1:1. The forward-rear ring gear sits on the right of its pinion, because the helical pair turns that pinion the
// opposite way to the input. Checked in Blender for tooth collisions (tools/truck-model/meshcheck.py).
export const AXLE_TEETH = { ring: 37, pinion: 11, side: 16, spider: 10 };
/** Every axle gear angle from the four drive wheel angles (radians about +z, negative rolling forward).
 *  Open differentials: case = average of its two side gears; power divider: input = average of its two sides. */
export function axleGearAngles(fL: number, fR: number, rL: number, rR: number): Record<string, number> {
  const { ring: NR, pinion: NP, side: NS, spider: NSP } = AXLE_TEETH;
  const ringF = (fL + fR) / 2, ringR = (rL + rR) / 2;
  const pinF = (ringF * NR) / NP; // mirrored ring: the pinion turns with the ring's sense
  const pinR = (-ringR * NR) / NP;
  const drive = -pinF; // helical drive gear (1:1) = front side gear of the inter-axle differential
  const thru = pinR; // rear side gear, thru-shaft, inter-axle shaft
  const iadIn = (drive + thru) / 2;
  return {
    sideFL: fL, sideFR: fR, sideRL: rL, sideRR: rR, ringF, ringR,
    spF: (-(fL - ringF) * NS) / NSP, spR: (-(rL - ringR) * NS) / NSP,
    pinF, pinR, drive, thru, iadIn, spI: ((thru - iadIn) * NS) / NSP,
    ds: iadIn, ia: thru,
  };
}
