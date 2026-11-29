// Text for the powertrain teardown on the 3D truck (src/ui/powertrain-teardown.ts): every unit that comes off the
// driveline, in a realistic shop order, and the pieces each one comes apart into on the inspection bench.
// Unit ids are the `td` tags in tools/truck-model; sub-part ids are the meshes' `sub` tags. The wheel end units are the
// left forward-rear wheel end (the same parts are on every drive wheel).
import type { TeardownPart } from './teardown-data';

export interface PtPart extends TeardownPart {
  /** Which area of the truck it is in (the list groups by this). */
  area: 'Transmission and driveline' | 'Forward-rear axle' | 'Rear-rear axle' | 'Left forward-rear wheel end';
  /** Which way it slides off before it is carried to the floor (meters, truck axes: +x forward, +z left). */
  pull?: [number, number, number];
  /** Bench order of its pieces: listed ones come off one at a time, the rest stay as the base piece. */
  bench?: string[];
}

const S = (id: string, name: string, does: string, made: string) => ({ id, name, does, made });
const UJ = [
  S('clip', 'Snap rings and bearing straps', 'Hold the bearing cups in the yoke bores: snap rings in grooves, or bolted half-round straps on the end yokes. They come off first.', 'Spring steel snap rings; stamped straps with grade 8 capscrews.'),
  S('cup', 'Bearing cups', 'Each trunnion turns in a needle bearing inside a hardened cup. Pressed out of the yoke along the trunnion axis with a U-joint press or a vise and sockets, never hammered.', 'Case-hardened steel cups.'),
  S('needles', 'Needle rollers', 'A full ring of needle rollers between the cup and the trunnion. Brinelled trunnions (dents worn in by the needles) mean the cross is scrap.', 'Through-hardened bearing steel rollers.'),
  S('seal', 'Trunnion seals', 'Keep grease in and water out at the base of each trunnion. Purge grease until it comes out of all four seals.', 'Nitrile rubber lip seals.'),
  S('zerk', 'Grease zerk', 'Fitting for the grease gun; grease reaches all four trunnions through drillings in the cross.', 'Steel fitting with a check ball.'),
  S('cross', 'Cross (spider)', 'Four trunnions at right angles. They let the shaft bend at an angle while it turns. Check the trunnions for brinelling, spalling and heat marks.', 'Forged, case-hardened alloy steel.'),
];
const shaftSubs = [
  S('flange', 'Drive flange and nuts', 'Forged into the outer end of the shaft. Studs from the hub pass through it and nuts with tapered dowels clamp it, so the hub turns with the shaft.', 'Forged medium-carbon steel; tapered split dowels, hardened nuts.'),
  S('shaft', 'Axle shaft and splines', 'Carries the drive torque from the differential side gear (its inner splines) out to the hub. It twists a little under load, like a torsion bar.', 'Induction-hardened forged alloy steel (4140-class), rolled splines.'),
];
const shaft = (id: string, name: string, side: 'left' | 'right'): PtPart => ({
  id, name, area: id.startsWith('fr') ? 'Forward-rear axle' : 'Rear-rear axle', needs: [], pull: [0, 0, side === 'left' ? 1.3 : -1.3], bench: ['flange'],
  does: 'A full-floating axle shaft: it only carries torque. The wheel and the truck weight ride on the hub bearings and spindle, so the shaft can come out with the truck on its wheels.',
  made: 'Forged alloy steel shaft, induction hardened, with the drive flange forged on its outer end.',
  inspect: 'Splines for twisting, wear steps and cracks at the root; the shaft for twist (a spiral in the paint or a bent flange); flange face and dowel holes; check for a broken shaft after wheel spin.',
  removal: 'Remove the flange nuts, strike the center of the flange with a brass hammer to pop the tapered dowels loose (never pry on the flange face), and slide the shaft straight out of the hub. Catch the oil.',
  subs: shaftSubs,
});

export const PT_TEARDOWN: PtPart[] = [
  {
    id: 'frCover', name: 'Forward-rear axle cover', area: 'Forward-rear axle', needs: [], pull: [-0.35, 0, 0],
    does: 'Closes the back of the axle housing bowl. Taking it off lets you see the ring gear, differential case and side gears without pulling the carrier.',
    made: 'Stamped steel with a fill plug in it. Sealed to the housing with RTV silicone or a gasket.',
    inspect: 'Oil level at the fill plug (level with the bottom of the hole); drained oil for metal, glitter or a burnt smell; the magnetic drain plug; with it off, the ring gear teeth.',
    removal: 'Drain the oil, remove the cover bolts and break the sealer loose with a plastic scraper. Clean both faces to bare metal before resealing.',
    subs: [S('cover', 'Cover, bolts and fill plug', 'Closes the housing; the fill plug sets the oil level.', 'Stamped steel, grade 8 bolts, steel plug.')],
  },
  {
    id: 'rrCover', name: 'Rear-rear axle cover', area: 'Rear-rear axle', needs: [], pull: [-0.35, 0, 0],
    does: 'Closes the back of the rear-rear housing bowl, the same as the forward-rear one.',
    made: 'Stamped steel with a fill plug, sealed with RTV or a gasket.',
    inspect: 'Oil level, the drained oil for metal and a burnt smell, the drain plug magnet, and the ring gear teeth.',
    removal: 'Drain the oil, unbolt the cover and clean off the old sealer.',
    subs: [S('cover', 'Cover, bolts and fill plug', 'Closes the housing; the fill plug sets the oil level.', 'Stamped steel, grade 8 bolts, steel plug.')],
  },
  {
    id: 'dsRear', name: 'Rear driveshaft (slip section)', area: 'Transmission and driveline', needs: [], pull: [0, -0.25, 0], bench: ['clip', 'cup', 'needles', 'seal', 'zerk', 'cross', 'slip'],
    does: 'The rear half of the two-piece main driveshaft, from the carrier bearing back to the power divider input. Its slip yoke lets the length change as the axles move up and down.',
    made: 'Thin-wall steel tube with forged weld yokes, a splined slip yoke with a seal boot, and a U-joint at the axle end.',
    inspect: 'U-joint play (pry each way: no movement), spline play and the grease boot, tube dents and missing balance weights, the paint-stick phasing marks lined up.',
    removal: 'Mark the slip yoke and tube so the phasing goes back the same. Remove the bearing straps at the axle yoke, collapse the slip joint and drop the shaft out. Tape the U-joint caps so the needles stay in.',
    subs: [
      S('rear', 'Tube and weld yoke', 'Carries torque the length of the shaft; balance weights are welded on.', 'Welded steel tube, forged steel yoke.'),
      S('slip', 'Slip yoke and seal boot', 'Splined to the stub from the carrier bearing so the shaft can change length.', 'Forged steel, coated splines, rubber boot.'),
      S('yoke', 'Yoke ears', 'Hold the U-joint bearing caps.', 'Forged steel.'),
      ...UJ,
    ],
  },
  {
    id: 'dsFront', name: 'Front driveshaft and carrier bearing', area: 'Transmission and driveline', needs: ['dsRear'], pull: [0, -0.25, 0], bench: ['clip', 'cup', 'needles', 'seal', 'zerk', 'cross', 'bracket', 'cushion', 'bearing'],
    does: 'The front half of the main driveshaft, from the transmission output yoke to the center carrier bearing. The carrier bearing holds the middle of the long shaft up on a crossmember.',
    made: 'Steel tube shaft with a stub that runs through a sealed ball bearing in a rubber cushion and a steel bracket.',
    inspect: 'Carrier bearing noise and play, a torn or soaked rubber cushion, the bracket bolts; U-joints as on the rear shaft.',
    removal: 'With the rear shaft out, unbolt the carrier bracket from the crossmember and the U-joint straps at the transmission yoke, and lower the shaft with the bearing on it.',
    subs: [
      S('front', 'Tube shaft and stub', 'Carries torque from the transmission to the carrier bearing; the stub is splined for the slip yoke.', 'Steel tube, forged weld yoke, steel stub shaft.'),
      S('bearing', 'Center bearing', 'A sealed ball bearing that holds the shaft up in the middle.', 'Steel ball bearing, rubber seals, grease for life.'),
      S('cushion', 'Rubber cushion', 'Isolates driveline vibration from the frame.', 'Molded rubber.'),
      S('bracket', 'Carrier bracket and bolts', 'Bolts the bearing to the crossmember.', 'Stamped steel, grade 8 bolts.'),
      S('yoke', 'Yoke ears', 'Hold the U-joint bearing caps.', 'Forged steel.'),
      ...UJ,
    ],
  },
  {
    id: 'trans', name: 'Transmission and clutch housing', area: 'Transmission and driveline', needs: ['dsFront'], pull: [-0.45, 0, 0],
    bench: ['tcm', 'shifter', 'actuator', 'oss', 'iss', 'yoke', 'cover', 'regulator', 'lines', 'cylinder', 'pto', 'housing', 'pack', 'planet', 'shaft'],
    does: 'Automated 10-speed: a twin countershaft 5-speed main box and a 2-speed planetary range. The TCM shifts it with air through the XY shifter and works the clutch with an actuator, so there is no clutch pedal.',
    made: 'Aluminum cases, case-hardened steel gears and shafts, a twin-plate dry clutch in the bell housing.',
    inspect: 'Oil level and condition, leaks at the seals, TCM codes and clutch wear values, output shaft end play and yoke seal, mounts.',
    removal: 'Support it on a transmission jack, unplug the TCM and sensors, disconnect the air supply, unbolt the bell housing from the flywheel housing, slide it straight back until the input shaft clears the clutch, then lower it. Never let it hang on the input shaft.',
    subs: [
      S('housing', 'Clutch (bell) housing', 'Bolts the transmission to the engine and covers the clutch.', 'Cast aluminum.'),
      S('pack', 'Twin-plate clutch', 'Two friction discs between the flywheel and a pressure plate. The actuator releases it for starts and shifts.', 'Ceramic or organic linings on steel discs, cast iron pressure plate, release bearing.'),
      S('actuator', 'Clutch actuator', 'An air cylinder the TCM controls through valves; it swings the release fork.', 'Aluminum body, piston, position sensor.'),
      S('case', 'Main case', 'Holds the input shaft, main shaft and two countershafts in their bearings.', 'Cast aluminum, ribbed.'),
      S('shaft', 'Main box gears and shafts', 'Input shaft, main shaft and twin countershafts. Sliding clutch collars lock one main shaft gear at a time.', 'Case-hardened alloy steel.'),
      S('planet', 'Range planetary', 'Sun gear on the main shaft, five planets on the output carrier, and a ring gear held for low range or locked for high.', 'Case-hardened alloy steel.'),
      S('shifter', 'XY shifter', 'Two electric or air motors move the shift rails across (Y) and in and out (X).', 'Aluminum housing, motors, rail position sensors.'),
      S('tcm', 'Transmission control module', 'Reads the sensors, picks the gear and runs the shifter and clutch. It talks to the engine on the J1939 network.', 'Sealed aluminum housing, circuit board, connectors.'),
      S('iss', 'Input shaft speed sensor', 'Reads the input shaft speed for clutch slip and shift timing.', 'Magnetic pickup, plastic connector.'),
      S('oss', 'Output shaft speed sensor', 'Reads the output speed: road speed and the ratio check.', 'Magnetic pickup, plastic connector.'),
      S('cylinder', 'Range cylinder', 'An air piston that shifts the range planetary between low and high.', 'Aluminum bore, piston and seals.'),
      S('regulator', 'Air filter and regulator', 'Cleans and regulates the shift air (about 60 psi).', 'Cast aluminum body, filter element, bowl.'),
      S('lines', 'Air lines', 'Supply and range air.', 'Nylon tubing, push-to-connect fittings.'),
      S('pto', 'PTO covers', 'Cover the openings where a power take-off can be mounted.', 'Steel plates, gaskets, bolts.'),
      S('cover', 'Rear bearing cover', 'Holds the output bearing and seal.', 'Cast aluminum.'),
      S('yoke', 'Output yoke and nut', 'Connects the output shaft to the driveshaft U-joint.', 'Forged steel, nut torqued and staked.'),
    ],
  },
  {
    id: 'dsInter', name: 'Inter-axle shaft', area: 'Transmission and driveline', needs: [], pull: [0, -0.25, 0], bench: ['clip', 'cup', 'needles', 'seal', 'zerk', 'cross'],
    does: 'Short shaft from the forward-rear thru-shaft to the rear-rear pinion. Its slip joint takes up the change in distance as the two axles move.',
    made: 'Steel tube with a splined slip joint and two U-joints.',
    inspect: 'U-joint play, slip spline wear and boot, the working angles (equal at both ends).',
    removal: 'Remove the U-joint straps at both axles, collapse the slip joint and lower the shaft.',
    subs: [
      S('inter', 'Tube and slip joint', 'Carries torque between the axles and changes length.', 'Steel tube, splined slip yoke, rubber boot.'),
      S('yoke', 'Yoke ears', 'Hold the U-joint caps.', 'Forged steel.'),
      ...UJ,
    ],
  },
  shaft('frShaftL', 'Forward-rear left axle shaft', 'left'),
  shaft('frShaftR', 'Forward-rear right axle shaft', 'right'),
  shaft('rrShaftL', 'Rear-rear left axle shaft', 'left'),
  shaft('rrShaftR', 'Rear-rear right axle shaft', 'right'),
  {
    id: 'frCarrier', name: 'Forward-rear carrier and power divider', area: 'Forward-rear axle', needs: ['frCover', 'dsRear', 'dsInter', 'frShaftL', 'frShaftR'], pull: [0.55, 0, 0],
    bench: ['yokeIn', 'yokeOut', 'lockout', 'thruCage', 'thruShaft', 'inputShaft', 'iadGears', 'helical', 'caps', 'carrierBrg', 'casePlain', 'sides', 'spiders', 'ring', 'caseFlange', 'pinionBrg', 'pinion'],
    does: 'The forward-rear axle\'s carrier holds two gear sets. Up top, the power divider: an inter-axle differential (IAD) splits the driveshaft torque between the two axles, through a helical gear pair to this axle\'s pinion and through the thru-shaft to the rear axle. Below, the spiral bevel ring and pinion (37:11 = 3.36:1) and the differential turn the drive 90 degrees to the axle shafts. Because the helical pair turns this pinion backward, its ring gear is on the right of the pinion, the mirror of the rear-rear axle.',
    made: 'Cast iron carrier, case-hardened (carburized) alloy steel gears, tapered roller bearings, a two-piece ductile iron differential case.',
    inspect: 'Ring gear tooth contact pattern (marking compound), backlash 0.008 to 0.018 in with a dial indicator, pinion bearing preload, IAD lockout fork and collar, helical gear teeth, spider and side gear wear.',
    removal: 'Drain the oil, pull both axle shafts, disconnect the driveshafts and the lockout air line, remove the carrier-to-housing nuts and lift the carrier out the front with a carrier jack. It weighs around 400 lb.',
    subs: [
      S('carrier', 'Carrier casting', 'Holds the pinion, the differential and the power divider in their bearings and bolts into the front of the housing.', 'Cast iron.'),
      S('caps', 'Bearing caps and adjusting rings', 'Hold the differential case bearings. The threaded rings set the backlash and the carrier bearing preload.', 'Cast iron caps, steel adjusting rings, lock tabs.'),
      S('ring', 'Ring gear', '37 spiral bevel teeth. Bolted to the case flange. The curved teeth overlap, so several are in contact at once: quieter and stronger than straight teeth.', 'Carburized alloy steel, lapped as a matched set with its pinion.'),
      S('pinion', 'Drive pinion', '11 spiral teeth on the end of the pinion shaft, cut as a matched set with the ring gear (the numbers are etched on both).', 'Carburized alloy steel.'),
      S('pinionBrg', 'Pinion bearings', 'Two tapered roller bearings, preloaded so the pinion cannot move away from the ring gear under load.', 'Bearing steel cones and cups.'),
      S('caseFlange', 'Flange case half', 'The differential case half the ring gear bolts to.', 'Ductile iron.'),
      S('casePlain', 'Plain case half', 'Closes the case and clamps the spider cross. The halves are marked to go back together the same way.', 'Ductile iron, grade 8 bolts.'),
      S('carrierBrg', 'Differential bearings', 'Tapered roller bearings at each end of the case.', 'Bearing steel.'),
      S('spiders', 'Spider cross and pinions', 'Four 10-tooth bevel pinions on the cross. They turn with the case, and spin on the cross only when one wheel turns faster than the other, as in a turn.', 'Hardened alloy steel cross, carburized pinions, bronze or steel thrust washers.'),
      S('sides', 'Side gears', 'Two 16-tooth bevel gears splined to the axle shafts. The spider pinions drive both; the outside wheel in a turn speeds up exactly as much as the inside one slows down.', 'Carburized alloy steel.'),
      S('helical', 'Helical drive and driven gears', 'The 1:1 helical pair that takes this axle\'s share of the torque from the IAD down to the pinion shaft.', 'Carburized alloy steel.'),
      S('iadGears', 'Inter-axle differential', 'A small differential on the input shaft that lets the two axles turn at different speeds (tire size, turns). Locking it ties them together for poor traction.', 'Hardened steel cross, bevel pinions and side gears.'),
      S('inputShaft', 'Input shaft and bearing', 'Carries the driveshaft torque into the IAD cross.', 'Alloy steel shaft, tapered bearing.'),
      S('thruShaft', 'Thru-shaft', 'Runs from the IAD\'s rear side gear over the ring gear to the output yoke for the rear-rear axle.', 'Alloy steel shaft, bearing.'),
      S('thruCage', 'Thru-shaft bearing cage', 'Holds the thru-shaft rear bearing and seal in the housing.', 'Cast iron.'),
      S('lockout', 'IAD lockout', 'An air cylinder and fork slide a clutch collar to lock the input shaft to the helical drive gear. A switch lights the dash lamp.', 'Shift cylinder, steel collar and fork, indicator switch.'),
      S('pdu', 'Input seal retainer', 'Holds the input shaft seal.', 'Machined iron.'),
      S('yokeIn', 'Input yoke', 'Where the rear driveshaft bolts on.', 'Forged steel, staked nut.'),
      S('yokeOut', 'Output yoke', 'Where the inter-axle shaft bolts on.', 'Forged steel.'),
    ],
  },
  {
    id: 'rrCarrier', name: 'Rear-rear carrier', area: 'Rear-rear axle', needs: ['rrCover', 'dsInter', 'rrShaftL', 'rrShaftR'], pull: [0.55, 0, 0],
    bench: ['yokeIn', 'caps', 'carrierBrg', 'casePlain', 'sides', 'spiders', 'ring', 'caseFlange', 'pinionBrg', 'pinion'],
    does: 'A single-reduction carrier: the spiral bevel pinion (11 teeth) drives the ring gear (37 teeth) on the differential case, and the differential splits the torque between the two axle shafts.',
    made: 'Cast iron carrier, carburized alloy steel gears, tapered roller bearings, a two-piece ductile iron case.',
    inspect: 'Contact pattern and backlash on the ring gear, pinion bearing preload (rotating torque), side gear and spider wear, thrust washer thickness.',
    removal: 'Drain the oil, pull both axle shafts, disconnect the inter-axle shaft, unbolt the carrier and lift it out the front on a carrier jack.',
    subs: [
      S('carrier', 'Carrier casting', 'Holds the pinion and the differential in their bearings.', 'Cast iron.'),
      S('caps', 'Bearing caps and adjusting rings', 'Set backlash and differential bearing preload.', 'Cast iron, steel rings.'),
      S('ring', 'Ring gear', '37 spiral bevel teeth, on the left of the pinion.', 'Carburized alloy steel, matched to its pinion.'),
      S('pinion', 'Drive pinion', '11 spiral bevel teeth, the opposite hand to the ring gear.', 'Carburized alloy steel.'),
      S('pinionBrg', 'Pinion bearings', 'Preloaded tapered roller bearings.', 'Bearing steel.'),
      S('caseFlange', 'Flange case half', 'Carries the ring gear.', 'Ductile iron.'),
      S('casePlain', 'Plain case half', 'Clamps the spider cross.', 'Ductile iron.'),
      S('carrierBrg', 'Differential bearings', 'Tapered roller bearings at each end of the case.', 'Bearing steel.'),
      S('spiders', 'Spider cross and pinions', 'Four bevel pinions that let the two wheels turn at different speeds.', 'Hardened alloy steel.'),
      S('sides', 'Side gears', 'Splined to the axle shafts.', 'Carburized alloy steel.'),
      S('yokeIn', 'Input yoke', 'Where the inter-axle shaft bolts on.', 'Forged steel.'),
    ],
  },
  {
    id: 'weChamber', name: 'Spring brake chamber and pushrod', area: 'Left forward-rear wheel end', needs: [], pull: [0.25, -0.1, 0], bench: ['spring', 'pushrod'],
    does: 'The 30/30 chamber on the axle bracket. The service side pushes the rod when you brake; the spring side applies the brake when its hold-off air is lost (parking and emergency brake).',
    made: 'Stamped steel housings, rubber diaphragms, a very strong coil spring in the spring housing, steel pushrod and clevis.',
    inspect: 'Pushrod stroke, cracks, the clamp band, diaphragm leaks with soapy water, the caging bolt stored in its pocket.',
    removal: 'Chock the wheels. Cage the spring with the release bolt (wind it out until it stops) so the spring is held, drain the air, disconnect the hoses, remove the clevis pin and the two mounting nuts. Never open the spring housing: replace the whole chamber.',
    subs: [
      S('service', 'Service chamber', 'Air on the diaphragm pushes the rod to apply the brake.', 'Stamped steel halves, rubber diaphragm, clamp band.'),
      S('spring', 'Spring brake housing', 'A big spring held off by air. Lose the air and it pushes the rod.', 'Steel housing, coil spring, caging bolt.'),
      S('pushrod', 'Pushrod and clevis', 'Pushes the slack adjuster arm.', 'Steel rod, forged clevis and pin.'),
    ],
  },
  {
    id: 'weWheels', name: 'Dual wheels and tires', area: 'Left forward-rear wheel end', needs: [], pull: [0, 0, 0.7], bench: ['tires'],
    does: 'Two aluminum disc wheels side by side on the hub studs, each with a 22.5 in drive tire. Hub piloted: the center bore rides on the hub pilots, and the flange nuts clamp both wheels.',
    made: 'Forged aluminum disc wheels; steel-belted radial tires with deep drive lugs.',
    inspect: 'Tread depth (4/32 in minimum on drive tires), matched duals (within 1/4 in diameter), pressure, cuts and bulges, cracked wheels or stud holes, rust trails from loose nuts.',
    removal: 'Loosen the nuts in a star pattern, take them off with the outer wheel, then pull the inner wheel. Use a wheel dolly: a dual set weighs well over 200 lb.',
    subs: [
      S('wheels', 'Disc wheels', 'Hold the tire beads; the disc bolts to the hub.', 'Forged aluminum.'),
      S('tires', 'Drive tires', 'Put the torque on the road; deep lugs for traction.', 'Rubber, steel belts and bead wires.'),
    ],
  },
  {
    id: 'weDrum', name: 'Brake drum', area: 'Left forward-rear wheel end', needs: ['weWheels'], pull: [0, 0, 0.5],
    does: 'Turns with the wheel. The shoes press against its inside to stop the truck. Outboard-mounted, so it comes off without pulling the hub.',
    made: 'Cast iron (or cast iron with a steel shell), machined braking surface.',
    inspect: 'Diameter against the maximum stamped on it, heat checks and cracks (any crack that reaches an edge means replace), blue heat marks, out of round.',
    removal: 'With the wheels off, back off the slack adjuster, then pull the drum off the hub pilots. It is heavy (100 lb or more).',
    subs: [S('drum', 'Drum', 'The rotating braking surface.', 'Cast iron.')],
  },
  {
    id: 'weShoes', name: 'Brake shoes', area: 'Left forward-rear wheel end', needs: ['weDrum'], pull: [0, 0, 0.45],
    does: 'Two shoes pivot on the anchor pin. The S-cam pushes their rollers apart so the linings press on the drum.',
    made: 'Steel shoe tables and webs, riveted or bonded friction linings, steel rollers and anchor pins.',
    inspect: 'Lining thickness (1/4 in minimum at the thinnest point), cracks, oil or grease on the linings, the rollers and anchor pin bushings.',
    removal: 'Push the bottom shoe up and pull the rollers, unhook the return spring, then swing the shoes off the anchor pins.',
    subs: [S('shoes', 'Shoes, linings, rollers and anchor pin', 'Press on the drum when the cam turns.', 'Steel shoes, friction linings, hardened rollers.')],
  },
  {
    id: 'weHub', name: 'Hub and wheel bearings', area: 'Left forward-rear wheel end', needs: ['weDrum', 'frShaftL'], pull: [0, 0, 0.55],
    does: 'Turns on two tapered roller bearings on the spindle and carries the weight. The wheels bolt to its studs, the axle shaft drives it through the flange, and its tone ring feeds the ABS sensor.',
    made: 'Cast iron or aluminum hub, pressed-in wheel studs, tapered roller bearings, an oil seal, a toothed tone ring.',
    inspect: 'Bearing end play 0.001 to 0.005 in with a dial indicator, oil leaks at the seal, cup and cone pitting, stud threads, the tone ring for damaged teeth.',
    removal: 'With the axle shaft out, bend back the lock, remove the spindle nuts and the outer bearing, and pull the hub straight off the spindle (it is heavy).',
    subs: [S('hub', 'Hub, studs, nuts and tone ring', 'Turns on the bearings and carries the wheels.', 'Cast hub, steel studs and nuts, tone ring.')],
  },
  {
    id: 'weAbs', name: 'ABS wheel speed sensor', area: 'Left forward-rear wheel end', needs: ['weHub'], pull: [0, 0.1, 0.35],
    does: 'A magnetic sensor in a spring clip next to the tone ring. Each tooth that passes makes a pulse; the ABS module counts them for wheel speed.',
    made: 'Magnet and coil sealed in a brass or steel body, a friction sleeve, a cable to the harness.',
    inspect: 'Resistance (about 1,500 to 2,500 ohms), AC output while spinning the wheel, the cable; push it in until it touches the tone ring.',
    removal: 'With the hub off, pull the sensor and its clip out of the block on the axle and unplug the cable.',
    subs: [S('abs', 'Sensor, clip and cable', 'Reads the tone ring.', 'Sealed sensor, spring clip, cable.')],
  },
  {
    id: 'weSlack', name: 'Automatic slack adjuster', area: 'Left forward-rear wheel end', needs: ['weChamber'], pull: [0.1, -0.2, 0],
    does: 'The lever on the camshaft splines. It turns the cam when the pushrod pushes it and takes up lining wear on its own.',
    made: 'Forged steel body with a worm and gear inside, a manual adjusting hex, a control arm, a grease fitting.',
    inspect: 'Stroke at 90 to 100 psi, the control arm mounting, the boot and grease, play in the clevis pin.',
    removal: 'Mark the control arm position, remove the clevis pin and the snap ring, back the adjuster off and slide it off the cam splines.',
    subs: [S('slack', 'Slack adjuster', 'Turns the cam and keeps the brake adjusted.', 'Forged steel body, worm gear set.')],
  },
  {
    id: 'weCam', name: 'S-camshaft and cam tube', area: 'Left forward-rear wheel end', needs: ['weSlack', 'weShoes'], pull: [0, 0, 0.5],
    does: 'The camshaft runs in bushings in the cam tube. Turning it, its S-shaped head spreads the shoes.',
    made: 'Forged steel camshaft, hardened cam head, bronze or nylon bushings in a steel tube.',
    inspect: 'Bushing play (no more than 0.030 in up and down at the slack end), the cam head for flat spots, grease getting to both bushings.',
    removal: 'With the shoes and the slack off, pull the cam out through the spider. The tube unbolts from the axle bracket.',
    subs: [S('camtube', 'Camshaft, tube and bushings', 'Turns the S-cam.', 'Forged steel, bushings, steel tube.')],
  },
];
