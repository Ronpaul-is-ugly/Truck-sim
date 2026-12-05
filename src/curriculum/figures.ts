// Course diagrams, keyed by id. Lesson sections reference them with `fig`. Every figure is an original technical
// schematic drawn for this course in the Tek drafting style (src/curriculum/fig-kit.ts), not traced from any
// publication. Numbers shown are typical values the lessons cite; the maker's spec always wins.
import { AIR_DUAL, SCAM, TRAILER } from './figs/air';
import { AFTER, BORE, COMMON_RAIL, COOL, ENGINE_BRAKE, FOUR_STROKE, LUBE, OIL_ANALYSIS, TORQUE_SEQ, TURBO, VALVE_LASH } from './figs/engine';
import { AC, HVAC_AIR } from './figs/hvac';
import { CLUTCH, DIFF, PT, UJOINT } from './figs/powertrain';
import { OHM, OHMDX, SP, VDROP, WIRE, RELAYMOTOR, SENS } from './figs/circuits';
import { CAN, CIRC, METER_FIG, PARASITIC, RELAY, SEVEN_WAY, STARTING } from './figs/electrical';
import { HELIX, MECHFUEL, VE } from './figs/fuel';
import { AC_CLUTCH, AMT, BELT, CAB_CHECK, CALIPER, CAREER, COOLANT_CHART, EMISSIONS_TIMELINE, FRAME_WELD, HV_SYSTEM, KINGPIN, PERF_FLOW, PM_WALK, PTO, STORED_ENERGY } from './figs/extra';
import { ALIGN, FIFTH_WHEEL, HYD_BRAKE, STEER_AXLE, TIRE_WEAR, WHEEL_END } from './figs/chassis';

export const FIGURES: Record<string, { svg: string; caption: string }> = {
  'air-dual': { svg: AIR_DUAL, caption: 'Simplified dual air brake system: supply, primary (rear) and secondary (front) circuits, relay and quick release valves, and parking (spring) brake control.' },
  'aftertreatment': { svg: AFTER, caption: 'Typical 2010-and-later exhaust aftertreatment layout and its sensors. Order and packaging vary by maker; many put DOC, DPF and SCR in one box.' },
  'cooling-flow': { svg: COOL, caption: 'Coolant flow on a typical EGR engine. Cold: thermostats send coolant back to the pump. Hot: they open to the radiator.' },
  'ac-cycle': { svg: AC, caption: 'Refrigeration cycle with a thermal expansion valve and receiver-drier. Orifice tube systems use a fixed orifice and a low-side accumulator instead.' },
  'lube-flow': { svg: LUBE, caption: 'Pressure lubrication: pump, cooler, filters, main gallery and the parts it feeds, with the valves that protect the system.' },
  'trailer-air': { svg: TRAILER, caption: 'Trailer air system with spring brakes: red supply line charges the reservoir and holds off the spring brakes; the blue service line signals the relay valve to apply the service chambers.' },
  'powertrain-flow': { svg: PT, caption: 'Power flow in a tandem-drive tractor: engine, clutch or torque converter, transmission (with PTO opening), driveshaft, forward axle with inter-axle differential, and rear axle.' },
  'ohm-law': { svg: OHM, caption: "Ohm's law triangle, the twelve forms of Ohm's and Watt's laws, and the same 2.4 Ω heater on a 12 V and a 24 V system: twice the voltage gives twice the current and four times the power." },
  'ohm-graph': { svg: OHMDX, caption: 'E–I graphs: a resistor gives a straight line through zero whose slope is 1 ÷ R, while a lamp filament bends over as it heats. With the right voltage applied, normal, low, zero or high current each point to a different kind of fault.' },
  'series-parallel': { svg: SP, caption: 'Worked examples with the readings a meter would show: in series the current is the same and the drops add to the source; in parallel each branch has full voltage and the currents add; series-parallel is reduced to one resistance and then worked back out.' },
  'vdrop-map': { svg: VDROP, caption: 'Where to put the meter for a voltage drop test on a headlamp circuit, and the readings from the Circuits page bench, healthy and with a corroded ground eyelet. The three readings always add up to the battery voltage.' },
  'wire-protection': { svg: WIRE, caption: 'Typical copper resistance per foot by wire size, blade fuse ratings by colour, and how SAE J553 Type I, II and III circuit breakers behave on an overload.' },
  'relay-motor': { svg: RELAYMOTOR, caption: 'A relay lets a small coil current switch a large load current; a diode across the coil clamps the switch-off spike; a starter solenoid uses pull-in and hold-in windings; a DC motor draws its highest current when stalled.' },
  'sensor-circuits': { svg: SENS, caption: 'ECM sensor circuits: an NTC coolant sensor on a 5 V pull-up gives a voltage that falls as the engine warms (curve from the Circuits page model), a 3-wire potentiometer gives 0.5–4.5 V, and magnetic and Hall-effect speed sensors give different waveforms.' },
  'circuit-faults': { svg: CIRC, caption: 'A simple circuit from battery through fuse, switch and connector to the load and back through ground, with the three faults marked: an open, a short to ground and high resistance.' },
  'can-backbone': { svg: CAN, caption: 'J1939 backbone: twisted CAN-H/CAN-L pair with 120 Ω terminators at both ends, modules on short stubs, and the diagnostic connector.' },
  'mech-fuel-flow': { svg: MECHFUEL, caption: 'Mechanical fuel system: the low-pressure side (blue) supplies clean fuel to the injection pump; the governor sets fuel; the high-pressure side (red) feeds each nozzle. Overflow and leak-off fuel return to the tank.' },
  'helix-metering': { svg: HELIX, caption: 'Port-and-helix metering in section. Delivery starts when the plunger top covers the port and ends when the helix uncovers it; turning the plunger with the rack changes that effective stroke. In the stop position the vertical slot sits under the port and nothing is delivered.' },
  've-pump': { svg: VE, caption: 'Bosch VE axial distributor pump: one plunger pressurizes and distributes fuel; interior pressure drives the timing piston; the governor moves the control collar to meter fuel. Original schematic, simplified.' },
  'four-stroke': { svg: FOUR_STROKE, caption: 'Four-stroke diesel cycle: intake (air only), compression (air heats far above fuel ignition temperature), power (fuel injected and self-ignites), exhaust. Two crank revolutions per cycle.' },
  'turbo-egr': { svg: TURBO, caption: 'Air and exhaust path on an EGR engine: filtered air is compressed, cooled and fed to the cylinders; exhaust spins the turbine, part is cooled and recirculated, the rest goes to aftertreatment.' },
  'engine-brake': { svg: ENGINE_BRAKE, caption: 'Compression-release brake: the exhaust valve is opened near top dead center, so the compressed air is released and does not push the piston back down. The engine absorbs the work of compression.' },
  'common-rail': { svg: COMMON_RAIL, caption: 'Common rail fuel system: the high-pressure pump keeps the rail at the pressure the ECM asks for; the ECM fires each injector electrically for the timing and quantity it calculates.' },
  'valve-lash': { svg: VALVE_LASH, caption: 'Setting valve lash on a crosshead (four-valve) engine: the feeler gauge goes between the rocker pad and the crosshead with the valve closed on the cam base circle.' },
  'torque-sequence': { svg: TORQUE_SEQ, caption: 'Example centre-out tightening sequence for a cylinder head. Head bolts are tightened in stages so the gasket clamps evenly; the first four positions are highlighted in amber.' },
  'bore-measure': { svg: BORE, caption: 'Measuring a cylinder or liner bore: three heights in two directions. Taper compares top with bottom; out-of-round compares the two directions at one height.' },
  'oil-analysis': { svg: OIL_ANALYSIS, caption: 'What oil analysis elements point to, with an example trend of five samples. Watch the trend for each unit; a sudden rise matters more than one high number.' },
  's-cam': { svg: SCAM, caption: 'Air drum brake: air pushes the chamber pushrod, the slack adjuster turns the camshaft, and the S-cam spreads the shoes against the drum. Applied stroke is how far a mark on the pushrod moves.' },
  'wheel-end': { svg: WHEEL_END, caption: 'Conventional wheel end in section: tapered roller bearings on the spindle, a wheel seal at the inner end, the adjusting nut and lock, and a hubcap. End play is measured at the hub along the axle.' },
  'hyd-brake': { svg: HYD_BRAKE, caption: 'Hydraulic brake system: the booster multiplies pedal force, the dual master cylinder pressurizes two separate circuits, and valves control pressure to the front and rear brakes.' },
  'steer-axle': { svg: STEER_AXLE, caption: 'Steering linkage on a solid front axle, seen from above: steering gear, pitman arm, drag link, steering arm, kingpins, tie-rod arms and the tie rod.' },
  'tire-wear': { svg: TIRE_WEAR, caption: 'Common tire wear patterns and their usual causes. Tread profile is shown across the tire.' },
  'alignment-angles': { svg: ALIGN, caption: 'The three main front-end angles: camber (wheel tilt seen from the front), caster (kingpin tilt seen from the side) and toe (wheels pointing in or out seen from above).' },
  'fifth-wheel': { svg: FIFTH_WHEEL, caption: 'Fifth wheel coupling: the upper coupler plate sits flat on the greased fifth wheel and the jaws lock around the kingpin shank. Check for no gap, release handle in, and do a tug test.' },
  'clutch-pack': { svg: CLUTCH, caption: 'Heavy-duty two-plate clutch from the flywheel back: discs, intermediate plate, pressure plate, cover, release bearing and the clutch brake that stops the input shaft for shifting into gear when stopped.' },
  'differential': { svg: DIFF, caption: 'Drive axle differential seen from above: the pinion drives the ring gear and case; spider gears between the side gears let the axle shafts turn at different speeds in a turn.' },
  'ujoint-phasing': { svg: UJOINT, caption: 'Driveshaft geometry: yokes on both ends in line (in phase) and equal, opposite working angles, so the speed variation of one U-joint cancels the other.' },
  'meter-hookup': { svg: METER_FIG, caption: 'How to connect a multimeter: voltage across a part in parallel, current in series with the circuit, and voltage drop across a wire or ground path while the circuit carries current.' },
  'starting-circuit': { svg: STARTING, caption: 'Starting circuit with its control side (key, relay, neutral switch) and high-current side (batteries, cables, solenoid, motor). Voltage drop on each side is measured while cranking.' },
  'relay': { svg: RELAY, caption: 'Standard automotive relay terminals: coil 85 and 86 on the control side; common 30 switched to normally open 87 (or normally closed 87a) on the load side.' },
  'parasitic-draw': { svg: PARASITIC, caption: 'Measuring parasitic draw: the ammeter goes in series between the negative battery post and its cable, with the truck shut down and modules asleep.' },
  'seven-way': { svg: SEVEN_WAY, caption: 'SAE J560 seven-way trailer connector circuits and standard wire colours. The centre pin is the auxiliary circuit, often the constant power for trailer ABS.' },
  'hvac-airflow': { svg: HVAC_AIR, caption: 'HVAC air box: fresh or recirculated air is blown through the evaporator, the blend door mixes in heated air, and mode doors send it to defrost, panel or floor outlets.' },
  'stored-energy': { svg: STORED_ENERGY, caption: 'The seven kinds of stored energy on a truck, where each one hides, and how to control it before work starts.' },
  'hv-system': { svg: HV_SYSTEM, caption: 'High-voltage system on a battery-electric truck: pack and contactors, service disconnect, inverter, motor and HV loads, with the interlock loop and the shutdown steps. Follow the maker\'s procedure and qualification rules.' },
  'frame-weld': { svg: FRAME_WELD, caption: 'Frame rail rules: holes and reinforcements only in the web, nothing in the flanges, and electronics protected before welding. The truck and body builder guides set the exact limits.' },
  'career-path': { svg: CAREER, caption: 'A typical technician career path with ASE certification steps and the federal annual and brake inspector qualifications.' },
  'kingpin-check': { svg: KINGPIN, caption: 'Checking kingpin wear: vertical (end) play at the top, and side play at the upper and lower bushings, with the wheel off the ground and dial indicators on the knuckle.' },
  'caliper-rotor': { svg: CALIPER, caption: 'Floating caliper and vented rotor in section, with the measurements made at a brake service: thickness, thickness variation and lateral runout.' },
  'amt-layout': { svg: AMT, caption: 'Automated manual transmission: a TCU controls the clutch, shift and range actuators and the inertia brake, using shaft speed sensors and torque requests to the engine over J1939.' },
  'pto-types': { svg: PTO, caption: 'Where power take-offs are driven: engine front or flywheel, the transmission side opening (countershaft driven) and split-shaft units in the driveline.' },
  'perf-flow': { svg: PERF_FLOW, caption: 'A diagnostic order for a low power complaint, from verifying the complaint to proving the repair, with the live data to compare under load.' },
  'emissions-timeline': { svg: EMISSIONS_TIMELINE, caption: 'Simplified history of US heavy-duty highway NOx and PM limits and the engine technology that met them. Mechanical pumps gave way to electronic control, then EGR, DPF and SCR.' },
  'ac-clutch-circuit': { svg: AC_CLUTCH, caption: 'A/C compressor clutch control: the request passes the pressure and freeze switches to a relay that powers the clutch coil, with a diode to absorb the coil spike. Switch values are typical.' },
  'pm-walkaround': { svg: PM_WALK, caption: 'A fixed PM inspection order around a tractor: cab, engine bay, left side front to rear, rear, right side, then underneath.' },
  'cab-inspection': { svg: CAB_CHECK, caption: 'In-cab inspection from the driver seat: glass and wipers, air and engine gauges, warning lamps, brake valves and the safety equipment.' },
  'belt-inspection': { svg: BELT, caption: 'Example accessory belt routing with an automatic tensioner, and the belt wear signs that call for replacement.' },
  'coolant-chart': { svg: COOLANT_CHART, caption: 'Approximate freeze points of ethylene glycol coolant by concentration. Most engine makers want 40 to 60 percent glycol.' },
};
