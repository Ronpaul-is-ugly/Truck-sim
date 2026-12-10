// Suspension & steering lab page (#chassis): the 3D chassis on the same truck as every other page
// (window.simEngine): steering, front leaf springs, the tandem air ride and its leveling valve, axle mounting,
// frame and fifth wheel, with hands-on checks and faults. The WebGL lab is built the first time the page opens.
// The three concept models (steering linkage, leveling valve, alignment angles) are made here and moved into
// their lessons by flow.ts.
import { createChassisLab } from '../chassis/viewer';
import { mountConcepts } from '../chassis/concepts';
import '../chassis/chassis.css';
import { CHASSIS_SPEC as S } from '../engine';

const sec = document.getElementById('sec-chassis')!;
sec.innerHTML = `
<section class="panel" style="--c:var(--violet)">
  <h2>Suspension, steering and undercarriage · 3D · same truck</h2>
  <p class="note" style="margin:0 0 10px">The frame, the steer axle with its kingpins, the steering gear, pitman arm, drag link and tie rod, the front leaf springs and shocks, the tandem air ride (trailing arms, U-bolts, air springs, torque rods, shocks and the leveling valve fed from the brake system's supply tank) and the fifth wheel. Turn the steering wheel, change the load and road speed in Vehicle control, hit a bump, dump the air springs, then run the hands-on checks. Faults set here are on the one truck, so they show on the Whole truck page too.</p>
  <div id="chLab"></div>
</section>
<section class="panel" style="--c:var(--k-12)" id="chSpecs">
  <h2>Specs for this truck</h2>
  <table class="tdTable chSpec"><tbody>
    <tr><td>Steering</td><td>${S.steering}; overall ratio about ${S.steerRatio}:1</td></tr>
    <tr><td>Steering wheel lash</td><td>${S.maxLashIn} in max on a ${S.steeringWheelIn} in wheel (49 CFR 393.209), engine running</td></tr>
    <tr><td>Power steering pump</td><td>${S.psFlowGpm} gpm from idle up · relief ${S.psReliefPsi.toLocaleString('en-US')} psi</td></tr>
    <tr><td>Kingpins</td><td>Bushing play ${S.kingpinPlayMaxIn} in max · vertical end play ${S.kingpinEndplayIn.min} to ${S.kingpinEndplayIn.max} in</td></tr>
    <tr><td>Alignment</td><td>Toe-in 1/16 in ± 1/32 · camber +${S.camberDeg}° ± ${S.camberTolDeg}° · caster about +${S.casterDeg}°, sides within ${S.casterSplitMaxDeg}° · thrust angle within ±${S.thrustMaxDeg}° · drive axles square within 1/8 in</td></tr>
    <tr><td>Front suspension</td><td>${S.suspensionFront}</td></tr>
    <tr><td>Rear suspension</td><td>${S.suspensionRear}</td></tr>
    <tr><td>Ride height</td><td>${S.rideHeightIn} ± ${S.rideTolIn} in, loaded, level ground · leveling valve time delay about ${S.hcvDelayS} s</td></tr>
    <tr><td>Air spring pressure</td><td>About ${S.springPsi.loaded} psi loaded, ${S.springPsi.bobtail} psi bobtail · fed through a PPV that opens near ${S.ppvOpenPsi} psi and closes near ${S.ppvClosePsi} psi</td></tr>
    <tr><td>U-bolts</td><td>${S.uBoltTorqueLbFt} lb-ft (7/8 in, lubricated), crossing pattern, re-check after the first few hundred miles</td></tr>
    <tr><td>Fifth wheel</td><td>No measurable slack; over ${S.fifthSlackMaxIn} in fore-aft movement is out of service</td></tr>
  </tbody></table>
  <p class="note">Typical values for a Class 8 tractor, for learning. Always work from the axle, suspension and fifth wheel makers' manuals.</p>
</section>`;

// concept models: built now so the learning path can move them into the lessons
const shelf = document.createElement('div');
mountConcepts(shelf);
sec.append(...Array.from(shelf.children));

let built = false;
function build() {
  if (built) return;
  built = true;
  createChassisLab(document.getElementById('chLab')!, { engine: () => window.simEngine ?? null, embedded: true });
}
window.addEventListener('tek:tab', (e) => { if ((e as CustomEvent).detail === 'chassis') build(); });
if (location.hash === '#chassis') requestAnimationFrame(build);
