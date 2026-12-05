// Component library for the Circuits page: what each electrical part does, how it works, where it is on a truck,
// how to test it with a meter and how it fails. Original writing; typical values only, the maker's spec wins.
// Symbols are small schematic drawings in a 120 × 60 box using the page's CSS classes (theme tokens).

export interface PartInfo {
  id: string;
  name: string;
  what: string;
  how: string[];
  truck: string[];
  test: string[];
  fails: string[];
  specs?: [string, string][];
  /** Bench circuit that shows it working. */
  bench?: string;
}

export const PARTS: PartInfo[] = [
  {
    id: 'battery', name: 'Battery', bench: 'bank',
    what: 'Stores energy chemically and delivers it as direct current: the source for every circuit when the engine is off, and the buffer that steadies voltage when it runs.',
    how: [
      'A 12 V lead-acid battery is six cells in series, each about 2.1 V when fully charged, so a rested full battery reads about 12.6–12.7 V. During discharge, lead and lead dioxide plates react with the sulfuric acid electrolyte to form lead sulfate and water; charging reverses it.',
      'Batteries in parallel keep 12 V and add their capacity and cold cranking amps, which is how most heavy trucks build a three- or four-battery bank. Batteries in series add voltage: two 12 V batteries make 24 V. Every battery has a small internal resistance, so its terminal voltage sags under a heavy load such as cranking.',
    ],
    truck: ['Parallel 12 V bank of 2–4 Group 31 batteries in a box on the frame or under the cab step', 'Series-parallel switches or 24 V starters on some vocational trucks, buses and off-road machines', 'AGM batteries in sleeper trucks and for inverter loads'],
    test: [
      'Open-circuit voltage after the surface charge is gone: 12.6 V ≈ full, 12.4 V ≈ 75 %, 12.2 V ≈ 50 %, 12.0 V or below ≈ 25 % or less.',
      'Test each battery on its own with the links off: one bad battery in a parallel bank drags the others down.',
      'Load or conductance test per the maker\'s procedure; a load test applies half the CCA rating for 15 seconds and the voltage should stay above about 9.6 V at 70 °F.',
      'Voltage-drop the cables and links while cranking, not just the battery.',
    ],
    fails: ['Sulfation from sitting discharged', 'Shorted cell (reads about 10.5 V and will not charge)', 'Loose or corroded posts and links', 'Vibration damage when hold-downs are loose', 'Freezing when discharged'],
    specs: [['Full charge (rested)', '12.6–12.7 V'], ['CCA rating', 'Amps for 30 s at 0 °F (−18 °C) while staying above 7.2 V'], ['Reserve capacity', 'Minutes at 25 A to 10.5 V']],
  },
  {
    id: 'wire', name: 'Wire, terminals and connectors', bench: 'vdrop',
    what: 'Carries current from the source to the load and back with as little voltage loss as possible. Every wire, crimp and connector pin is a small resistance in series with the load.',
    how: [
      'Resistance of a wire rises with its length and falls with its cross-section: a smaller AWG number is a thicker wire. 14 AWG copper is about 2.5 mΩ per foot; 4/0 battery cable is about 0.05 mΩ per foot. Truck primary wire is stranded copper with cross-linked insulation (SAE J1128 types such as GXL and TXL) because it flexes and resists heat and oil.',
      'A connector joins two harness pieces with a male pin and a female socket. Low contact resistance depends on terminal tension and clean metal. Weather-pack and Deutsch-style connectors use seals on each wire and at the mating face to keep water out; a missing cavity plug or seal lets water wick in and corrode the terminals.',
    ],
    truck: ['Chassis harnesses along the frame rails, held in clips', 'Bulkhead connectors through the firewall', 'Deutsch DT connectors on engine and aftertreatment sensors', 'Heavy cables from batteries to starter and frame'],
    test: [
      'Voltage-drop the wire or connector while it carries current: a connection should lose no more than about 0.1 V.',
      'With power off, an ohmmeter shows opens (OL) but can miss a wire down to one strand, which reads almost nothing but drops volts under load.',
      'Check terminal tension with the correct mating pin or a terminal test probe, never by forcing a meter lead into the socket.',
      'Wiggle-test the harness while watching the meter (min/max) for intermittent faults.',
    ],
    fails: ['Corrosion inside a connector (green/white powder)', 'Spread or loose female terminals', 'Wire chafed through on a frame edge or bracket (short to ground)', 'Broken strands at a bend or at the back of a terminal', 'Pin pushed back out of its cavity'],
    specs: [['Max drop per connection', '≈ 0.1 V under load (guideline)'], ['14 AWG copper', '≈ 2.5 mΩ per foot'], ['10 AWG copper', '≈ 1.0 mΩ per foot']],
  },
  {
    id: 'ground', name: 'Grounds and ground straps', bench: 'vdrop',
    what: 'The return half of every circuit. On a truck most loads return through the frame, the engine block and ground straps to battery negative, so the ground path carries the same current as the feed.',
    how: [
      'A ground is not "zero volts" automatically: it is a conductor with resistance. A ground point that carries 20 A through 0.05 Ω of corrosion sits 1 V above battery negative, and every load sharing that ground loses that volt.',
      'Trucks use heavy straps from the battery negative to the frame and engine block, from the engine to the frame (engines sit on rubber mounts) and from the cab to the frame. Electronic modules are often grounded with their own wires back to the battery negative or a ground stud so that heavy loads do not disturb their reference.',
    ],
    truck: ['Battery negative cables to frame and starter/engine block', 'Engine-to-frame strap', 'Cab-to-frame strap (cab sits on mounts and air springs)', 'Ground studs and splice packs for module grounds'],
    test: [
      'Black lead on the battery negative post itself, red lead on the load\'s ground terminal, circuit operating: the reading is the drop in the whole ground path. Under about 0.1 V for small circuits; for starter grounds follow the maker (often 0.2–0.5 V max while cranking).',
      'Move the red lead toward the battery one connection at a time until the drop disappears: the last connection you passed is the bad one.',
    ],
    fails: ['Corroded ring terminal or paint under the eyelet', 'Loose ground stud', 'Missing engine-to-frame strap (current tries to return through throttle cables, harness shields or bearings)', 'Broken strands in a flexing cab strap'],
  },
  {
    id: 'resistor', name: 'Resistors', bench: 'ohm',
    what: 'A part made to have a set resistance. It limits current, drops voltage or sets a reference, and turns the power it takes into heat.',
    how: [
      'A resistor obeys Ohm\'s law: the current through it is the voltage across it divided by its resistance. It dissipates P = I² × R as heat, so it has a power rating as well as a resistance; a resistor run beyond its rating overheats and can burn open.',
      'Small resistors are marked with coloured bands or a printed code. Fixed resistors are found inside modules (pull-up resistors on sensor inputs), as CAN bus terminators (120 Ω), in blower motor speed packs and as current limiters for LEDs.',
    ],
    truck: ['J1939 terminating resistors (two × 120 Ω = 60 Ω across CAN-H/CAN-L)', 'HVAC blower motor resistor pack', 'Pull-up and pull-down resistors in the ECM for sensor inputs', 'Load resistors for LED turn signals'],
    test: ['Power off and isolate one end, then measure ohms. Compare with the marked or specified value and its tolerance.', 'In circuit, measure the voltage drop and current, then R = E ÷ I.'],
    fails: ['Burned open from overheating (a blower stuck on high only)', 'Value drifted high from heat', 'Cracked from vibration'],
  },
  {
    id: 'variable', name: 'Variable resistors · rheostat and potentiometer', bench: 'seriesparallel',
    what: 'A resistance that changes with a slider or shaft. Wired with two terminals it is a rheostat that controls current; wired with three it is a potentiometer that divides a voltage.',
    how: [
      'A rheostat (two terminals) in series with a load changes the circuit resistance: the old dash light dimmer is one. The resistance it adds drops voltage and wastes power as heat.',
      'A potentiometer has a resistive track with a reference voltage across its ends and a wiper that slides along it. The wiper voltage is a fraction of the reference that follows the wiper position. Accelerator pedal, throttle and lever position sensors are potentiometers on a 5 V reference; the ECM reads 0.5–4.5 V and treats 0 V or 5 V as a fault.',
    ],
    truck: ['Dash light dimmer (older trucks)', 'Accelerator pedal position sensor (often two potentiometers for a cross-check)', 'Fuel level sender (float arm on a resistor card)', 'Mirror and seat position sensors'],
    test: ['Rheostat: power off, ohms across it while moving it smoothly.', 'Potentiometer: key on, measure wiper to return while sweeping slowly; the voltage should rise smoothly with no dropouts. A graphing meter or scope catches worn spots.', 'Check the 5 V reference and return at the sensor first.'],
    fails: ['Worn spot on the track (dropout at one position)', 'Wiper lifted off the track (signal goes to 0 V or 5 V)', 'Water in the sensor', 'Reference shorted to ground in the harness (takes out every sensor on that reference)'],
  },
  {
    id: 'switch', name: 'Switches', bench: 'parallel',
    what: 'Opens and closes a circuit by hand or by a physical condition. A closed switch should drop almost no voltage; an open switch has the whole source voltage across it.',
    how: [
      'Switches are named by poles (how many circuits) and throws (how many positions): single-pole single-throw (SPST) is plain on/off; single-pole double-throw (SPDT) sends one input to either of two outputs. A momentary switch returns to its normal state when released; normally open (NO) and normally closed (NC) describe the state at rest.',
      'Condition switches are operated by pressure, temperature or position: oil pressure switches, air pressure switches for the low-air warning, door jamb switches, neutral safety and clutch switches. Most dash switches now only send a low-current signal to a body controller instead of carrying the load current.',
    ],
    truck: ['Headlamp, marker and work lamp switches', 'Stop lamp switch (air pressure operated on air brakes)', 'Clutch and neutral safety switches in the starter circuit', 'Low air pressure warning switch'],
    test: ['Voltage drop across the closed switch with the circuit working: under about 0.2 V.', 'Power off: OL open, near 0 Ω closed.', 'Check it changes state at the right pressure or position.'],
    fails: ['Burned, pitted contacts (high resistance, load weak or switch hot)', 'Contacts welded closed', 'Broken actuator or misadjusted switch (clutch switch, brake switch)'],
  },
  {
    id: 'relay', name: 'Relays', bench: 'relay',
    what: 'An electrically operated switch: a small current through a coil closes contacts that carry a large current, so a dash switch or a module output can control a heavy load.',
    how: [
      'Current through the coil (terminals 85 and 86) makes a magnetic field that pulls an armature and moves the contact. On an ISO mini relay terminal 30 is the common, 87 the normally open contact and 87a the normally closed contact. A 12 V relay coil is typically 60–100 Ω, so it draws about 0.15 A.',
      'When the coil switches off its collapsing field induces a voltage spike that can be well over 100 V. Relays used with electronic modules have a diode or resistor across the coil to absorb it; a diode-suppressed relay must be installed with the right polarity or the diode shorts the control circuit.',
    ],
    truck: ['Starter relay or magnetic switch', 'Headlamp, fog lamp and horn relays', 'Fuel pump, cooling fan and A/C clutch relays', 'Power distribution box relays controlled by the body controller'],
    test: ['Swap with a known-good identical relay (quick, but confirm the circuit).', 'Coil: ohms 85–86; contacts: energize the coil from a fused jumper and measure 30–87 drop under load.', 'In the vehicle: voltage on 86, ground on 85, then voltage drop across 30–87 with the load running.'],
    fails: ['Open coil', 'Burned contacts (load slow or dim, relay hot)', 'Contacts welded (load stays on)', 'Failed suppression diode (shorted: blows the control fuse)'],
    specs: [['ISO terminals', '85/86 coil · 30 common · 87 NO · 87a NC'], ['12 V coil', '≈ 60–100 Ω'], ['24 V coil', '≈ 4× the 12 V value']],
  },
  {
    id: 'fuse', name: 'Fuses and fusible links', bench: 'parallel',
    what: 'A deliberate weak link that melts open when current goes too high, protecting the wire (and the truck) from overheating and fire.',
    how: [
      'A fuse element heats with I² × R. At its rating it carries current indefinitely; well above it, it melts quickly. A fuse is sized for the wire it protects, not for the load: replace a blown fuse only with the same rating, after finding why it blew.',
      'Blade fuses (mini, standard ATO/ATC, maxi) are colour coded: 5 A tan, 7.5 A brown, 10 A red, 15 A blue, 20 A yellow, 25 A clear, 30 A green. High-current circuits use bolt-in MEGA or ANL fuses, and some feeds use fusible links: a short length of wire, typically four gauge sizes smaller than the wire it protects, with insulation that does not burn.',
    ],
    truck: ['Power distribution centre under the dash or in the engine compartment', 'In-line fuses for aftermarket loads', 'MEGA fuses or fusible links on the alternator output and main feeds'],
    test: ['Check it in the circuit: battery voltage on both test points of the fuse with the circuit on. Voltage on one side only = blown.', 'Voltage drop across a fuse under load shows a hot or loose fuse terminal.', 'Visual checks miss hairline breaks.'],
    fails: ['Blown by a short to ground (blows again at once)', 'Blown by an overload (seized motor)', 'Loose or corroded fuse terminal that overheats and melts the fuse holder'],
  },
  {
    id: 'breaker', name: 'Circuit breakers', bench: 'parallel',
    what: 'Overcurrent protection that resets instead of being replaced. Truck breakers use a bimetal strip that bends open when heated by excess current.',
    how: [
      'SAE J553 defines three types. Type I (automatic reset) reopens when it cools and keeps cycling on and off while the fault remains. Type II (modified reset) stays open, held hot by a small current, until power to the circuit is removed. Type III (manual reset) has a button or lever you push.',
      'A breaker that cycles on a circuit with no fault is often worn or undersized; one that trips repeatedly is telling you the circuit draws too much current: find the reason before replacing it.',
    ],
    truck: ['Power window and wiper motors', 'Trailer lighting circuits (seven-way)', 'Manual-reset breakers on main feeds and inverter circuits'],
    test: ['Clamp the circuit current and compare it with the breaker rating.', 'Voltage drop across the closed breaker under load.', 'Note whether it cycles (Type I) or stays open (Type II) when overloaded.'],
    fails: ['Weak bimetal trips below rating', 'Contacts burned', 'A Type I breaker cycling on a short hides the fault and heats the harness'],
  },
  {
    id: 'diode', name: 'Diodes', bench: 'diode',
    what: 'A one-way valve for current. A silicon diode conducts from anode to cathode once about 0.6–0.7 V is across it and blocks current the other way.',
    how: [
      'A diode is a junction of P-type and N-type semiconductor. Forward biased (anode more positive) it conducts with a fairly constant voltage drop; reverse biased it blocks until its breakdown voltage. A Zener diode is made to conduct in reverse at a set voltage, which is used to regulate or clamp voltage.',
      'Uses on a truck: the six diodes in the alternator rectifier turn AC into DC; clamping diodes across relay coils and solenoids absorb switch-off spikes; isolation diodes let two circuits feed one load without back-feeding each other; blocking diodes protect modules from reversed polarity.',
    ],
    truck: ['Alternator rectifier bridge (and diode trio on some)', 'Suppression diodes across relay coils, A/C clutches and solenoids', 'Isolation diodes in trailer, lighting and multiplexed circuits'],
    test: ['Diode test mode, power off, one end isolated: about 0.4–0.7 V forward (red on anode), OL in reverse.', 'Shorted: near 0 V both ways. Open: OL both ways.', 'Alternator diodes in the truck: AC ripple across the batteries with the engine running should be under about 0.5 V AC.'],
    fails: ['Open (circuit dead in that direction, alternator output low)', 'Shorted (no protection, blown fuse, battery drain through the alternator)'],
    specs: [['Silicon forward drop', '≈ 0.6–0.7 V'], ['Schottky', '≈ 0.2–0.4 V']],
  },
  {
    id: 'led', name: 'LEDs', bench: 'diode',
    what: 'A light-emitting diode: a diode that gives off light when it conducts forward. Far more efficient than a filament and very long-lived, but it must have its current limited.',
    how: [
      'An LED drops about 1.8–3.3 V depending on colour, and its current rises very steeply above that. With no resistor or driver the current climbs until the LED burns out, so every LED has a series resistor or a constant-current driver. Indicator LEDs run on about 10–20 mA; R = (supply − LED drop) ÷ current.',
      'LED lamp assemblies contain many LEDs and their own driver circuit. Because they draw so little current, a module or flasher that checks for a burned-out bulb may think the lamp is missing (fast flash), which is why load resistors or LED-compatible flashers are fitted.',
    ],
    truck: ['Marker, clearance, stop and turn lamps', 'Dash indicators and switch backlighting', 'LED headlamps'],
    test: ['Diode test may light a single LED faintly and read its forward voltage; reversed it reads OL.', 'For lamp assemblies, check supply and ground at the connector under load; the assembly itself is replaced as a unit.'],
    fails: ['Water inside the lamp corroding the board', 'Driver failure', 'Reversed polarity on a two-wire lamp (it simply does not light)'],
  },
  {
    id: 'solenoid', name: 'Solenoids', bench: 'relay',
    what: 'A coil wound around a movable iron plunger. Current makes the plunger pull in, turning electrical energy into a straight-line push or pull.',
    how: [
      'The pull depends on ampere-turns: more turns or more current gives more force. Many solenoids pull hard to start the motion and then need less to hold it. A starter solenoid has a heavy pull-in winding and a lighter hold-in winding: once the main contacts close, both ends of the pull-in winding are at battery voltage, so it stops drawing current and only the hold-in winding keeps the plunger in.',
      'Like a relay coil, a solenoid stores energy in its magnetic field and makes a voltage spike when switched off, so electronic drivers use suppression.',
    ],
    truck: ['Starter solenoid (engages the drive and closes the motor contacts)', 'Air solenoid valves for engine brakes, differential locks, range and splitter shift', 'Fuel shutoff solenoids on older engines', 'Injector solenoids (fired by the ECM at high current)'],
    test: ['Coil resistance with power off against the spec.', 'Voltage at the solenoid while commanded on, and voltage drop on its ground.', 'Clamp the current: a shorted winding draws high, an open one draws nothing.'],
    fails: ['Open or shorted winding', 'Sticking plunger (dirt, corrosion, air valve contamination)', 'Burned main contacts on a starter solenoid (click, no crank)'],
  },
  {
    id: 'motor', name: 'DC motors', bench: 'relay',
    what: 'Turns current into rotation. A conductor carrying current in a magnetic field feels a force; armature windings on a rotor and a commutator keep that force turning the shaft.',
    how: [
      'A spinning motor also acts as a generator, making a back voltage (counter EMF) that opposes the supply. That is what limits running current: a stalled motor has no back EMF and draws its full locked-rotor current, limited only by its winding and wiring resistance. That is why a seized fan blows its fuse and a starter on a seized engine draws enormous current.',
      'Small truck motors (wipers, fans, blower, windows, mirrors) are usually permanent-magnet motors; reversing polarity reverses them. Starters are series-wound or permanent-magnet gear-reduction motors that make very high torque at low speed. Brushes ride on the commutator and wear out.',
    ],
    truck: ['Starter motor', 'HVAC blower and radiator cooling fan', 'Wiper and washer pump motors', 'Window, mirror and seat motors', 'Fuel lift pumps on some engines'],
    test: ['Clamp the running current and compare with spec: high = binding or shorted armature; low = high resistance in the circuit or worn brushes.', 'Voltage at the motor terminals while running (supply side and ground side drops).', 'Starter: crank current and cranking voltage together.'],
    fails: ['Worn brushes or commutator (dead spots: tap and it runs)', 'Bearings or mechanism binding (high current, slow)', 'Shorted or open armature windings', 'Seized (blows fuse or trips breaker)'],
  },
  {
    id: 'sensor', name: 'Sensors', bench: 'sensor',
    what: 'Turn a physical condition (temperature, pressure, position, speed) into an electrical signal the ECM can read. Most engine sensors are 2-wire or 3-wire circuits around a 5 V reference.',
    how: [
      'Thermistors (2-wire) change resistance with temperature; coolant, oil, fuel and air temperature sensors are NTC types whose resistance falls as they warm. The ECM feeds 5 V through an internal pull-up resistor, so the signal voltage falls as temperature rises. Pressure sensors (3-wire) have 5 V reference, signal and return and give about 0.5–4.5 V. Potentiometers (3-wire) report position.',
      'Speed and position sensors come in two kinds. Variable reluctance (magnetic) sensors have two wires and generate their own AC signal whose voltage and frequency rise with speed, as on ABS wheel speed sensors. Hall-effect sensors have three wires, need power, and switch a square-wave signal that works down to zero speed, as on many cam and crank sensors.',
    ],
    truck: ['Coolant, oil, intake air and fuel temperature', 'Oil pressure, boost, fuel rail and DPF differential pressure', 'Accelerator pedal position', 'Crank and cam position, vehicle speed and ABS wheel speed'],
    test: ['Check the 5 V reference and the return at the sensor connector first (key on, sensor unplugged: reference to return ≈ 5 V).', 'Signal voltage against a chart for the measured condition.', 'Unplug the sensor: an open makes the signal go to 5 V (FMI 3); jumping signal to return makes it 0 V (FMI 4). If the code flips, the harness and ECM are good.', 'Magnetic sensors: resistance (often around 1–2.5 kΩ for ABS) and AC volts while spinning.'],
    fails: ['Open or shorted signal wire (FMI 3 / FMI 4)', 'Shared 5 V reference shorted (several codes at once)', 'Corroded return terminal (reading skewed)', 'Sensor out of range (in range, but wrong: compare with a known value)', 'Air gap or debris on speed sensors'],
  },
  {
    id: 'capacitor', name: 'Capacitors', bench: 'rc',
    what: 'Stores electric charge between two plates separated by an insulator. It passes changing voltages and blocks steady DC once charged.',
    how: [
      'Capacitance is measured in farads; truck parts use microfarads (µF). Through a resistor a capacitor charges along a curve: 63 % of the supply in one time constant (τ = R × C) and essentially full after five. It discharges the same way.',
      'Capacitors smooth ripple, filter electrical noise and spikes out of sensor and power inputs, and keep electronics alive through very short dropouts. Inside modules and alternators they protect against load-dump spikes. Large capacitor banks are used as ultracapacitor engine-start modules.',
    ],
    truck: ['Filter capacitors inside every ECM and module', 'Radio-noise suppression capacitors on alternators and motors', 'Ultracapacitor engine-start modules on some fleets'],
    test: ['Discharge it first. Many meters have a capacitance mode; an ohmmeter on a large capacitor shows the reading climb as it charges, then OL.', 'Most truck capacitors are inside assemblies and are not tested separately.'],
    fails: ['Dried electrolyte (loses capacitance, more ripple and noise)', 'Shorted (blows the fuse or kills the circuit)', 'Bulged or leaking electrolytic case'],
    specs: [['Time constant', 'τ = R × C (Ω × F = seconds)'], ['After 1 τ', '63 % charged / 37 % left when discharging'], ['After 5 τ', '≈ 99 %']],
  },
];

// ---------------- symbols (120 × 60 box) ----------------
const W = (d: string) => `<path class="ckW" d="${d}"/>`;
const T = (x: number, y: number, t: string) => `<text class="ckSym" x="${x}" y="${y}" text-anchor="middle">${t}</text>`;
const SYMBOLS: Record<string, string> = {
  battery: W('M8 30 H44 M76 30 H112') + '<path class="ckSymL" d="M44 14 v32 M52 22 v16 M60 14 v32 M68 22 v16"/>' + T(40, 14, '+') + T(76, 14, '−'),
  wire: W('M8 30 H50 M70 30 H112') + '<rect class="ckSymB" x="50" y="22" width="10" height="16"/><rect class="ckSymB" x="60" y="22" width="10" height="16"/>' + T(60, 54, 'C1'),
  ground: W('M60 8 V30') + '<path class="ckSymL" d="M42 30 h36 M48 37 h24 M54 44 h12"/>',
  resistor: W('M8 30 H34 M86 30 H112') + '<path class="ckSymL" d="M34 30 L38 20 L46 40 L54 20 L62 40 L70 20 L78 40 L86 30"/>',
  variable: W('M8 30 H34 M86 30 H112') + '<path class="ckSymL" d="M34 30 L38 20 L46 40 L54 20 L62 40 L70 20 L78 40 L86 30"/>' + W('M60 6 V16') + '<path class="ckSymL" d="M55 12 L60 18 L65 12"/>',
  switch: W('M8 30 H40 M80 30 H112') + '<circle class="ckSymD" cx="40" cy="30" r="3"/><circle class="ckSymD" cx="80" cy="30" r="3"/><path class="ckSymL" d="M40 30 L76 14"/>',
  relay: '<rect class="ckSymB" x="14" y="16" width="26" height="28"/>' + W('M27 4 V16 M27 44 V56') + '<path class="ckSymL" d="M14 44 L40 16"/>' + '<path class="ckSymL dash" d="M40 30 H66"/>' + W('M66 30 H112') + '<circle class="ckSymD" cx="66" cy="30" r="3"/><path class="ckSymL" d="M66 30 L98 16"/>' + T(27, 60, '85'),
  fuse: W('M8 30 H36 M84 30 H112') + '<rect class="ckSymB" x="36" y="22" width="48" height="16"/><path class="ckSymL" d="M36 30 C48 18 72 42 84 30"/>',
  breaker: W('M8 30 H36 M84 30 H112') + '<circle class="ckSymD" cx="36" cy="30" r="3"/><circle class="ckSymD" cx="84" cy="30" r="3"/><path class="ckSymL" d="M36 30 C48 10 72 10 84 30"/>',
  diode: W('M8 30 H48 M72 30 H112') + '<path class="ckSymL fill" d="M48 18 L72 30 L48 42 Z"/><path class="ckSymL" d="M72 18 V42"/>',
  led: W('M8 30 H48 M72 30 H112') + '<path class="ckSymL fill" d="M48 18 L72 30 L48 42 Z"/><path class="ckSymL" d="M72 18 V42 M62 14 l8 -9 M70 18 l8 -9"/>',
  solenoid: W('M8 30 H28 M92 30 H112') + '<path class="ckSymL" d="M28 30 c4 -14 12 -14 12 0 c0 -14 12 -14 12 0 c0 -14 12 -14 12 0 c0 -14 12 -14 12 0 c0 -14 12 -14 16 0"/><rect class="ckSymB" x="34" y="36" width="52" height="8"/>',
  motor: W('M8 30 H42 M78 30 H112') + '<circle class="ckSymL" cx="60" cy="30" r="18"/>' + T(60, 35, 'M'),
  sensor: W('M8 30 H34 M86 30 H112') + '<rect class="ckSymB" x="34" y="20" width="52" height="20"/><path class="ckSymL" d="M28 48 L92 12 M92 12 h-10"/>' + T(60, 56, 'NTC'),
  capacitor: W('M8 30 H55 M65 30 H112') + '<path class="ckSymL" d="M55 14 V46 M65 14 V46"/>',
};
export function partSymbol(id: string): string {
  return SYMBOLS[id] || '';
}
