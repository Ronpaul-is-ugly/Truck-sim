// What each numbered part of the anatomical air brake model is, how it works and how a tech checks it.
export type Sys = 'supply' | 'primary' | 'secondary' | 'park' | 'trailer' | 'foundation' | 'control';

export const SYS: Record<Sys, { name: string; col: 'blue' | 'green' | 'red' | 'amber' | 'violet' | 'grey' }> = {
  supply: { name: 'Supply', col: 'blue' },
  primary: { name: 'Primary · rear', col: 'green' },
  secondary: { name: 'Secondary · front', col: 'red' },
  park: { name: 'Park · spring hold-off', col: 'amber' },
  trailer: { name: 'Trailer', col: 'violet' },
  foundation: { name: 'Foundation brake', col: 'grey' },
  control: { name: 'Driver controls', col: 'grey' },
};

export interface PartInfo { n: number; name: string; short?: string; sys: Sys; what: string; how: string[]; check: string }

export const PARTS: Record<string, PartInfo> = {
  compressor: {
    n: 1, name: 'Air compressor', sys: 'supply',
    what: 'Makes the air for the whole system. It is gear-driven off the engine, so it turns whenever the engine runs.',
    how: [
      'Downstroke: the piston pulls filtered air from the engine intake past the inlet reed valve.',
      'Upstroke: the air is squeezed and pushed past the discharge valve into the discharge line, hot (300 °F or more).',
      'When the governor signals cut-out, the unloader holds the inlet open: the piston keeps moving but pumps nothing.',
    ],
    check: 'Build-up from 85 to 100 psi at governed rpm should take 45 s or less. Look for oil carry-over at the dryer purge and a carbon-choked discharge line.',
  },
  governor: {
    n: 2, name: 'Governor', sys: 'supply',
    what: 'Turns the compressor\'s pumping on and off. It reads supply tank pressure and sends an unloader signal.',
    how: [
      'Supply tank air pushes on the governor piston against a spring.',
      'At cut-out (about 125 psi) the piston lifts and sends air to the compressor unloader and the dryer purge.',
      'When pressure falls about 20 psi (cut-in, about 105 psi), the spring wins, the signal exhausts and pumping resumes.',
    ],
    check: 'Watch the gauge: cut-out 120 to 135 psi, cut-in no more than 25 psi below. You should hear the dryer purge at cut-out.',
  },
  dryer: {
    n: 3, name: 'Air dryer', sys: 'supply',
    what: 'Takes water, oil and dirt out of the compressed air before it reaches the tanks.',
    how: [
      'Hot air enters at the bottom and cools; water and oil drop into the sump.',
      'The air rises through the desiccant cartridge, which soaks up the remaining moisture.',
      'At cut-out the purge valve opens: a burst of dry air flows back through the desiccant and blows the sump out to atmosphere.',
    ],
    check: 'A short purge at every cut-out is normal. Water in the tanks means a saturated cartridge; a constant blow at the purge means a stuck purge valve.',
  },
  wet: {
    n: 4, name: 'Supply (wet) tank', short: 'Supply (wet) tank', sys: 'supply',
    what: 'The first tank the air reaches. It catches what water the dryer misses and feeds both service tanks.',
    how: [
      'Compressed air from the dryer arrives here first.',
      'One-way check valves let air flow on to the primary and secondary tanks, but never back.',
      'Its pressure is what the governor reads.',
    ],
    check: 'Drain daily with the drain valve. Water that comes out means the dryer needs service.',
  },
  safety: {
    n: 5, name: 'Safety valve', sys: 'supply',
    what: 'Protects the system if the governor fails and the compressor keeps pumping.',
    how: [
      'A spring holds a ball on its seat.',
      'At about 150 psi the air lifts the ball and blows off loudly.',
      'It reseats near 140 psi.',
    ],
    check: 'A safety valve that pops means the governor is not cutting out. Fix the cause; never plug the valve.',
  },
  primary: {
    n: 6, name: 'Primary tank', sys: 'primary',
    what: 'Stores air for the primary circuit, which on most tractors works the rear service brakes.',
    how: [
      'Filled from the supply tank through a one-way check valve.',
      'Feeds the primary half of the foot valve and the rear relay valve.',
      'Its pressure is the green needle on the dash gauge.',
    ],
    check: 'With the engine off and the brakes released, the drop should be no more than 2 psi in 1 minute (single vehicle).',
  },
  secondary: {
    n: 7, name: 'Secondary tank', sys: 'secondary',
    what: 'Stores air for the secondary circuit, which works the front service brakes.',
    how: [
      'Filled from the supply tank through its own one-way check valve.',
      'If the primary circuit fails, the secondary still brakes the truck.',
      'Its pressure is the red needle on the dash gauge.',
    ],
    check: 'Same leak-down test as the primary. A drop on one needle only points to that circuit.',
  },
  check: {
    n: 8, name: 'One-way check valves', short: 'Check valves', sys: 'supply',
    what: 'Let air into the primary and secondary tanks and stop it from flowing back if the supply side loses air.',
    how: [
      'Air from the supply tank lifts the check off its seat.',
      'If upstream pressure drops, the spring and tank pressure close it.',
      'This is what keeps one good circuit charged when the other one leaks.',
    ],
    check: 'Drain the supply tank with the engine off: the primary and secondary needles must not fall.',
  },
  drains: {
    n: 9, name: 'Drain valves', sys: 'supply',
    what: 'Let you blow water and oil out of each tank.',
    how: ['A pull cable or petcock opens a port at the bottom of the tank.', 'Tank pressure blows the water out.', 'Some trucks have automatic (spitter) valves on the supply tank.'],
    check: 'Open each fully until only air comes out. Use the Drain button here to watch the warning light and spring brakes come on as air falls.',
  },
  foot: {
    n: 10, name: 'Dual brake (foot) valve', short: 'Foot valve', sys: 'control',
    what: 'The driver\'s service brake control. It sends air to the brakes in proportion to how far the pedal is pushed.',
    how: [
      'The treadle pushes the plunger and a rubber graduating spring onto the primary piston.',
      'The primary piston closes its exhaust and opens its inlet: primary air goes to the rear relay valve.',
      'That primary pressure also pushes the relay piston below, which does the same for the secondary circuit to the front.',
      'Let off the pedal and both deliveries exhaust out the bottom port.',
    ],
    check: 'Apply pressure should track pedal travel smoothly. Air at the exhaust with the pedal released means a leaking inlet valve.',
  },
  relay: {
    n: 11, name: 'Relay valve', sys: 'primary',
    what: 'Fills and empties the rear chambers quickly, close to the axle, so the rear brakes are not slow at the end of long lines.',
    how: [
      'A small control signal from the foot valve pushes its piston down.',
      'The piston opens the inlet: primary tank air flows straight to the rear service chambers.',
      'Release the pedal and the control air exhausts: the piston lifts and the chambers dump through the relay\'s own exhaust.',
    ],
    check: 'Listen for a fast exhaust at the relay when the pedal is released. A steady leak with the brakes applied is a bad inlet/exhaust seal.',
  },
  qr: {
    n: 12, name: 'Quick release valve', sys: 'secondary',
    what: 'Lets the front chambers exhaust right at the axle so the brakes release fast.',
    how: [
      'Applying: air pushes the diaphragm down onto the exhaust and flows out to both chambers.',
      'Releasing: line pressure drops above the diaphragm, it lifts, and chamber air exits the exhaust port.',
    ],
    check: 'Leaks out of the exhaust with the brakes applied mean a bad diaphragm.',
  },
  service: {
    n: 13, name: 'Front service chambers (Type 20)', short: 'Service chambers', sys: 'secondary',
    what: 'Turn air pressure into a push on the slack adjuster.',
    how: [
      'Air enters the pressure side and pushes a rubber diaphragm and push plate.',
      'The pushrod moves out (force = pressure × 20 in²: 2,000 lb at 100 psi).',
      'With the air gone, the return spring pulls the rod back.',
    ],
    check: 'Measure pushrod stroke at a 90 to 100 psi application. Type 20 readjustment limit: 1.75 in.',
  },
  spring: {
    n: 14, name: 'Rear spring brake chambers (Type 30/30)', short: 'Spring brake chambers', sys: 'park',
    what: 'Two chambers in one: a service chamber for normal braking and a big power spring for parking and emergencies.',
    how: [
      'Front half: a service chamber worked by the relay valve, like the fronts.',
      'Rear half: the power spring is held compressed by hold-off air from the park control valve.',
      'Pull the yellow knob (or lose air below about 20 to 45 psi) and the spring pushes the rod: brakes on.',
    ],
    check: 'Type 30 limit: 2.0 in. Never open the spring housing. Cage the spring with its release bolt before removing a chamber.',
  },
  slack: {
    n: 15, name: 'Automatic slack adjusters', short: 'Slack adjusters', sys: 'foundation',
    what: 'The lever between the pushrod and the S-cam, and the part that keeps the brake in adjustment.',
    how: [
      'The pushrod pushes the slack arm, which rotates the camshaft.',
      'Inside, a worm gear and wheel connect the arm to the splined camshaft.',
      'As the linings wear, a clutch inside turns the worm a little each stroke to take up the slack.',
    ],
    check: 'Stroke over the limit means a worn or failing adjuster or a foundation brake problem. Do not just back it off by hand.',
  },
  foundation: {
    n: 16, name: 'S-cam drum brakes', short: 'S-cam drum brakes', sys: 'foundation',
    what: 'Where air becomes stopping force: the shoes rub the drum that turns with the wheel.',
    how: [
      'The camshaft turns the S-shaped cam head between the shoe rollers.',
      'The cam spreads the shoes so the linings press the drum.',
      'Return springs pull the shoes back when the cam turns back.',
    ],
    check: 'Check lining thickness, cracked drums and a free-turning camshaft (grease the cam bushings).',
  },
  dc: {
    n: 17, name: 'Two-way check valve', short: 'Two-way check valve', sys: 'park',
    what: 'Feeds the dash valves from whichever tank, primary or secondary, has more air.',
    how: ['Air from both tanks pushes on a shuttle.', 'The higher pressure shoves the shuttle over and seals off the lower side.', 'So one failed circuit cannot drain the parking or trailer supply.'],
    check: 'With one circuit drained, the park brake must still release from the other.',
  },
  park: {
    n: 18, name: 'Park control valve (yellow)', short: 'Park control valve', sys: 'park',
    what: 'The driver\'s parking brake control on the dash.',
    how: [
      'Push in: dash supply air goes to the rear spring brakes and compresses the power springs: brakes off.',
      'Pull out: the hold-off air exhausts, the springs push the rods: brakes on.',
      `It won't stay in below about 65 psi, and pops out on its own around 40 psi.`,
    ],
    check: 'With the engine off, fan the brakes down: the knob should pop out between 20 and 45 psi.',
  },
  trailerValve: {
    n: 19, name: 'Trailer air supply valve (red)', short: 'Trailer supply valve', sys: 'trailer',
    what: 'Charges the trailer and controls its spring brakes.',
    how: ['Push in: air goes through the tractor protection valve to the red (emergency) line.', 'Pull out: the red line exhausts and the trailer\'s spring brakes apply.', 'It pops out on its own if tractor air falls too low.'],
    check: 'Tug test: trailer knob out, tractor park in, pull gently against the trailer brakes.',
  },
  sbqr: {
    n: 20, name: 'Spring brake quick release valve', short: 'Spring brake QR valve', sys: 'park',
    what: 'Fills and dumps the spring brake hold-off air close to the rear axle.',
    how: ['Air from the park control valve flows through to both hold-off chambers.', 'When the park valve exhausts, the diaphragm lifts and the hold-off air dumps here, so the springs apply fast.'],
    check: 'A blow from its exhaust with the park brake released means a leaking spring brake diaphragm downstream or a bad valve.',
  },
  tpv: {
    n: 21, name: 'Tractor protection valve', short: 'Tractor protection', sys: 'trailer',
    what: 'Protects the tractor\'s air if the trailer breaks away or a trailer line fails.',
    how: [
      'The red (supply) line pressure holds it open.',
      'Service signals from the foot valve pass through to the blue line.',
      'If trailer supply falls below about 45 psi it closes both lines, keeping the tractor\'s air.',
    ],
    check: 'With the trailer supply knob out, apply the brakes: no air should come out of the blue gladhand.',
  },
  gladhands: {
    n: 22, name: 'Gladhands', sys: 'trailer',
    what: 'The couplers that connect the tractor air lines to the trailer.',
    how: ['Red: emergency (supply) line, always charged when the trailer knob is in.', 'Blue: service (control) line, charged only while the brakes are applied.', 'Rubber seals make the joint; the tractor and trailer hands lock by twisting together.'],
    check: 'Check the seals for cracks and leaks at the joint, and that red goes to red, blue to blue.',
  },
  gauge: {
    n: 23, name: 'Dash air gauge and low air warning', short: 'Air gauge', sys: 'control',
    what: 'Shows the driver the pressure in the primary (green) and secondary (red) tanks.',
    how: ['Each needle reads its own tank.', 'A low air warning light and buzzer come on below 60 psi.'],
    check: 'Fan the brakes with the engine off: the warning must come on at or above 60 psi.',
  },
  trailerTank: {
    n: 24, name: 'Trailer reservoir', short: 'Trailer tank', sys: 'trailer',
    what: 'The trailer carries its own air. This tank stores it, filled from the tractor through the red (supply) line.',
    how: [
      'Red line air flows through the spring brake valve and its one-way check into the tank.',
      'Charging a trailer from empty takes a while and pulls the tractor gauges down: that is normal.',
      'When the brakes are applied, the trailer relay valve takes its air from here, not from the tractor.',
    ],
    check: 'Drain it daily like the tractor tanks. If the trailer brakes drag after charging, check that the tank actually built pressure.',
  },
  tsbv: {
    n: 25, name: 'Trailer spring brake valve', short: 'Trailer spring valve', sys: 'trailer',
    what: 'Decides whether the trailer spring brakes are held off, from the pressure in the red line.',
    how: [
      'Red line above about 60 psi: it sends air to the trailer spring brake hold-off chambers and the springs release.',
      'Red line lost (knob pulled, hose broken, trailer breaks away): it exhausts the hold-off air and the springs apply.',
      'Its check valve keeps the trailer tank from bleeding back out of a broken red line.',
    ],
    check: 'With the trailer charged, pull the red knob: you should hear the trailer exhaust and the trailer brakes set.',
  },
  trelay: {
    n: 26, name: 'Trailer relay valve', short: 'Trailer relay valve', sys: 'trailer',
    what: 'Applies the trailer service brakes from the trailer\'s own tank, using the blue line only as a signal.',
    how: [
      'The blue (service) line carries the foot valve signal through the tractor protection valve.',
      'That signal pushes the relay piston: trailer tank air flows to the trailer service chambers.',
      'Off the pedal, the signal exhausts and the relay dumps the chambers at the trailer.',
    ],
    check: 'Hand-valve or pedal apply with the trailer charged: all trailer pushrods should move together and release quickly.',
  },
  tspring: {
    n: 27, name: 'Trailer spring brake chambers (Type 30/30)', short: 'Trailer chambers', sys: 'trailer',
    what: 'Same 30/30 piggyback chambers as the tractor drive axle, worked by the trailer relay and spring brake valves.',
    how: [
      'Service half: air from the trailer relay valve when the brakes are applied.',
      'Spring half: hold-off air from the trailer spring brake valve keeps the power spring caged.',
      'Lose the red line and the springs apply: this is the trailer\'s parking and emergency brake.',
    ],
    check: 'Type 30 readjustment limit: 2.0 in at 90 to 100 psi. Check the trailer like the tractor, every wheel.',
  },
};

export const ORDER = Object.entries(PARTS).sort((a, b) => a[1].n - b[1].n).map(([k]) => k);
