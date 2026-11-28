// Transmission and drive axles: the healthy driveline, and each drivetrain fault showing up the way a
// technician would find it (service tool, vibration analyzer, thermometer, dial indicator, road test).
import { describe, expect, it } from 'vitest';
import { engine, codes } from './helpers';
import { DRIVETRAIN_CHECKS, DRIVETRAIN_FAULTS, DRIVETRAIN_SPEC, type SimEngine } from '../src/engine';

const inject = (e: SimEngine, id: string) => {
  const f = DRIVETRAIN_FAULTS.find((x) => x.id === id)!;
  for (const spec of f.faults) e.dispatch({ type: 'injectFault', fault: spec });
};
const peak = (e: SimEngine) => [...e.state.drivetrain.vibration].sort((a, b) => b.ips - a.ips)[0];
const u16 = (b: number[], i: number) => b[i] | (b[i + 1] << 8);

describe('healthy driveline', () => {
  it('cruises in 10th, high range, no slip, no codes, nothing a driver can feel', () => {
    const e = engine();
    e.run(8000);
    const s = e.state;
    expect(s.gear).toBe(10);
    expect(s.drivetrain.range).toBe('high');
    expect(s.drivetrain.clutchSlipPct).toBe(0);
    expect(s.speedMph).toBeGreaterThan(60);
    expect(codes(e, 'tcm')).toEqual([]);
    expect(codes(e, 'abs')).toEqual([]);
    const drivetrainPeaks = s.drivetrain.vibration.filter((p) => p.ips >= DRIVETRAIN_SPEC.vibrationFeelIps);
    expect(drivetrainPeaks).toEqual([]);
  });

  it('ratios multiply: driveshaft rpm = engine rpm ÷ gear ratio, wheel rpm = driveshaft ÷ 3.36', () => {
    const e = engine();
    e.run(8000);
    const s = e.state;
    expect(s.drivetrain.driveshaftRpm).toBeCloseTo(s.issRpm / s.gearRatio, -1);
    expect(s.drivetrain.wheelRpm).toBeCloseTo(s.drivetrain.driveshaftRpm / 3.36, -1);
  });

  it('ETC1 carries input shaft speed (SPN 161) and clutch slip (SPN 522)', () => {
    const e = engine();
    e.run(5000);
    const b = e.bus.latest(0x0cf00203)!.bytes;
    expect(u16(b, 5) * 0.125).toBeCloseTo(e.state.issRpm, -1);
    expect(b[3]).toBe(0);
  });

  it('every hands-on check returns text on a healthy truck', () => {
    const e = engine();
    e.run(3000);
    for (const c of DRIVETRAIN_CHECKS) {
      const r = e.dispatch({ type: 'drivetrainCheck', check: c.id });
      expect(r.text, c.id).toBeTruthy();
    }
  });
});

describe('transmission faults', () => {
  it('worn clutch slips on the grade: rpm flares above input shaft speed and the TCM sets 522/7', () => {
    const e = engine();
    inject(e, 'clutchWorn');
    e.dispatch({ type: 'setLoad', load: 'grade' });
    e.run(20000);
    expect(e.state.drivetrain.clutchSlipPct).toBeGreaterThan(10);
    expect(e.state.rpm).toBeGreaterThan(e.state.issRpm * 1.1);
    expect(codes(e, 'tcm')).toContain('522/7');
    expect(e.bus.latest(0x0cf00203)!.bytes[3]).toBeGreaterThan(10);
  });

  it('worn clutch does not slip on the flat at light load', () => {
    const e = engine();
    inject(e, 'clutchWorn');
    e.dispatch({ type: 'setLoad', load: 'bobtail' });
    e.run(15000);
    expect(e.state.drivetrain.clutchSlipPct).toBe(0);
    expect(codes(e, 'tcm')).not.toContain('522/7');
  });

  it('range piston leak: stuck in low range, about 20 mph top speed, TCM sets 768/7', () => {
    const e = engine({ initial: { speedMph: 0 } });
    inject(e, 'rangeLeak');
    e.run(30000);
    expect(e.state.drivetrain.rangeMissed).toBe(true);
    expect(e.state.gear).toBeLessThanOrEqual(5);
    expect(e.state.speedMph).toBeLessThan(23);
    expect(codes(e, 'tcm')).toContain('768/7');
  });

  it('low supply air alone also keeps it out of high range (same truck, same air system)', () => {
    const e = engine({ initial: { speedMph: 0 } });
    for (let i = 0; i < 200; i++) {
      // hold the supply tank at 40 psi, below what the range valve needs
      e.state.air.supplyPsi = 40;
      e.run(100);
    }
    expect(e.state.drivetrain.range).toBe('low');
    expect(e.state.drivetrain.rangeMissed).toBe(true);
    expect(e.state.gear).toBeLessThanOrEqual(5);
  });
});

describe('driveline vibration orders', () => {
  it('worn U-joint: biggest peak at 1× driveshaft speed', () => {
    const e = engine();
    inject(e, 'ujoint');
    e.run(10000);
    const p = peak(e);
    expect(p.ips).toBeGreaterThan(DRIVETRAIN_SPEC.vibrationFeelIps);
    expect(p.hz).toBeCloseTo(e.state.drivetrain.driveshaftRpm / 60, 0);
  });

  it('yokes out of phase: biggest peak at 2× driveshaft speed', () => {
    const e = engine();
    inject(e, 'phase');
    e.run(10000);
    const p = peak(e);
    expect(p.ips).toBeGreaterThan(DRIVETRAIN_SPEC.vibrationFeelIps);
    expect(p.hz / (e.state.drivetrain.driveshaftRpm / 60)).toBeCloseTo(2, 1);
  });

  it('loose pinion bearing: peak at gear mesh (pinion rpm × 11 teeth)', () => {
    const e = engine();
    inject(e, 'pinion');
    e.run(10000);
    const p = peak(e);
    expect(p.hz).toBeCloseTo((e.state.drivetrain.pinionRpm * DRIVETRAIN_SPEC.pinionTeeth) / 60, -1);
  });
});

describe('axles', () => {
  it('low axle oil runs the forward-rear axle hot; the rear-rear stays normal', () => {
    const e = engine();
    inject(e, 'axleLow');
    e.run(240000);
    const t = e.state.drivetrain.axleOilC;
    expect(t.fwd).toBeGreaterThan(DRIVETRAIN_SPEC.axleOilMaxC);
    expect(t.rear).toBeLessThan(DRIVETRAIN_SPEC.axleOilMaxC);
  });

  it('IAD lockout stuck engaged: locked with the switch off, axles hot on dry pavement', () => {
    const e = engine();
    inject(e, 'iadStuck');
    e.run(240000);
    expect(e.state.driver.iadLock).toBe(false);
    expect(e.state.drivetrain.iadLocked).toBe(true);
    expect(e.state.drivetrain.axleOilC.fwd).toBeGreaterThan(DRIVETRAIN_SPEC.axleOilNormalC[1]);
  });

  it('loose wheel bearing: endplay out of spec and an ABS wheel speed sensor code', () => {
    const e = engine();
    inject(e, 'wheelBearing');
    e.run(20000);
    expect(e.state.drivetrain.endplayIn.lr).toBeGreaterThan(DRIVETRAIN_SPEC.endplayIn.max);
    expect(codes(e, 'abs').some((c) => c.startsWith('791/'))).toBe(true);
  });

  it('broken axle shaft: the truck will not move until the IAD is locked', () => {
    const e = engine({ initial: { speedMph: 0, driver: { setMph: 30 } } });
    inject(e, 'axleShaft');
    e.run(15000);
    expect(e.state.speedMph).toBeLessThan(1);
    e.dispatch({ type: 'setLocks', iad: true });
    e.run(20000);
    expect(e.state.speedMph).toBeGreaterThan(15);
  });
});

describe('traction on patchy ice', () => {
  const launch = (iad: boolean, wheel: boolean, load: 'loaded' | 'grade' = 'loaded') => {
    const e = engine({ initial: { speedMph: 0, driver: { setMph: 30, road: 'ice', load } } });
    e.dispatch({ type: 'setLocks', iad, wheel });
    e.run(20000);
    return e;
  };

  it('on the flat, ATC gets an open diff moving; the locks get it moving faster', () => {
    const open = launch(false, false);
    const locked = launch(true, true);
    expect(open.state.speedMph).toBeGreaterThan(5);
    expect(locked.state.speedMph).toBeGreaterThan(open.state.speedMph);
  });

  it('on an icy grade, open diffs spin and sit; both locks crawl it up', () => {
    const open = launch(false, false, 'grade');
    const locked = launch(true, true, 'grade');
    expect(open.state.speedMph).toBeLessThan(4);
    expect(open.state.drivetrain.spinning).toBeTruthy();
    expect(locked.state.speedMph).toBeGreaterThan(6);
  });

  it('wheel diff lock engaged above 25 mph gets a warning', () => {
    const e = engine();
    e.run(3000);
    const r = e.dispatch({ type: 'setLocks', wheel: true });
    expect(r.text ?? '').toMatch(/25 mph/);
  });
});

describe('fault data', () => {
  it('every drivetrain fault injects cleanly', () => {
    for (const f of DRIVETRAIN_FAULTS) {
      const e = engine();
      for (const spec of f.faults) expect(e.dispatch({ type: 'injectFault', fault: spec }).faultId, f.id).toBeTruthy();
      e.run(500);
    }
  });
});
