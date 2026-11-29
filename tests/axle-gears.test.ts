import { describe, expect, it } from 'vitest';
import { AXLE_TEETH, axleGearAngles } from '../src/ui/axle-gears';

const ratio = AXLE_TEETH.ring / AXLE_TEETH.pinion;

describe('axle gear train (3D truck)', () => {
  it('straight ahead: spiders still, driveshaft turns the axle ratio times the wheels', () => {
    const a = axleGearAngles(-1, -1, -1, -1);
    expect(a.spF).toBeCloseTo(0);
    expect(a.spR).toBeCloseTo(0);
    expect(a.spI).toBeCloseTo(0);
    expect(a.ds).toBeCloseTo(ratio);
    expect(a.drive).toBeCloseTo(a.thru);
    expect(a.ia).toBeCloseTo(a.ds);
  });
  it('in a turn the case turns at the average of the two wheels and the spiders spin', () => {
    const a = axleGearAngles(-1.2, -0.8, -1.2, -0.8);
    expect(a.ringF).toBeCloseTo(-1);
    expect(a.spF).not.toBeCloseTo(0);
    expect(a.ds).toBeCloseTo(ratio);
  });
  it('one axle faster than the other: the inter-axle differential spiders turn', () => {
    const a = axleGearAngles(-1.5, -1.5, -1, -1);
    expect(a.spI).not.toBeCloseTo(0);
    expect(a.iadIn).toBeCloseTo((a.drive + a.thru) / 2);
    expect(a.ds).toBeCloseTo(1.25 * ratio);
  });
});
