// Text for the engine teardown bench (src/ui/engine-teardown.ts): every removable component of the inline six,
// in a realistic removal order, and the sub-parts each one comes apart into on the inspection bench.

export interface SubPart {
  id: string;
  name: string;
  does: string;
  made: string;
}
export interface TeardownPart {
  id: string;
  name: string;
  /** Parts that have to come off before this one can (they cover it or bolt through it). */
  needs: string[];
  does: string;
  made: string;
  inspect: string;
  /** How it comes off, in shop terms. */
  removal: string;
  subs: SubPart[];
}

export const TEARDOWN: TeardownPart[] = [
  {
    id: 'belt', name: 'Accessory drive belt, tensioner and idler', needs: [],
    does: 'One poly-V (serpentine) belt from the crankshaft pulley drives the water pump, alternator and A/C compressor. A spring-loaded automatic tensioner keeps it tight; an idler pulley guides it around the accessories.',
    made: 'Belt: EPDM rubber with aramid or polyester cords. Tensioner: cast aluminum arm, torsion spring, sealed-bearing pulley. Idler: steel or nylon pulley on a sealed bearing.',
    inspect: 'Belt ribs for cracks, chunks missing, glazing and rib wear (a groove gauge); tensioner arm within its wear marks and not bouncing; pulley bearings quiet and without play; pulleys lined up.',
    removal: 'Note the belt routing (decal or photo), put a breaker bar on the tensioner to swing it off, slip the belt off the smoothest pulley, release the tensioner slowly. Unbolt the tensioner and idler.',
    subs: [
      { id: 'bBelt', name: 'Poly-V belt', does: 'Carries power from the crank pulley to the accessories by friction on its V-ribs.', made: 'EPDM rubber, tension cords, fabric back.' },
      { id: 'bTensioner', name: 'Automatic tensioner', does: 'A torsion spring presses its pulley against the belt so tension stays right as the belt stretches.', made: 'Cast aluminum arm, steel spring, sealed bearing.' },
      { id: 'bIdler', name: 'Idler pulley', does: 'Guides the belt for more wrap on the pulleys beside it.', made: 'Steel or glass-filled nylon pulley, sealed ball bearing.' },
    ],
  },
  {
    id: 'alternator', name: 'Alternator', needs: ['belt'],
    does: 'Belt-driven generator that charges the batteries and runs the electrical system once the engine is running. Heavy trucks use 12 V alternators of 160 to 320 A.',
    made: 'Aluminum housing, copper stator windings, rotor with slip rings, silicon diode rectifier, electronic voltage regulator.',
    inspect: 'Charging voltage at the batteries (about 13.8 to 14.4 V), output current under load, voltage drop on the positive and ground cables, bearing noise, belt pulley condition.',
    removal: 'Disconnect the batteries first. Remove the B+ cable and field connector, then the pivot and adjusting bolts.',
    subs: [
      { id: 'aStator', name: 'Stator', does: 'Three-phase windings in a laminated steel ring. The spinning rotor field induces AC in them.', made: 'Stacked electrical steel, enamelled copper wire.' },
      { id: 'aPulley', name: 'Pulley and fan', does: 'Turns the rotor about 2.8 times crank speed; the fan pulls cooling air through the case.', made: 'Steel pulley and fan.' },
      { id: 'aCover', name: 'Rear cover', does: 'Shields the rectifier, regulator and brushes; the vents let cooling air in.', made: 'Molded plastic.' },
      { id: 'aRegulator', name: 'Regulator and brush holder', does: 'Two carbon brushes feed field current to the slip rings; the regulator switches that current to hold about 14 V.', made: 'Carbon brushes, springs, electronic regulator on a heat sink.' },
      { id: 'aRectifier', name: 'Rectifier bridge', does: 'Six diodes turn the three-phase AC into DC at the B+ stud. A shorted diode drains the battery; an open one shows as ripple and low output.', made: 'Silicon diodes pressed into an aluminum heat sink, copper B+ stud.' },
      { id: 'aFront', name: 'Drive-end frame', does: 'Carries the front bearing and the mounting ears; through bolts clamp it to the rear frame over the stator.', made: 'Cast aluminum, sealed ball bearing.' },
      { id: 'aRotor', name: 'Rotor', does: 'A field coil between two sets of claw poles makes a rotating north-south field. Slip rings carry the field current in.', made: 'Forged steel claw poles, copper field coil, copper slip rings, steel shaft, two ball bearings.' },
      { id: 'aRear', name: 'Slip-ring-end frame', does: 'Holds the rear bearing and the other half of the case.', made: 'Cast aluminum.' },
      { id: 'aBracket', name: 'Mounting bracket', does: 'Holds the alternator in line with the belt.', made: 'Cast iron or aluminum.' },
    ],
  },
  {
    id: 'acComp', name: 'A/C compressor', needs: ['belt'],
    does: 'Pumps refrigerant for the cab air conditioning. An electromagnetic clutch in the pulley engages it only when cooling is called for.',
    made: 'Aluminum body, steel pistons and swash plate (or scroll), steel clutch plate and pulley, copper clutch coil.',
    inspect: 'Clutch engages when commanded and the air gap is in spec; no refrigerant oil around the shaft seal; pulley bearing quiet.',
    removal: 'The refrigerant must be recovered with a certified machine before any line is opened. Then cap the lines, unplug the clutch and unbolt it.',
    subs: [
      { id: 'acBody', name: 'Cylinder block', does: 'Five bores around the shaft; the pistons pump refrigerant vapor in them.', made: 'Cast aluminum.' },
      { id: 'acPlate', name: 'Clutch armature plate', does: 'Splined to the shaft. When the coil is powered it is pulled against the spinning pulley and the compressor turns.', made: 'Steel plate with a rubber-damped hub.' },
      { id: 'acClutch', name: 'Pulley and bearing', does: 'Free-wheels on its own bearing all the time the engine runs; its face is the clutch friction surface.', made: 'Steel pulley, double-row ball bearing.' },
      { id: 'acCoil', name: 'Clutch field coil', does: 'An electromagnet that pulls the armature plate in. Check its resistance (about 3 to 4 ohms) and the air gap.', made: 'Copper winding in a steel shell.' },
      { id: 'acRear', name: 'Rear head', does: 'Suction and discharge chambers and the line ports with service valves.', made: 'Cast aluminum.' },
      { id: 'acValve', name: 'Valve plate', does: 'Thin steel reeds: suction reeds open as a piston draws in, discharge reeds open as it pushes out.', made: 'Steel plate, spring-steel reeds.' },
      { id: 'acFront', name: 'Front housing', does: 'Encloses the swash plate and holds the shaft seal, the usual refrigerant leak point.', made: 'Cast aluminum, lip or face seal.' },
      { id: 'acSwash', name: 'Shaft and swash plate', does: 'The tilted plate turns with the shaft and pushes the pistons back and forth.', made: 'Forged steel shaft and plate, thrust bearings.' },
      { id: 'acPistons', name: 'Pistons and shoes', does: 'Ride on the swash plate through sliding shoes and pump in their bores.', made: 'Aluminum pistons, bronze-coated shoes.' },
    ],
  },
  {
    id: 'valveCover', name: 'Valve cover', needs: [],
    does: 'Seals the top of the head over the valvetrain so oil stays in and dirt stays out. Often holds the crankcase breather and the oil fill.',
    made: 'Cast aluminum, magnesium or glass-filled nylon composite; molded rubber gasket.',
    inspect: 'Gasket hard or cracked, cover warped or cracked, breather plugged.',
    removal: 'Remove the isolator bolts and lift straight up.',
    subs: [
      { id: 'vcBody', name: 'Cover', does: 'The shell itself.', made: 'Aluminum or composite.' },
      { id: 'vcGasket', name: 'Gasket', does: 'Seals the cover to the head.', made: 'Molded silicone or nitrile rubber.' },
      { id: 'vcCap', name: 'Oil fill cap', does: 'Where oil is added.', made: 'Nylon with a rubber seal.' },
    ],
  },
  {
    id: 'harness', name: 'Engine wiring harness', needs: ['valveCover'],
    does: 'Ties the ECM to every engine sensor and actuator: boost, oil pressure, rail pressure, coolant temperature, crank and cam position, the intake throttle, the EGR valve, the VGT actuator and all six injectors. These are the same circuits the multimeter levels test, on the same connectors, so a fault in a simulator job is at a real place on this harness. Click a connector to see its circuit and pins.',
    made: 'Copper wire (mostly 18 to 14 gauge, cross-linked insulation) in split convoluted nylon loom, taped at every breakout; sealed Deutsch-style connectors with wedge locks; steel P-clips with rubber cushions; a heat-reflective sleeve near the turbo. The injector harness under the valve cover is high-temperature wire that enters through a sealed pass-through connector.',
    inspect: 'Chafing where the loom crosses brackets, clips and hot parts; melted or brittle loom near the exhaust; connector seals missing or torn; pins spread, pushed out or green with corrosion; wire stretched tight with no slack at a connector.',
    removal: 'Batteries off. Unplug every sensor and actuator connector and both ECM connectors (J1 here; J2 is the vehicle harness), unplug the injectors under the valve cover and the pass-through, open the P-clips, then lift the harness off as one piece. Photograph or tag the routing first: a harness put back on a different path chafes through.',
    subs: [
      { id: 'hMain', name: 'Main bundles and ECM connectors', does: 'The trunk from ECM J1 along the intake side and over the rear gear housing, the vehicle harness from J2, and the clips that hold them.', made: 'Convoluted loom, tape, steel P-clips, sealed connectors.' },
      { id: 'hBranch', name: 'Sensor branches and inline connectors', does: 'Each circuit leaves the bundle at a taped breakout, passes an inline connector (X1, X2) and ends at its sensor or actuator plug (C1). Inline connectors let a section be replaced, and are the best places to test.', made: '2- and 3-way sealed connectors, wedge locks, rear seals.' },
      { id: 'hInj', name: 'Injector harness and pass-through', does: 'Runs under the valve cover from the sealed pass-through to each injector solenoid. It lives in hot oil mist, so it uses high-temperature wire.', made: 'High-temperature insulated wire, sealed pass-through connector.' },
    ],
  },
  {
    id: 'ecm', name: 'Engine control module (ECM)', needs: ['harness'],
    does: 'The engine computer: reads every sensor and decides fuel quantity, injection timing, rail pressure, boost (VGT), EGR flow and the throttle many times per second, and talks to the rest of the truck on the J1939 data link.',
    made: 'Circuit boards in a sealed aluminum case (often fuel-cooled) on rubber isolators. J1 takes the engine harness, J2 the vehicle (cab) harness.',
    inspect: 'Power and ground at the connector under load, connector pins for corrosion, spread or push-back, cracked isolators, a fuel-cooled plate that leaks.',
    removal: 'Disconnect the batteries. Unplug J1 and J2 (release the locking levers; note positions), then remove the isolator bolts.',
    subs: [
      { id: 'ecmBox', name: 'ECM', does: 'Reads the sensors and decides fuel quantity, timing and rail pressure many times per second.', made: 'Aluminum case, circuit boards, sealed connector headers.' },
    ],
  },
  {
    id: 'fuelFilter', name: 'Fuel filter module', needs: [],
    does: 'Cleans the fuel and takes the water out of it before the high-pressure pump. A common-rail system at over 2,000 bar is ruined by grit or water, so modern engines use two stages: a primary filter / water separator on the suction side and a fine secondary filter.',
    made: 'Cast aluminum filter head with a hand primer pump; spin-on or cartridge filters with synthetic media; clear water bowl with a drain and water-in-fuel (WIF) sensor.',
    inspect: 'Water in the bowl (drain it daily), restriction (low fuel pressure codes, hard starting), leaks at the seals, WIF sensor working. Prime the system with the hand pump after changing filters.',
    removal: 'Drain the bowl, unplug the WIF sensor and heater, disconnect the fuel lines (catch the fuel, cap the ports), unbolt the module from the block.',
    subs: [
      { id: 'ffHead', name: 'Filter head and primer', does: 'Routes fuel through both filters; the hand primer pushes fuel through after a filter change so the engine does not have to crank to prime.', made: 'Cast aluminum, plastic primer.' },
      { id: 'ffPrimary', name: 'Primary filter / water separator', does: 'Stops large particles and makes water drop out into the clear bowl, where the WIF sensor warns the driver.', made: 'Synthetic media, steel can, clear bowl.' },
      { id: 'ffSecondary', name: 'Secondary filter', does: 'The final, finer filter (about 4 micron) right before the high-pressure pump.', made: 'Synthetic media, steel can.' },
    ],
  },
  {
    id: 'egr', name: 'EGR cooler, valve and pipes', needs: ['harness'],
    does: 'Takes a metered amount of exhaust from the manifold, cools it in a coolant-jacketed cooler, and feeds it into the intake to lower combustion temperature and NOx.',
    made: 'Stainless steel tube-and-shell cooler and pipes, cast valve body with an electric actuator, stainless bellows joints.',
    inspect: 'Pressure test the cooler for internal leaks (coolant into the exhaust), soot buildup in the passages, valve moves freely through full travel, bellows not cracked.',
    removal: 'Drain the coolant, unplug the valve actuator, remove the coolant lines and the pipe clamps, then unbolt the cooler and lift it out with the pipes.',
    subs: [
      { id: 'eCooler', name: 'EGR cooler', does: 'Coolant flows around tubes the exhaust passes through, cutting gas temperature from about 600 °C to 150 °C.', made: 'Stainless steel.' },
      { id: 'eValve', name: 'EGR valve', does: 'ECM-controlled valve that sets how much exhaust is recirculated.', made: 'Cast iron or stainless body, electric actuator.' },
      { id: 'ePipes', name: 'EGR pipes and bellows', does: 'Carry the gas from the manifold to the cooler and on to the intake; bellows take up heat growth.', made: 'Stainless steel tube and bellows.' },
    ],
  },
  {
    id: 'exhaustOutlet', name: 'Exhaust outlet and aftertreatment connection', needs: [],
    does: 'Carries exhaust from the turbine outlet down to the aftertreatment system on the truck (DOC, DPF and SCR). On a Tier 4 / EPA engine this pipe also carries the engine-out NOx and temperature sensors and the hydrocarbon doser that sprays fuel for active DPF regeneration.',
    made: 'Ductile iron or stainless elbow, stainless braided flex pipe, V-band clamps; sensors with ceramic elements; doser with a fuel-cooled nozzle.',
    inspect: 'Soot tracks at the V-band and flange (leaks upset the NOx readings and regen), cracked flex section, sensor wiring heat damage, doser nozzle coking.',
    removal: 'Unplug the NOx sensor box, temperature sensor and doser. Disconnect the doser fuel and coolant lines, loosen the V-band at the turbo and the flange clamp at the aftertreatment, and lift the pipe out.',
    subs: [
      { id: 'xoElbow', name: 'Turbo outlet elbow', does: 'Turns the exhaust from the turbine outlet down toward the aftertreatment; clamps to the turbo with a V-band.', made: 'Heat-resistant ductile iron.' },
      { id: 'xoFlex', name: 'Flex pipe', does: 'Lets the engine rock on its mounts without cracking the exhaust.', made: 'Stainless bellows and braid.' },
      { id: 'xoSensors', name: 'NOx and temperature sensors', does: 'The engine-out NOx sensor tells the ECM how much NOx the SCR has to remove (and how much DEF to dose); the temperature sensor watches regen.', made: 'Zirconia sensing element, stainless body, separate control box.' },
      { id: 'xoDoser', name: 'Aftertreatment hydrocarbon doser', does: 'The "7th injector": sprays a little diesel into the exhaust so it burns in the DOC and heats the DPF enough to burn off the soot (active regeneration).', made: 'Stainless nozzle, solenoid, fuel and coolant lines.' },
    ],
  },
  {
    id: 'turbo', name: 'Turbocharger', needs: ['exhaustOutlet', 'harness'],
    does: 'Uses exhaust energy that would otherwise go out the stack. Hot exhaust spins the turbine wheel; the compressor wheel on the same shaft packs more air into the cylinders, so more fuel can be burned cleanly. A variable geometry (VGT) turbo lets the ECM change how hard the exhaust drives the turbine.',
    made: 'Turbine housing: high-silicon-molybdenum ductile iron or cast stainless steel. Turbine wheel: nickel superalloy (Inconel-type). Compressor wheel: cast or forged aluminum. Center housing: cast iron with oil and coolant passages.',
    inspect: 'Shaft end play and radial play with a dial indicator; wheels for rub marks, bent or chipped blades; oil in the compressor outlet (worn seals); VGT linkage free and full travel.',
    removal: 'Disconnect the oil feed and drain lines and the actuator connector, remove the V-band clamps and mounting nuts, lift it off the exhaust manifold. Cap the oil lines.',
    subs: [
      { id: 'tCompHsg', name: 'Compressor housing', does: 'Collects air from the spinning compressor wheel and slows it down so speed turns into pressure (boost).', made: 'Cast aluminum.' },
      { id: 'tCompWheel', name: 'Compressor wheel', does: 'Draws filtered air in at the center and flings it outward at very high speed.', made: 'Cast or billet aluminum alloy.' },
      { id: 'tCenter', name: 'Center housing (bearing housing)', does: 'Holds the shaft bearings and carries engine oil (and on many turbos coolant) to keep them alive at 100,000+ rpm.', made: 'Gray or ductile cast iron; bronze journal bearings.' },
      { id: 'tShaft', name: 'Shaft and turbine wheel', does: 'Exhaust gas pushes the turbine blades; the shaft carries that power to the compressor wheel.', made: 'Nickel superalloy wheel friction-welded to a hardened steel shaft.' },
      { id: 'tTurbHsg', name: 'Turbine housing', does: 'Channels exhaust from the manifold onto the turbine wheel. On a VGT, movable vanes or a sliding nozzle change the flow area.', made: 'High-silicon-moly ductile iron or cast stainless steel.' },
    ],
  },
  {
    id: 'exhaustManifold', name: 'Exhaust manifold', needs: ['turbo', 'egr'],
    does: 'Collects the exhaust pulses from all six cylinders and delivers them to the turbo. Split into sections with slip joints so it can grow with heat without cracking.',
    made: 'High-silicon-molybdenum (SiMo) ductile cast iron; multilayer steel gaskets; heat-resistant studs.',
    inspect: 'Cracks between ports, warped flanges (straightedge), leaking slip joints (black soot tracks), broken studs.',
    removal: 'Penetrating oil on the studs, remove the nuts in sequence, slide the sections off together.',
    subs: [
      { id: 'emFront', name: 'Front section', does: 'Collects cylinders 1 to 3.', made: 'SiMo ductile iron.' },
      { id: 'emRear', name: 'Rear section', does: 'Collects cylinders 4 to 6 and feeds the turbo.', made: 'SiMo ductile iron.' },
      { id: 'emGasket', name: 'Port gaskets', does: 'Seal each port to the head.', made: 'Multilayer stainless steel.' },
    ],
  },
  {
    id: 'intakeManifold', name: 'Intake manifold', needs: ['egr', 'harness'],
    does: 'Distributes cooled, compressed air from the charge air cooler evenly to all six intake ports. Carries the boost / intake temperature sensor, the grid heater, the intake throttle valve and the mixer where cooled EGR gas joins the fresh air.',
    made: 'Cast aluminum (some engines use composite plastic); rubber or silicone gaskets.',
    inspect: 'Cracks, oil or soot inside (turbo seals or EGR), gasket condition, grid heater terminals.',
    removal: 'Loosen the charge air boot clamp, unplug the sensor, remove the bolts and lift it away from the head.',
    subs: [
      { id: 'imPlenum', name: 'Plenum', does: 'The large chamber that evens out pressure so every cylinder gets the same air.', made: 'Cast aluminum.' },
      { id: 'imInlet', name: 'Air inlet and grid heater', does: 'Where the charge air pipe connects. A grid heater warms the air for cold starts.', made: 'Aluminum; nickel-chrome heating element.' },
      { id: 'imThrottle', name: 'Intake throttle valve', does: 'An electronic butterfly the ECM closes partway to cut airflow and raise exhaust temperature during DPF regeneration and at light load.', made: 'Cast aluminum body, steel plate, electric actuator.' },
    ],
  },
  {
    id: 'fuel', name: 'Common rail, high-pressure lines and pump', needs: ['ecm'],
    does: 'The gear-driven high-pressure pump raises fuel to as much as 2,500 bar (36,000 psi). The rail stores it and feeds every injector through its own line. The ECM controls rail pressure with a sensor and a metering valve.',
    made: 'Forged steel rail and pump body; cold-drawn steel tubing for lines; hardened steel pumping plungers.',
    inspect: 'Line seats and nuts (never reuse a high-pressure line), rail pressure sensor and relief valve, pump drive gear.',
    removal: 'Relieve pressure (wait after shutdown), clean around every fitting, cap each opening immediately. Dirt is the enemy of a common rail.',
    subs: [
      { id: 'fRail', name: 'Rail', does: 'A thick-walled accumulator that keeps pressure steady while injectors open and close.', made: 'Forged steel.' },
      { id: 'fLines', name: 'High-pressure lines', does: 'Carry fuel from the rail to each injector.', made: 'Seamless cold-drawn steel tubing with formed ends.' },
      { id: 'fPump', name: 'High-pressure pump', does: 'Plungers driven by the gear train pressurize the fuel.', made: 'Aluminum or iron housing, hardened steel plungers and cam.' },
    ],
  },
  {
    id: 'injectors', name: 'Fuel injectors', needs: ['valveCover', 'fuel', 'harness'],
    does: 'Spray a precise dose of fuel into each cylinder at the end of compression, as fine droplets that mix with the hot air and ignite. The ECM fires them electrically, often several times per stroke (pilot, main, post).',
    made: 'Precision-ground hardened tool steel body and needle; solenoid or piezo stack; copper sealing washer.',
    inspect: 'Spray pattern and leak-back on a test bench, nozzle tip carbon or erosion, sealing washer, solenoid resistance.',
    removal: 'Unplug the harness, remove the hold-down clamp, pull with an injector puller. Keep them in cylinder order.',
    subs: [
      { id: 'injBody', name: 'Injector body and solenoid', does: 'Holds the control valve the ECM opens and closes.', made: 'Hardened steel; copper coil.' },
      { id: 'injNozzle', name: 'Nozzle tip', does: 'Seven to ten tiny holes atomize the fuel into the bowl in the piston crown.', made: 'Hardened tool steel.' },
      { id: 'injWasher', name: 'Sealing washer', does: 'Seals combustion gas from the injector bore. Replace every time.', made: 'Annealed copper.' },
    ],
  },
  {
    id: 'rockers', name: 'Rocker shaft, rockers and bridges', needs: ['valveCover'],
    does: 'Turn the camshaft lobe lift into a push on the valves. Each rocker pivots on the shaft; a roller rides the cam lobe; an adjusting screw on the other end pushes a bridge (crosshead) that opens two valves at once.',
    made: 'Ductile iron or forged steel rockers; hardened steel rollers, shaft and adjusting screws.',
    inspect: 'Rocker bushing wear on the shaft, roller flat spots, screw and bridge contact pads; then set valve lash with a feeler gauge.',
    removal: 'Back off the adjusting screws, remove the shaft bolts evenly, lift the whole shaft assembly off. Mark the bridges by cylinder.',
    subs: [
      { id: 'rShaft', name: 'Rocker shaft', does: 'The pivot all rockers swing on; drilled to carry oil to the bushings.', made: 'Hardened steel tube.' },
      { id: 'rArms', name: 'Rocker arms', does: 'One intake and one exhaust rocker per cylinder.', made: 'Ductile iron or forged steel; bronze bushing.' },
      { id: 'rRollers', name: 'Cam rollers', does: 'Roll on the lobe instead of sliding to cut friction.', made: 'Hardened bearing steel.' },
      { id: 'rBridges', name: 'Valve bridges (crossheads)', does: 'Let one rocker open two valves evenly.', made: 'Forged steel, hardened contact pads.' },
    ],
  },
  {
    id: 'camshaft', name: 'Camshaft', needs: ['rockers'],
    does: 'Opens and closes every valve at the right moment. Turns at half crankshaft speed, driven by the gear train at the rear of this engine. Lobe shape sets when a valve opens, how far, and for how long.',
    made: 'Forged or chilled cast steel; lobes induction hardened and ground.',
    inspect: 'Lobe lift and wear with a micrometer, journal size, run-out on V-blocks, gear teeth and timing mark.',
    removal: 'Line up the timing marks, remove the cam gear and the cam bearing caps (or slide it out of the head), lift straight out without nicking the lobes.',
    subs: [
      { id: 'cShaft', name: 'Shaft with lobes', does: 'Two lobes per cylinder: intake and exhaust.', made: 'Hardened steel.' },
      { id: 'cGear', name: 'Cam gear', does: 'Twice as many teeth as the crank gear, so the cam turns once every two crank turns.', made: 'Hardened steel.' },
    ],
  },
  {
    id: 'head', name: 'Cylinder head', needs: ['exhaustManifold', 'intakeManifold', 'injectors', 'camshaft', 'fuel'],
    does: 'Closes the top of the cylinders and forms the combustion chamber roof. Holds the valves, ports, injectors and camshaft, with coolant passages around the hottest areas. On this engine one head covers all six cylinders.',
    made: 'Gray cast iron or compacted graphite iron (CGI), with hardened valve seat inserts and valve guides.',
    inspect: 'Flatness with a straightedge and feeler gauge, cracks between valve seats (dye penetrant or magnaflux), valve guide wear, seat condition.',
    removal: 'Loosen the head bolts in reverse of the torque sequence, then lift with a hoist and a lifting fixture. Head bolts are usually torque-to-yield: replace them.',
    subs: [
      { id: 'hCasting', name: 'Head casting', does: 'Ports, coolant jackets, and the flat fire deck that seals to the gasket.', made: 'Gray iron or CGI.' },
      { id: 'hBolts', name: 'Head bolts', does: 'Clamp the head to the block hard enough to hold peak combustion pressure.', made: 'Alloy steel, often torque-to-yield.' },
    ],
  },
  {
    id: 'valves', name: 'Valves, springs and keepers', needs: ['head'],
    does: 'Four valves per cylinder (two intake, two exhaust) let air in and exhaust out, then seal the chamber for compression and power. Springs close them; keepers lock the spring retainers to the stems.',
    made: 'Intake: chrome-silicon or stainless steel. Exhaust: austenitic stainless (21-4N) with a hard-faced seat. Springs: chrome-silicon spring wire. Keepers: hardened steel.',
    inspect: 'Stem wear and bend, face and margin thickness, seat contact, spring free length and pressure on a spring tester.',
    removal: 'With the head on the bench, compress each spring with a valve spring compressor, pull the keepers, release, then slide the valve out. Keep them in order.',
    subs: [
      { id: 'vIntake', name: 'Intake valves', does: 'Larger heads; run cooler.', made: 'Chrome-silicon or stainless steel.' },
      { id: 'vExhaust', name: 'Exhaust valves', does: 'Run red hot; seat contact is what cools them.', made: 'Austenitic stainless with Stellite seat face.' },
      { id: 'vSprings', name: 'Springs', does: 'Close the valve and keep it following the cam.', made: 'Chrome-silicon steel wire, shot peened.' },
      { id: 'vRetainers', name: 'Retainers and keepers', does: 'Hold the spring on the stem.', made: 'Hardened steel.' },
    ],
  },
  {
    id: 'headGasket', name: 'Head gasket', needs: ['head'],
    does: 'Seals combustion pressure in each cylinder and keeps coolant and oil in their own passages between the block and the head.',
    made: 'Multi-layer steel (MLS) with embossed sealing beads and stainless fire rings around each bore; elastomer coating.',
    inspect: 'Always replaced. Read the old one: a burnt fire ring or a coolant trail shows where it leaked. Measure liner protrusion before fitting the new one.',
    removal: 'Lift off the dowels; scrape nothing that scratches the deck.',
    subs: [
      { id: 'hgBody', name: 'Gasket layers', does: 'Spring steel layers clamp and seal the joint.', made: 'Stainless spring steel, coated.' },
      { id: 'hgRings', name: 'Fire rings', does: 'Take the direct heat and pressure at each bore.', made: 'Stainless steel.' },
    ],
  },
  {
    id: 'damper', name: 'Vibration damper and pulley', needs: ['belt'],
    does: 'Every firing pulse twists the long crankshaft a little. The damper soaks up that torsional vibration before it can crack the crank. The pulley drives the belt.',
    made: 'Viscous damper: steel housing with an inertia ring floating in silicone fluid. Pulley: cast iron or stamped steel.',
    inspect: 'Dents (a dented viscous damper is scrap), leaking fluid, wobble, paint stripe across the ring shows slip on rubber dampers.',
    removal: 'Hold the crank, remove the bolts, pull it off the nose with a puller.',
    subs: [
      { id: 'dHousing', name: 'Damper housing', does: 'Sealed case filled with silicone fluid.', made: 'Steel.' },
      { id: 'dPulley', name: 'Belt pulley', does: 'Drives the fan, alternator and water pump belt.', made: 'Cast iron.' },
    ],
  },
  {
    id: 'waterPump', name: 'Water pump and thermostat housing', needs: ['belt', 'harness'],
    does: 'The belt-driven impeller pushes coolant through the block, head and radiator. The thermostat stays closed until the engine is warm (about 82 °C / 180 °F) so it warms up fast, then opens to the radiator.',
    made: 'Pump: cast aluminum or iron housing, cast iron or composite impeller, sealed bearing, ceramic face seal. Thermostat: brass and steel with a wax pellet.',
    inspect: 'Weep hole seepage (seal), bearing play, impeller erosion; thermostat opening temperature in hot water.',
    removal: 'Drain the coolant, remove the belt, unbolt the pump and the thermostat housing.',
    subs: [
      { id: 'wpBody', name: 'Pump housing', does: 'Bolts to the front cover; the weep hole shows coolant when the seal starts to leak.', made: 'Cast aluminum.' },
      { id: 'wpPulley', name: 'Pulley', does: 'Driven by the belt at about 1.4 times crank speed.', made: 'Steel.' },
      { id: 'wpImpeller', name: 'Impeller', does: 'Curved vanes throw coolant outward into the volute and on through the block. Eroded or loose vanes mean weak flow and overheating.', made: 'Cast iron.' },
      { id: 'wpSeal', name: 'Mechanical seal', does: 'A carbon ring spring-loaded against a hard seat keeps coolant out of the bearing.', made: 'Carbon, ceramic or brass seat, steel spring, rubber bellows.' },
      { id: 'wpShaft', name: 'Shaft and bearing', does: 'A sealed double-row bearing carries the shaft. Play or noise at the pulley means a rebuild.', made: 'Hardened steel shaft, sealed bearing.' },
      { id: 'wpStat', name: 'Thermostat', does: 'Opens as a wax pellet melts and expands.', made: 'Brass, steel, wax.' },
    ],
  },
  {
    id: 'frontCover', name: 'Front cover and crank seal', needs: ['damper', 'waterPump', 'alternator', 'acComp'],
    does: 'Closes the front of the block and holds the front crankshaft seal.',
    made: 'Cast aluminum or stamped steel; PTFE or Viton lip seal.',
    inspect: 'Seal lip wear and a groove worn in the crank nose (use a wear sleeve), cover cracks.',
    removal: 'Remove the bolts and tap it loose with a soft hammer; press the old seal out.',
    subs: [
      { id: 'fcCover', name: 'Cover', does: 'Sealing plate.', made: 'Aluminum.' },
      { id: 'fcSeal', name: 'Front crank seal', does: 'Keeps oil in around the spinning crank nose.', made: 'PTFE or fluoroelastomer lip, steel case.' },
    ],
  },
  {
    id: 'oilModule', name: 'Oil cooler and filter module', needs: ['harness'],
    does: 'Coolant flowing through the cooler takes heat out of the oil. Full-flow filters catch wear metal and dirt before oil reaches the bearings; a bypass valve protects the engine if a filter plugs.',
    made: 'Cast aluminum module; stainless or aluminum plate cooler; filters with steel cans and cellulose/synthetic media.',
    inspect: 'Oil in coolant or coolant in oil (cooler leak), filter media cut open for metal, bypass valve.',
    removal: 'Drain, spin off the filters, unbolt the module.',
    subs: [
      { id: 'omHousing', name: 'Module housing and cooler', does: 'Routes oil through the cooler and to the filters.', made: 'Cast aluminum; stacked plate cooler.' },
      { id: 'omFilters', name: 'Oil filters', does: 'Trap particles down to about 10–25 microns.', made: 'Steel can, pleated cellulose or synthetic media.' },
    ],
  },
  {
    id: 'starter', name: 'Starter motor', needs: [],
    does: 'A powerful 12 V electric motor that cranks the engine. The solenoid pushes the drive pinion into the flywheel ring gear and switches battery current to the motor.',
    made: 'Steel case and armature, copper windings, permanent magnets or field coils, planetary gear reduction, overrunning clutch on the pinion drive.',
    inspect: 'Cranking speed and current draw, voltage drop on the battery cable and ground while cranking, pinion teeth and ring gear teeth, solenoid contacts.',
    removal: 'Disconnect the batteries. Remove the battery cable and the solenoid control wire, then the three mounting bolts; support it, it is heavy.',
    subs: [
      { id: 'stNose', name: 'Drive housing', does: 'Bolts to the flywheel housing and holds the pinion shaft in line with the ring gear.', made: 'Cast aluminum.' },
      { id: 'stSolenoid', name: 'Solenoid', does: 'Pull-in and hold-in windings move the plunger, which shifts the pinion and closes the heavy contacts that power the motor.', made: 'Copper windings in a steel can, copper terminals.' },
      { id: 'stPlunger', name: 'Plunger and spring', does: 'Pulled in by the solenoid, pushed back out by the spring when the key is released.', made: 'Steel plunger, spring steel.' },
      { id: 'stEndCap', name: 'End cap and through bolts', does: 'Carries the rear armature bearing; the through bolts hold the motor together.', made: 'Stamped steel, steel bolts.' },
      { id: 'stBrushes', name: 'Brush plate', does: 'Four carbon brushes carry several hundred amps into the commutator. Worn brushes mean slow or no cranking.', made: 'Copper-carbon brushes, springs, insulated plate.' },
      { id: 'stFrame', name: 'Field frame', does: 'The steel tube and its permanent magnets make the fixed magnetic field.', made: 'Steel tube, ceramic or rare-earth magnets.' },
      { id: 'stArmature', name: 'Armature', does: 'Current through its copper bars, switched by the commutator, makes it turn in the field.', made: 'Laminated steel core, copper bars, copper commutator with mica insulation, steel shaft.' },
      { id: 'stLever', name: 'Shift lever', does: 'Links the solenoid plunger to the drive and pushes the pinion into mesh.', made: 'Steel.' },
      { id: 'stDrive', name: 'Pinion and overrunning clutch', does: 'Meshes with the ring gear; the roller clutch lets the running engine overspeed the pinion without spinning the motor.', made: 'Hardened steel pinion, roller clutch.' },
      { id: 'stGears', name: 'Reduction gears', does: 'A small gear on the armature drives a larger one on the pinion shaft, so a small fast motor gives big cranking torque.', made: 'Hardened steel.' },
    ],
  },
  {
    id: 'airComp', name: 'Air brake compressor', needs: [],
    does: 'Gear-driven piston compressor that supplies the truck\'s air brakes and air accessories. The governor unloads it once the tanks reach about 120 psi.',
    made: 'Cast iron crankcase and cylinder, aluminum water-cooled head with reed valves, steel crankshaft and drive gear, aluminum piston.',
    inspect: 'Build-up time from 85 to 100 psi, oil passing into the discharge line (more than a light film is too much), discharge line carbon, unloader operation, drive gear backlash.',
    removal: 'Drain the air tanks, disconnect the discharge, governor and coolant lines and the oil supply, then unbolt it from the flywheel housing and pull it straight back off the drive.',
    subs: [
      { id: 'acpCase', name: 'Crankcase and cylinder', does: 'Holds the crankshaft; the piston runs in the bore. Oil from the engine lubricates it.', made: 'Cast iron.' },
      { id: 'acpHead', name: 'Cylinder head', does: 'Coolant passages keep it from carboning up; the discharge port feeds the air dryer. The unloader port takes the governor signal.', made: 'Aluminum.' },
      { id: 'acpValves', name: 'Valve plate', does: 'Inlet and discharge reeds. A broken reed means slow build-up time.', made: 'Steel plate, spring-steel reeds.' },
      { id: 'acpCover', name: 'Rear cover', does: 'Closes the end of the crankcase.', made: 'Steel or aluminum.' },
      { id: 'acpPiston', name: 'Piston and rod', does: 'Pumps air on every crank turn. Worn rings let oil pass into the discharge line.', made: 'Aluminum piston, cast iron rings, forged rod.' },
      { id: 'acpGear', name: 'Drive gear', does: 'Meshes with the engine gear train, so the compressor turns whenever the engine does.', made: 'Hardened steel.' },
      { id: 'acpCrank', name: 'Crankshaft', does: 'Turns the gear-train drive into the piston stroke, on two ball bearings.', made: 'Forged steel.' },
    ],
  },
  {
    id: 'flywheel', name: 'Flywheel', needs: [],
    does: 'Its weight smooths out the pulses between firing strokes. The ring gear is what the starter turns; the face is what the clutch grips.',
    made: 'Gray or nodular cast iron (some steel); shrink-fit hardened steel ring gear.',
    inspect: 'Heat cracks and scoring on the clutch face, ring gear teeth, run-out with a dial indicator.',
    removal: 'Install two guide studs, remove the bolts, slide it off the studs. It is heavy (about 60 kg / 130 lb): use a lifting tool.',
    subs: [
      { id: 'fwBody', name: 'Flywheel', does: 'Inertia and clutch face.', made: 'Cast iron.' },
      { id: 'fwRing', name: 'Ring gear', does: 'The starter pinion meshes here.', made: 'Hardened steel.' },
    ],
  },
  {
    id: 'flywheelHousing', name: 'Flywheel housing and rear gear train', needs: ['flywheel', 'starter', 'airComp', 'harness'],
    does: 'The housing bolts the engine to the transmission. Behind it, the rear gear train drives the camshaft, high-pressure pump, air compressor and oil pump from the crankshaft gear through idler gears.',
    made: 'Cast iron or aluminum housing; hardened steel helical gears.',
    inspect: 'Gear tooth wear and backlash, idler bushings, timing marks lined up, rear crank seal.',
    removal: 'Support it, remove the bolts, pull it off the dowels. Note the timing marks before taking gears off.',
    subs: [
      { id: 'fhHousing', name: 'Flywheel housing', does: 'SAE-standard bell that mates to the transmission.', made: 'Cast iron.' },
      { id: 'fhGears', name: 'Gear train', does: 'Crank gear, idlers and the cam gear: keeps the cam in time with the crank.', made: 'Hardened alloy steel.' },
    ],
  },
  {
    id: 'oilPan', name: 'Oil pan', needs: [],
    does: 'Holds the engine oil (about 40 L on this size of engine) and closes the bottom of the crankcase.',
    made: 'Stamped steel, cast aluminum or composite; molded gasket.',
    inspect: 'Dents that hit the pickup, cracks, drain plug threads; look at what is in the bottom (metal, sludge, coolant).',
    removal: 'Drain the oil, remove the bolts, break the seal carefully.',
    subs: [
      { id: 'opPan', name: 'Pan', does: 'Oil reservoir.', made: 'Steel, aluminum or composite.' },
      { id: 'opPlug', name: 'Drain plug', does: 'Often magnetic to catch steel particles.', made: 'Steel with a magnet.' },
    ],
  },
  {
    id: 'oilPump', name: 'Oil pump and pickup', needs: ['oilPan'],
    does: 'The gear pump draws oil through the pickup screen and pushes it to the filters, cooler, main gallery, bearings, piston cooling jets, valvetrain and turbo. A relief valve caps the pressure.',
    made: 'Cast iron or aluminum body, hardened steel gears, steel tube and wire mesh screen.',
    inspect: 'Gear-to-housing and end clearance with a feeler gauge, scoring, relief valve free, screen clean.',
    removal: 'Unbolt the pickup tube bracket and the pump.',
    subs: [
      { id: 'pBody', name: 'Pump body', does: 'Houses the gears with tight clearances; worn pockets let oil slip back and pressure falls.', made: 'Cast iron or aluminum.' },
      { id: 'pCover', name: 'Cover plate', does: 'Closes the gear pockets. Check it for scoring and measure gear end clearance against it.', made: 'Machined iron or aluminum.' },
      { id: 'pGears', name: 'Pump gears', does: 'Two meshing gears carry oil around the outside of the pockets and squeeze it out where the teeth mesh.', made: 'Hardened steel.' },
      { id: 'pRelief', name: 'Pressure relief valve', does: 'A spring holds the plunger shut until pressure gets too high, then it opens and returns oil to the pan. A stuck valve gives very high or very low pressure.', made: 'Steel plunger and spring, threaded plug.' },
      { id: 'pPickup', name: 'Pickup tube and screen', does: 'Draws from the bottom of the sump; the screen stops big debris.', made: 'Steel tube, wire mesh.' },
    ],
  },
  {
    id: 'pistons', name: 'Pistons and connecting rods', needs: ['headGasket', 'oilPump'],
    does: 'The piston takes the combustion pressure and pushes the rod; the rod turns that straight-line push into rotation at the crankshaft. Each set comes out the top of its bore.',
    made: 'Pistons: forged steel (most modern heavy-duty) or aluminum with a steel ring insert. Rods: forged steel, fracture-split caps. Pins: case-hardened steel.',
    inspect: 'Piston skirt and ring grooves, ring end gap in the bore, pin fit, rod big-end bore roundness, bearing wear pattern.',
    removal: 'Turn each piston to bottom, remove the rod cap, push the piston and rod out the top with a wooden handle. Keep caps with their rods.',
    subs: [
      { id: 'pPiston', name: 'Piston', does: 'Crown with a combustion bowl, ring lands, pin bosses and skirt. Cooled by an oil jet from below.', made: 'Forged steel or aluminum alloy.' },
      { id: 'pRing1', name: 'Top compression ring', does: 'Seals combustion pressure. Takes the most heat.', made: 'Steel or ductile iron, chrome or plasma coated.' },
      { id: 'pRing2', name: 'Second ring', does: 'Backs up the top ring and scrapes oil down.', made: 'Cast iron.' },
      { id: 'pRing3', name: 'Oil control ring', does: 'Scrapes oil off the liner so it doesn\'t burn.', made: 'Steel rails with a spring expander.' },
      { id: 'pClips', name: 'Wrist pin snap rings', does: 'One in a groove at each end of the pin bore, so the full-floating pin cannot slide out and score the liner. Removed with snap-ring pliers and always replaced, never reused.', made: 'Spring steel.' },
      { id: 'pPin', name: 'Wrist pin', does: 'Pivot between piston and rod. Full-floating: it turns in both the piston bosses and the rod bushing. Pushes out by hand once both snap rings are out (warm aluminum pistons first).', made: 'Case-hardened, ground and polished alloy steel tube.' },
      { id: 'pRod', name: 'Connecting rod', does: 'Carries the push from the pin to the crank. The small end has a bronze bushing; a drilled passage brings oil up from the crank. Rod and cap are stamped with the cylinder number on the same side.', made: 'Forged steel (I-beam), bronze small-end bushing.' },
      { id: 'pBolts', name: 'Rod bolts', does: 'Clamp the cap to the rod. Tightened by torque plus angle, which stretches them, so most makers say to replace them every time.', made: 'High-strength alloy steel, rolled threads.' },
      { id: 'pCap', name: 'Rod cap', does: 'Clamps the lower bearing shell around the crank pin. Fracture-split: the rough cracked faces only fit back on their own rod one way. Never swap caps between rods.', made: 'Forged steel (part of the same forging as the rod).' },
      { id: 'pShells', name: 'Rod bearing shells', does: 'Upper half in the rod, lower half in the cap. A tang locks each into its notch. They ride on an oil film around the crank pin; their wear pattern tells you about oil, alignment and load.', made: 'Steel back, copper-lead or aluminum lining, tin or polymer overlay.' },
    ],
  },
  {
    id: 'mainCaps', name: 'Main bearing caps', needs: ['oilPump', 'frontCover', 'flywheelHousing'],
    does: 'Seven caps bolt the crankshaft into the block. They are line-bored with the block, so each cap only fits in its own position and direction.',
    made: 'Nodular cast iron or forged steel; high-strength bolts.',
    inspect: 'Cap numbers and arrows, fretting on the parting faces, bolt stretch.',
    removal: 'Loosen from the center out, remove the bolts, rock the caps free. Lay them out in order.',
    subs: [
      { id: 'mcCaps', name: 'Caps', does: 'Lower half of each main bore.', made: 'Nodular iron.' },
      { id: 'mcBolts', name: 'Cap bolts', does: 'Clamp the caps to the block.', made: 'Alloy steel.' },
    ],
  },
  {
    id: 'crankshaft', name: 'Crankshaft', needs: ['mainCaps', 'pistons'],
    does: 'Turns the push of six pistons into torque at the flywheel. Throws are 120° apart so a cylinder fires every 120° of rotation (firing order 1-5-3-6-2-4). Counterweights balance the throws.',
    made: 'Forged micro-alloy or chrome-moly steel; journals induction hardened or nitrided, then ground and polished.',
    inspect: 'Journal diameter, taper and out-of-round with a micrometer; cracks (magnaflux); end play and run-out; thrust faces.',
    removal: 'Lift straight out with a sling, keeping it level. Store it standing on end or fully supported so it doesn\'t bend.',
    subs: [
      { id: 'ckMain', name: 'Main journals', does: 'Seven journals the crank spins on in the main bearings.', made: 'Hardened, ground steel.' },
      { id: 'ckPins', name: 'Rod journals (crankpins)', does: 'Offset from the center by half the stroke (81 mm here); each carries one rod.', made: 'Hardened, ground steel.' },
      { id: 'ckWeights', name: 'Counterweights', does: 'Balance the throws and rods.', made: 'Forged in one piece with the crank.' },
      { id: 'ckGear', name: 'Crank gear', does: 'Drives the rear gear train.', made: 'Hardened steel, shrink-fit.' },
    ],
  },
  {
    id: 'mainBearings', name: 'Main bearings', needs: ['crankshaft'],
    does: 'Replaceable half-shell bearings the crankshaft turns in. Pressurized oil makes a film so metal never touches metal. One position has thrust flanges to control end play.',
    made: 'Steel backing; copper-lead-tin or aluminum-tin lining; thin lead-free overlay.',
    inspect: 'Wear pattern (a story of the engine\'s life): scoring from dirt, wiped overlay from low oil, uneven wear from a bent crank or misaligned bores. Measure clearance with Plastigage.',
    removal: 'Push each upper shell out by the end opposite the locating tang.',
    subs: [
      { id: 'mbUpper', name: 'Upper shells', does: 'In the block; grooved and drilled to take oil from the gallery.', made: 'Steel-backed tri-metal.' },
      { id: 'mbThrust', name: 'Thrust washers', does: 'Stop the crank sliding front to back.', made: 'Steel-backed bronze.' },
    ],
  },
  {
    id: 'liners', name: 'Cylinder liners', needs: ['pistons'],
    does: 'Replaceable wet sleeves the pistons run in. Coolant flows directly around them; O-rings seal the bottom and the head gasket seals the top. A worn engine gets new liners instead of a rebored block.',
    made: 'Centrifugally cast alloy iron, plateau-honed cross-hatch; fluoroelastomer O-rings.',
    inspect: 'Bore wear and taper with a bore gauge, glazing, cavitation pitting on the coolant side, protrusion above the deck.',
    removal: 'Mark each liner\'s position, then pull with a liner puller.',
    subs: [
      { id: 'lSleeve', name: 'Liner', does: 'The running surface; the cross-hatch holds oil.', made: 'Centrifugally cast iron.' },
      { id: 'lSeals', name: 'O-rings', does: 'Seal coolant from the crankcase.', made: 'Viton / EPDM.' },
    ],
  },
  {
    id: 'block', name: 'Cylinder block', needs: [],
    does: 'The backbone everything bolts to: the liner bores, main bearing saddles, oil galleries, coolant jackets and mounting points. It stays on the stand.',
    made: 'Gray cast iron or compacted graphite iron (CGI): stronger and lighter than gray iron for the same job.',
    inspect: 'Deck flatness, main bore alignment, liner counterbore depth, cracks, cleaned oil galleries.',
    removal: 'Stays bolted to the engine stand.',
    subs: [
      { id: 'bCasting', name: 'Block casting', does: 'Bores, saddles, galleries and jackets in one casting.', made: 'Gray iron or CGI.' },
    ],
  },
];
