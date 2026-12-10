// The suspension, steering and undercarriage hardware on the whole-truck model: the same parts as the
// Suspension & steering lab (src/chassis/model3d.ts), in the truck's coordinates, at rest. Each part is a
// group tagged userData.spot = 'ch:<id>' so the whole-truck viewer can light up a fault on it
// (truck3d-targets.ts maps mech.* chassis faults to these ids).
import * as THREE from 'three';
import { buildChassis } from '../chassis/model3d';

export function buildTruckChassis(g: THREE.Group): void {
  const B = buildChassis({ truck: true });
  // the lab draws a cracked rail only when the fault is set; on the truck the crack shows through its glow
  B.root.traverse((o) => { if (o.userData.crack) o.visible = false; });
  g.add(B.root);
}
