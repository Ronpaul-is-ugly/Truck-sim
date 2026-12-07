// Valves and ports: every port on each valve of the anatomical air brake model, what it connects to,
// and what the parts inside the valve do in each of its states.
// Port numbers follow the common ISO 6786 stamping used by most makers (1 supply, 2 delivery, 3 exhaust,
// 4 control; 11/12 and 21/22 for the two circuits of a dual valve). Castings vary by maker and model.
import type { AirView } from './air-model';

export interface ValvePort {
  /** Number stamped on the casting, when the convention gives one. */
  num?: string;
  name: string;
  /** What the line on this port connects to. */
  to: string;
  /** Where it is on the model: `line:<lineId>:<0|1>` (an end of a line) or `vent:<key>` (an exhaust). */
  at?: string;
}
export interface ValveState {
  name: string;
  /** What the parts inside are doing. */
  inside: string;
  /** Which ports are connected to which, in this state. */
  path: string;
  /** True when the air on the model is in this state right now. The first state that matches wins. */
  live?: (m: AirView) => boolean;
}
export interface ValveGuide { part: string; ports: ValvePort[]; states: ValveState[] }

const v = (m: AirView, k: string) => (m.vent[k] ?? 0) > 0.3;
const running = (m: AirView) => m.rpm > 100;

export const VALVES: ValveGuide[] = [
  {
    part: 'compressor',
    ports: [
      { name: 'Air inlet', to: 'Engine air intake, after the air filter (or the turbo on some engines)' },
      { name: 'Discharge port', to: 'Air dryer supply port 1', at: 'line:disch:0' },
      { name: 'Unloader port', to: 'Governor UNL port', at: 'line:unloader:1' },
    ],
    states: [
      { name: 'Loaded (pumping)', live: (m) => running(m) && m.loaded,
        inside: 'The unloader port has no air on it, so the unloader pistons stay up. On the downstroke the inlet reed opens and the cylinder fills; on the upstroke the inlet closes and the discharge valve opens.',
        path: 'Inlet to cylinder to discharge port, hot air to the dryer.' },
      { name: 'Unloaded', live: (m) => running(m) && !m.loaded,
        inside: 'Governor air on the unloader port pushes the unloader pistons down and holds the inlet valves off their seats. The piston still moves but only pushes air back and forth through the inlet.',
        path: 'Nothing leaves the discharge port.' },
      { name: 'Engine off', live: (m) => !running(m),
        inside: 'Gear driven: no engine, no air. The discharge valve seats and the dryer check keeps the tank air from coming back.',
        path: 'None.' },
    ],
  },
  {
    part: 'governor',
    ports: [
      { num: 'RES', name: 'Reservoir port', to: 'Supply (wet) tank: the pressure it reads', at: 'line:govSig:1' },
      { num: 'UNL', name: 'Unloader port', to: 'Compressor unloader port, and the dryer control port', at: 'line:unloader:0' },
      { num: 'EXH', name: 'Exhaust port', to: 'Atmosphere, through a filter in the body' },
    ],
    states: [
      { name: 'Below cut-out (pumping)', live: (m) => running(m) && m.loaded,
        inside: 'Tank air on the piston is weaker than the range spring. The piston sits down: its inlet valve is closed and the exhaust stem is open.',
        path: 'UNL to EXH: the unloader line is empty, so the compressor pumps.' },
      { name: 'At cut-out', live: (m) => running(m) && !m.loaded,
        inside: 'At about 125 psi tank air lifts the piston against the spring. The exhaust stem seats first, then the inlet valve opens.',
        path: 'RES to UNL: tank air goes to the compressor unloader and the dryer purge.' },
      { name: 'Back to cut-in', inside: 'When tank pressure falls about 20 psi the spring pushes the piston back down. The inlet closes and the exhaust opens again.',
        path: 'UNL to EXH: the unloader signal dumps and pumping starts.' },
    ],
  },
  {
    part: 'dryer',
    ports: [
      { num: '1', name: 'Supply port', to: 'Compressor discharge line', at: 'line:disch:1' },
      { num: '2', name: 'Delivery port', to: 'Supply (wet) tank', at: 'line:dryerOut:0' },
      { num: '4', name: 'Control port', to: 'Governor UNL port (purge signal)' },
      { num: '3', name: 'Purge exhaust', to: 'Atmosphere, at the bottom of the sump', at: 'vent:purge' },
    ],
    states: [
      { name: 'Charge (drying)', live: (m) => running(m) && m.loaded && !(m.purgeT > 0),
        inside: 'Hot air enters at 1, cools in the sump so water and oil drop out, then rises through the desiccant cartridge. The purge valve is held shut by a spring. A check valve at the outlet lets air out only.',
        path: '1 to the sump, up through the desiccant, out 2 to the supply tank.' },
      { name: 'Purge', live: (m) => m.purgeT > 0,
        inside: 'The governor signal on 4 pushes the purge piston open. The outlet check closes. Dry air from the purge volume flows backwards through the desiccant and blows the sump out.',
        path: '2 is sealed off; sump and cartridge to 3 for a short blast.' },
      { name: 'Unloaded, after the purge', live: (m) => running(m) && !m.loaded,
        inside: 'The purge valve stays open while the compressor is unloaded. The outlet check holds the tank air back.',
        path: 'No flow to 2. 3 is open but has nothing behind it.' },
    ],
  },
  {
    part: 'safety',
    ports: [
      { name: 'Tank port', to: 'Threaded straight into the supply (wet) tank' },
      { name: 'Exhaust', to: 'Atmosphere, out the top', at: 'vent:safety' },
    ],
    states: [
      { name: 'Closed', live: (m) => !m.safetyOpen,
        inside: 'A spring holds the ball (or poppet) on its seat. Normal tank pressure is far below its setting.',
        path: 'None.' },
      { name: 'Popping off', live: (m) => m.safetyOpen,
        inside: 'Above about 150 psi tank air lifts the ball off its seat against the spring and blows until pressure falls back.',
        path: 'Tank to exhaust. It means the governor or the unloader has failed.' },
    ],
  },
  {
    part: 'check',
    ports: [
      { name: 'Inlet, primary tank check', to: 'Supply tank outlet', at: 'line:wetPri:1' },
      { name: 'Inlet, secondary tank check', to: 'Supply tank outlet', at: 'line:wetSec:1' },
      { name: 'Outlet', to: 'Threaded into each service tank' },
    ],
    states: [
      { name: 'Charging', live: (m) => m.supply > Math.min(m.pri, m.sec) + 1,
        inside: 'Supply tank air is higher than the service tank. It lifts the disc off its seat against a light spring.',
        path: 'Inlet to outlet: the service tank fills.' },
      { name: 'Checked', live: () => true,
        inside: 'Service tank pressure is equal or higher, so the spring and the back pressure hold the disc on its seat.',
        path: 'None: if the supply tank or one circuit is lost, the other tank keeps its air.' },
    ],
  },
  {
    part: 'foot',
    ports: [
      { num: '11', name: 'Primary supply', to: 'Primary (green) tank', at: 'line:priFoot:1' },
      { num: '12', name: 'Secondary supply', to: 'Secondary (red) tank', at: 'line:secFoot:1' },
      { num: '21', name: 'Primary delivery', to: 'Rear relay valve control port 4', at: 'line:footRelay:0' },
      { num: '22', name: 'Secondary delivery', to: 'Front quick release valve', at: 'line:footQR:0' },
      { name: 'Trailer service', to: 'Tractor protection valve service in (the blue line). Many trucks take this off both deliveries through a two-way check.', at: 'line:tSvc:0' },
      { num: '3', name: 'Exhaust', to: 'Atmosphere, out the bottom', at: 'vent:foot' },
    ],
    states: [
      { name: 'Released', live: (m) => m.pedal < 0.02 && !v(m, 'foot'),
        inside: 'Both pistons are up. Both inlet valves are seated and both exhaust passages are open.',
        path: '21 and 22 to 3: the brake lines are empty.' },
      { name: 'Applying and holding', live: (m) => m.pedal >= 0.02,
        inside: 'The treadle pushes the plunger and the rubber graduating spring onto the primary piston: it closes its exhaust, then opens its inlet. Primary delivery air also pushes the relay (secondary) piston down, which does the same. When delivery pressure balances the pedal force, both inlets close again and the valve holds.',
        path: '11 to 21 (rear), 12 to 22 (front). More pedal, more pressure.' },
      { name: 'Releasing', live: (m) => v(m, 'foot'),
        inside: 'Pedal up: the pistons rise, the inlets stay shut and the exhaust passages open.',
        path: '21 and 22 to 3. If the primary circuit is dead, the plunger pushes the relay piston mechanically, so the front still brakes.' },
    ],
  },
  {
    part: 'relay',
    ports: [
      { num: '1', name: 'Supply', to: 'Primary (green) tank, big line', at: 'line:priRelay:1' },
      { num: '4', name: 'Control', to: 'Foot valve primary delivery 21', at: 'line:footRelay:1' },
      { num: '2', name: 'Delivery (left)', to: 'Left rear service chamber', at: 'line:relayL:0' },
      { num: '2', name: 'Delivery (right)', to: 'Right rear service chamber', at: 'line:relayR:0' },
      { num: '3', name: 'Exhaust', to: 'Atmosphere, out the bottom', at: 'vent:relay' },
    ],
    states: [
      { name: 'Applying', live: (m) => m.ctlR > m.svcR + 2,
        inside: 'Control air on 4 pushes the big piston down. It seats on the exhaust valve, then pushes the inlet valve open.',
        path: '1 to 2: tank air goes straight to the chambers, a short trip at the axle.' },
      { name: 'Holding', live: (m) => m.ctlR > 2 && Math.abs(m.ctlR - m.svcR) <= 2,
        inside: 'Delivery pressure under the piston equals control pressure above it. The piston lifts just enough for the inlet to close, with the exhaust still shut.',
        path: 'None: chamber pressure stays where the pedal asked.' },
      { name: 'Releasing', live: (m) => m.svcR > m.ctlR + 2 || v(m, 'relay'),
        inside: 'Control air exhausts back through the foot valve. Delivery pressure lifts the piston off the exhaust seat.',
        path: '2 to 3: the rear chambers dump right at the relay.' },
      { name: 'Released', live: () => true, inside: 'Piston up, inlet closed, exhaust open.', path: '2 open to 3, nothing on 1 gets through.' },
    ],
  },
  {
    part: 'qr',
    ports: [
      { num: '1', name: 'Inlet (top)', to: 'Foot valve secondary delivery 22', at: 'line:footQR:1' },
      { num: '2', name: 'Delivery (left)', to: 'Left front service chamber', at: 'line:qrL:0' },
      { num: '2', name: 'Delivery (right)', to: 'Right front service chamber', at: 'line:qrR:0' },
      { num: '3', name: 'Exhaust (bottom)', to: 'Atmosphere', at: 'vent:qr' },
    ],
    states: [
      { name: 'Releasing', live: (m) => v(m, 'qr'),
        inside: 'Inlet pressure falls below chamber pressure. Chamber air lifts the diaphragm off the exhaust seat.',
        path: '2 to 3: the front chambers dump at the axle, not back up the long line.' },
      { name: 'Applying and holding', live: (m) => m.svcF > 2,
        inside: 'Inlet air pushes the diaphragm down onto the exhaust seat and flexes its outer edge, so air passes around it. When both sides balance, the edge seals and it holds.',
        path: '1 to 2.' },
      { name: 'Released', live: () => true, inside: 'No air on either side; the diaphragm rests on the exhaust seat.', path: 'None.' },
    ],
  },
  {
    part: 'dc',
    ports: [
      { num: '1', name: 'Inlet, primary', to: 'Primary (green) tank', at: 'line:priDC:1' },
      { num: '1', name: 'Inlet, secondary', to: 'Secondary (red) tank', at: 'line:secDC:1' },
      { num: '2', name: 'Outlet', to: 'Dash valve supply (park and trailer knobs)', at: 'line:dcDash:0' },
    ],
    states: [
      { name: 'Fed from primary', live: (m) => m.pri >= m.sec,
        inside: 'Primary pressure is higher, so it shoves the shuttle over against the secondary inlet and seals it.',
        path: 'Primary inlet to 2.' },
      { name: 'Fed from secondary', live: () => true,
        inside: 'Secondary pressure is higher: the shuttle moves the other way and seals the primary inlet.',
        path: 'Secondary inlet to 2. A dead circuit cannot drain the dash valves.' },
    ],
  },
  {
    part: 'park',
    ports: [
      { num: '1', name: 'Supply', to: 'Dash supply tee (from the two-way check)', at: 'line:dashP:1' },
      { num: '2', name: 'Delivery', to: 'Spring brake quick release valve', at: 'line:park:0' },
      { num: '3', name: 'Exhaust', to: 'Atmosphere, under the dash' },
    ],
    states: [
      { name: 'Pushed in (brakes released)', live: (m) => m.parkIn,
        inside: 'The plunger closes the exhaust and opens the inlet. Supply air acting on the plunger holds the knob in against its spring.',
        path: '1 to 2: hold-off air to the spring brakes.' },
      { name: 'Pulled out (brakes applied)', live: (m) => !m.parkIn,
        inside: 'The inlet closes and the exhaust opens. Below about 40 psi the spring wins on its own and the knob pops out.',
        path: '2 to 3: hold-off air dumps and the springs apply.' },
    ],
  },
  {
    part: 'trailerValve',
    ports: [
      { num: '1', name: 'Supply', to: 'Dash supply tee (from the two-way check)', at: 'line:dashT:1' },
      { num: '2', name: 'Delivery', to: 'Tractor protection valve supply in', at: 'line:tSup:0' },
      { num: '3', name: 'Exhaust', to: 'Atmosphere, under the dash', at: 'vent:trailerSup' },
    ],
    states: [
      { name: 'Pushed in (trailer charged)', live: (m) => m.trailerIn,
        inside: 'Plunger in: exhaust closed, inlet open. Supply air holds it in.',
        path: '1 to 2: air to the red (emergency) line and the trailer.' },
      { name: 'Pulled out (trailer exhausted)', live: (m) => !m.trailerIn,
        inside: 'Inlet closed, exhaust open. It pops out on its own when tractor air drops too low (about 20 to 45 psi).',
        path: '2 to 3: the red line empties and the trailer spring brakes apply.' },
    ],
  },
  {
    part: 'sbqr',
    ports: [
      { num: '1', name: 'Inlet', to: 'Park control valve delivery 2', at: 'line:park:1' },
      { num: '2', name: 'Delivery (left)', to: 'Left rear spring brake hold-off port', at: 'line:sbL:0' },
      { num: '2', name: 'Delivery (right)', to: 'Right rear spring brake hold-off port', at: 'line:sbR:0' },
      { num: '3', name: 'Exhaust', to: 'Atmosphere', at: 'vent:sbqr' },
    ],
    states: [
      { name: 'Dumping (springs applying)', live: (m) => v(m, 'sbqr'),
        inside: 'The park valve exhausted the inlet. Hold-off air lifts the diaphragm off the exhaust seat.',
        path: '2 to 3: the springs apply fast, right at the axle.' },
      { name: 'Holding off (springs released)', live: (m) => m.hold > 60,
        inside: 'Inlet air holds the diaphragm on the exhaust seat and flows around its edge.',
        path: '1 to 2.' },
      { name: 'Empty (parked)', live: () => true, inside: 'No hold-off air: the diaphragm rests on the exhaust seat.', path: 'None. The power springs hold the brakes on.' },
    ],
  },
  {
    part: 'tpv',
    ports: [
      { name: 'Supply in', to: 'Trailer supply valve delivery', at: 'line:tSup:1' },
      { name: 'Service in', to: 'Foot valve trailer service', at: 'line:tSvc:1' },
      { name: 'Supply out', to: 'Red (emergency) gladhand', at: 'line:ghSup:0' },
      { name: 'Service out', to: 'Blue (service) gladhand', at: 'line:ghSvc:0' },
    ],
    states: [
      { name: 'Open', live: (m) => m.trailerSup > 45,
        inside: 'Red line pressure on the control piston holds the service passage open against the spring.',
        path: 'Supply in to supply out; service in to service out whenever the brakes are applied.' },
      { name: 'Closed (protecting the tractor)', live: () => true,
        inside: 'Red line pressure under about 45 psi: the spring shuts the service passage (and the supply side on most designs).',
        path: 'None: a broken trailer hose cannot drain the tractor.' },
    ],
  },
  {
    part: 'tsbv',
    ports: [
      { name: 'Supply', to: 'Red gladhand on the trailer (emergency line)', at: 'line:tSupT:1' },
      { name: 'Reservoir', to: 'Trailer tank', at: 'line:tTank:0' },
      { name: 'Delivery (left)', to: 'Trailer left spring brake hold-off port', at: 'line:tHoldL:0' },
      { name: 'Delivery (right)', to: 'Trailer right spring brake hold-off port', at: 'line:tHoldR:0' },
      { name: 'Exhaust', to: 'Atmosphere', at: 'vent:tsbv' },
    ],
    states: [
      { name: 'Charged (springs held off)', live: (m) => m.trailerSup > 60,
        inside: 'Red line air over about 60 psi pushes the piston over: the exhaust closes and the delivery opens. The check valve lifts and lets the trailer tank fill.',
        path: 'Supply to delivery and to the reservoir.' },
      { name: 'Emergency (springs applied)', live: () => true,
        inside: 'Red line lost: the spring moves the piston back and opens the delivery to exhaust. The check valve slams shut so the tank keeps its air.',
        path: 'Delivery to exhaust. The trailer parks itself.' },
    ],
  },
  {
    part: 'trelay',
    ports: [
      { num: '1', name: 'Supply', to: 'Trailer tank', at: 'line:tRelaySup:1' },
      { num: '4', name: 'Control', to: 'Blue gladhand on the trailer (service line)', at: 'line:tSvcT:1' },
      { num: '2', name: 'Delivery (left)', to: 'Trailer left service chamber', at: 'line:tRelayL:0' },
      { num: '2', name: 'Delivery (right)', to: 'Trailer right service chamber', at: 'line:tRelayR:0' },
      { num: '3', name: 'Exhaust', to: 'Atmosphere', at: 'vent:trelay' },
    ],
    states: [
      { name: 'Applying', live: (m) => m.trailerSvc > m.tSvc + 2,
        inside: 'The blue line signal on 4 pushes the piston down: the exhaust seats, then the inlet opens.',
        path: '1 to 2: trailer tank air, not tractor air, fills the trailer chambers.' },
      { name: 'Holding', live: (m) => m.trailerSvc > 2 && Math.abs(m.trailerSvc - m.tSvc) <= 2,
        inside: 'Delivery and control pressure balance: inlet and exhaust both closed.', path: 'None.' },
      { name: 'Releasing', live: (m) => m.tSvc > m.trailerSvc + 2,
        inside: 'The blue line exhausts back through the tractor. Delivery air lifts the piston off the exhaust seat.',
        path: '2 to 3, dumped at the trailer axle.' },
      { name: 'Released', live: () => true, inside: 'Piston up, inlet closed, exhaust open.', path: 'None.' },
    ],
  },
];

export const VALVE_OF: Record<string, ValveGuide> = Object.fromEntries(VALVES.map((g) => [g.part, g]));

/** The state the valve is in right now, by index, or -1 when none can be told from the model. */
export function liveState(g: ValveGuide, m: AirView): number {
  return g.states.findIndex((s) => s.live?.(m));
}
