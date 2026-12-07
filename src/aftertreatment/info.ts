// Part text for the aftertreatment model: what each piece is, how it works, and how a technician checks it.
// Ids match the parts built in model3d.ts.

export type AtSys = 'engine' | 'doc' | 'dpf' | 'def' | 'scr' | 'sensor' | 'control';
export const SYS: Record<AtSys, { name: string; col: string }> = {
  engine: { name: 'Engine and exhaust', col: 'grey' },
  doc: { name: 'Oxidation (DOC)', col: 'amber' },
  dpf: { name: 'Particulate filter (DPF)', col: 'grey' },
  def: { name: 'DEF dosing', col: 'violet' },
  scr: { name: 'NOx reduction (SCR)', col: 'green' },
  sensor: { name: 'Sensor', col: 'blue' },
  control: { name: 'Control', col: 'blue' },
};

export interface AtPart {
  n: number;
  name: string;
  short?: string;
  sys: AtSys;
  what: string;
  how: string[];
  check: string;
  /** reactions (ids from chem.ts) shown live on the card */
  rx?: string[];
}

export const PARTS: Record<string, AtPart> = {
  engine: {
    n: 1, name: 'Engine and VGT turbo', short: 'Engine · turbo', sys: 'engine',
    what: 'The same Tier 4 inline six as the Engine page. Everything the aftertreatment cleans up is made in its cylinders: NOx from the hot flame, CO and unburned hydrocarbons from fuel that did not finish burning, and soot from rich pockets of the spray.',
    how: [
      'Exhaust leaves the cylinders at 400 to 700 °C, spins the turbine and leaves the turbo 100 to 200 °C cooler.',
      'EGR sends some cooled exhaust back into the intake to lower flame temperature and engine-out NOx. Less EGR means more NOx but better fuel economy and less soot, so modern engines lean on the SCR instead.',
      'To make heat for the aftertreatment the ECM can close the intake throttle, close the VGT vanes, raise idle and add a late post injection.',
    ],
    check: 'Fix engine faults first. A leaking injector, a boost leak or an EGR fault loads the DPF with soot or sends extra fuel into the DOC, and no amount of aftertreatment work will hold.',
  },
  hcDoser: {
    n: 2, name: 'Aftertreatment fuel injector (7th injector)', short: '7th injector', sys: 'doc',
    what: 'A small fuel injector in the exhaust ahead of the DOC. During a regen it sprays diesel into the exhaust so the DOC can burn it and make heat. Some engines do this with a late post injection in the cylinders instead.',
    how: [
      'Fed from the low-pressure fuel system through a shut-off valve, and cooled by engine coolant so the fuel in it does not coke.',
      'Doses only once the DOC inlet is above about 250 °C. Below light-off the fuel would go out the stack as white smoke.',
      'The ACM trims the dose to hold the DOC outlet near 600 °C.',
    ],
    check: 'Watch DOC outlet temperature rise during a parked regen. No rise with a lit-off DOC points at the injector, its shut-off valve or fuel pressure. Look for a coked tip and check the fuel pressure sensor reading during dosing.',
    rx: ['hc'],
  },
  noxIn: {
    n: 3, name: 'Inlet NOx sensor', short: 'NOx in', sys: 'sensor',
    what: 'A smart sensor that measures engine-out NOx and reports it on the aftertreatment CAN line. The ACM uses it to decide how much DEF to dose.',
    how: [
      'A heated zirconia cell (around 800 °C) pumps oxygen out of the sample, then splits NO and NO2 and measures the oxygen that comes off as a tiny current.',
      'Its control box, on a pigtail, turns that into ppm and sends a J1939 message. The sensor waits for the exhaust to be dry before it heats, so it reads nothing for the first minutes after a cold start.',
      'J1939 SPN 3216 (aftertreatment 1 intake NOx).',
    ],
    check: 'Compare it with the engine\'s own NOx model on the scan tool at a steady load. A sensor that reads high makes the ACM over-dose DEF, which shows up as ammonia slip.',
  },
  tDocIn: {
    n: 4, name: 'DOC inlet temperature sensor', short: 'EGT 1 · DOC in', sys: 'sensor',
    what: 'A thermistor or RTD probe in the exhaust ahead of the DOC. Tells the ACM whether the DOC is hot enough to burn fuel.',
    how: ['Resistance rises with temperature (platinum RTD, about 200 Ω at 0 °C on many engines).', 'Read through a 5 V pull-up like any temperature sensor.', 'Reported on J1939 as the DOC intake gas temperature (SPN 4765 in the standard; some makers log it under SPN 3242).'],
    check: 'With the engine cold and off for hours, every exhaust temperature sensor should read within a few degrees of ambient. One that disagrees is the bad one.',
  },
  doc: {
    n: 5, name: 'Diesel oxidation catalyst (DOC)', short: 'DOC', sys: 'doc',
    what: 'A ceramic honeycomb coated with platinum and palladium. It burns CO and hydrocarbons into CO2 and water, turns some NO into NO2 for the filter and the SCR, and is the heater for an active regen.',
    how: [
      'Hundreds of open channels per square inch. The exhaust flows straight through and touches the coating on the walls.',
      'Lights off for CO around 180 to 200 °C and for hydrocarbons around 230 to 250 °C. Below that it does almost nothing.',
      'Oxidising fuel from the 7th injector releases heat: roughly 19 °C of rise for every 1000 ppm of fuel carbon burned.',
      'NO2 made here burns soot in the DPF at normal driving temperatures (passive regen) and speeds up the SCR (fast SCR).',
    ],
    check: 'During a parked regen the DOC outlet should run 150 to 300 °C hotter than its inlet. If it does not, the DOC is face-plugged or poisoned (oil, coolant, sulfur) or the fuel is not reaching it.',
    rx: ['co', 'hc', 'no'],
  },
  tDocOut: {
    n: 6, name: 'DOC outlet temperature sensor', short: 'EGT 2 · DOC out', sys: 'sensor',
    what: 'Measures the gas leaving the DOC, which is the gas entering the DPF. The ACM closes its regen loop on this sensor.',
    how: ['Same kind of probe as the inlet sensor.', 'DOC outlet minus inlet is the exotherm: proof the DOC is working.', 'Reported on J1939 as the DOC outlet gas temperature (SPN 4766 in the standard). The regen temperature code (SPN 3556, low) sets when this never gets hot enough.'],
    check: 'Compare to DOC inlet at idle with no dosing: they should be close. During dosing, outlet should be much hotter.',
  },
  dpf: {
    n: 7, name: 'Diesel particulate filter (DPF)', short: 'DPF', sys: 'dpf',
    what: 'A wall-flow filter: every other channel is plugged at the inlet and the rest at the outlet, so the exhaust has to pass through the porous walls. Soot stays behind on the walls.',
    how: [
      'Catches over 99% of soot by mass. The soot cake itself becomes part of the filter, so a little soot actually filters better.',
      'Passive regen: NO2 from the DOC burns soot from about 250 °C (C + 2NO2 → CO2 + 2NO). On a highway truck this can keep up with the soot on its own.',
      'Active regen: at 550 to 650 °C oxygen burns soot quickly (C + O2 → CO2). The ACM starts one when the estimated soot load gets too high, or a technician starts a parked regen.',
      'Ash (oil additives) does not burn. It slowly fills the back of the channels and the filter has to be removed and cleaned, usually every few hundred thousand miles.',
    ],
    check: 'Read soot load and differential pressure. High pressure that will not come down with a regen is ash or a face plug. Low pressure at high flow, or soot on the tailpipe, is a cracked filter or a split pressure hose.',
    rx: ['trap', 'passive', 'active'],
  },
  dpSensor: {
    n: 8, name: 'DPF differential pressure sensor', short: 'Delta-P sensor', sys: 'sensor',
    what: 'Measures the pressure drop across the DPF through two steel and rubber lines, one before and one after the filter. The ACM turns pressure drop and exhaust flow into a soot load estimate.',
    how: [
      'More soot means more pressure drop at the same flow, so the ACM divides by flow (it knows mass air flow and exhaust temperature).',
      'The reading only means something at a decent flow: at idle the pressure is too small to trust.',
      'J1939 SPN 3251.',
    ],
    check: 'Key on, engine off: it should read zero. Check both lines for splits, kinks, water and soot plugs, and that they go to the right ports (swapped lines read negative).',
  },
  tDpfOut: {
    n: 9, name: 'DPF outlet temperature sensor', short: 'EGT 3 · DPF out', sys: 'sensor',
    what: 'Measures the gas leaving the filter. During a regen it shows the heat of the soot burning and protects the filter and SCR from overheating.',
    how: ['A DPF outlet that climbs far above the DOC outlet means soot is burning fast. Too much soot burning at once can crack the filter, which is why regens are refused above a limit.', 'J1939 SPN 3246.'],
    check: 'Compare with DOC outlet during a regen: outlet a little higher while soot burns, then equal when the filter is clean.',
  },
  doser: {
    n: 10, name: 'DEF doser (injector)', short: 'DEF doser', sys: 'def',
    what: 'Sprays diesel exhaust fluid (32.5% urea in water) into the decomposition pipe. Air-assisted on older systems, airless on most current ones.',
    how: [
      'The DEF pump holds line pressure (often 5 to 9 bar). The doser is a pulse-width-modulated valve; the ACM sets the duty cycle for the dose it wants.',
      'Dosing starts only once the exhaust is above about 200 °C. Colder, the water evaporates but the urea forms solid deposits.',
      'After the key goes off the pump reverses and purges DEF out of the line and doser so it cannot freeze or crystallise in them.',
      'Coolant-cooled on many engines: the tip sits in 300 to 600 °C exhaust.',
    ],
    check: 'Run a DEF dosing quantity test with the scan tool into a graduated container and compare to spec. Look for white crust around the tip and in the pipe.',
    rx: ['thermo', 'hydro'],
  },
  mixer: {
    n: 11, name: 'Decomposition pipe and mixer', short: 'Mixer', sys: 'def',
    what: 'The pipe between doser and SCR where DEF droplets evaporate and the urea breaks down into ammonia, and the swirl plate that spreads the ammonia evenly across the SCR face.',
    how: [
      'Water boils off first, cooling the exhaust a little.',
      'Thermolysis: urea splits into ammonia and isocyanic acid, (NH2)2CO → NH3 + HNCO.',
      'Hydrolysis: the isocyanic acid reacts with water into more ammonia and CO2, HNCO + H2O → NH3 + CO2. Two ammonia for every urea.',
      'Mixer blades swirl the flow. Uneven ammonia means one side of the SCR runs short (NOx slips) while the other overdoses (NH3 slips).',
    ],
    check: 'Inspect for white urea deposits on the mixer blades and pipe walls, usually from a lot of dosing at low exhaust temperature or a dribbling doser. Deposits upset mixing and can block the pipe.',
    rx: ['thermo', 'hydro'],
  },
  defTank: {
    n: 12, name: 'DEF tank, pump and supply module', short: 'DEF tank', sys: 'def',
    what: 'The blue-cap tank, its heated header (level, temperature and quality sensor) and the pump module that feeds the doser.',
    how: [
      'DEF freezes at about -11 °C. Coolant runs through a heater coil in the tank and the lines are electrically heated.',
      'The quality sensor measures the speed of sound in the fluid to check the urea concentration.',
      'Low level, bad quality or a fault the ACM cannot fix leads to inducement: warnings, then a power derate, then a speed limit (often 5 mph) until it is fixed.',
      'J1939 SPN 1761 (tank level), SPN 3364 (DEF quality).',
    ],
    check: 'Check level, look at the fluid (clear, no smell of diesel), test concentration with a refractometer (32.5% ±1.5%), and check the filter in the pump module.',
  },
  tScrIn: {
    n: 13, name: 'SCR inlet temperature sensor', short: 'EGT 4 · SCR in', sys: 'sensor',
    what: 'Measures exhaust going into the SCR. The ACM uses it to decide whether it may dose and how much ammonia the catalyst can store.',
    how: ['J1939 SPN 4360.'],
    check: 'Plausibility against the DPF outlet sensor: a little cooler after the long pipe, never hotter without a reason.',
  },
  scr: {
    n: 14, name: 'Selective catalytic reduction (SCR)', short: 'SCR', sys: 'scr',
    what: 'Copper or iron zeolite (or vanadium) catalyst bricks where ammonia reduces NOx to plain nitrogen and water. It removes more than 95% of the NOx when warm.',
    how: [
      'The catalyst stores ammonia on its surface. NOx passing by reacts with the stored ammonia, so the ACM keeps a target amount on it, more when cool, less when hot.',
      'Standard SCR: 4NH3 + 4NO + O2 → 4N2 + 6H2O.',
      'Fast SCR: 2NH3 + NO + NO2 → 2N2 + 3H2O. With about half the NOx as NO2 it works much better below 250 °C, which is why the DOC making NO2 matters.',
      'Works from about 200 °C, best from 250 to 450 °C. A fast warm-up releases stored ammonia faster than it can react: that is ammonia slip.',
    ],
    check: 'Look at SCR efficiency (1 − outlet NOx ÷ inlet NOx) at a steady highway load once warm. Low efficiency: check DEF quality and dosed quantity first, then deposits, then the catalyst itself.',
    rx: ['std', 'fast', 'store'],
  },
  asc: {
    n: 15, name: 'Ammonia slip catalyst (ASC)', short: 'ASC', sys: 'scr',
    what: 'A short brick at the back of the SCR can with a precious-metal layer under an SCR layer. It burns any ammonia that got through the SCR so none leaves the tailpipe.',
    how: ['4NH3 + 3O2 → 2N2 + 6H2O.', 'Some of it goes the wrong way and makes N2O (a greenhouse gas) or even NOx, so the ACM still tries not to slip ammonia.', 'Needs about 250 °C to work.'],
    check: 'Not tested on its own. High outlet NOx that rises when DEF dose rises is ammonia getting past both SCR and ASC.',
    rx: ['asc', 'n2o'],
  },
  tScrOut: {
    n: 16, name: 'SCR outlet temperature sensor', short: 'EGT 5 · SCR out', sys: 'sensor',
    what: 'Measures exhaust leaving the SCR can. Used for SCR temperature modelling and the high exhaust temperature (HEST) lamp.',
    how: ['J1939 SPN 4363.'],
    check: 'Compare with SCR inlet: close once both are steady.',
  },
  noxOut: {
    n: 17, name: 'Outlet NOx sensor', short: 'NOx out', sys: 'sensor',
    what: 'The same kind of smart sensor as the inlet one, after the SCR and ASC. Its reading is what the truck is putting out, and the ACM uses it to adapt dosing and to judge SCR efficiency.',
    how: [
      'It cannot tell ammonia from NOx: ammonia is oxidised to NO on its hot cell and read as NOx. Overdosing therefore looks like low SCR efficiency.',
      'J1939 SPN 3226 (aftertreatment 1 outlet NOx).',
    ],
    check: 'If outlet NOx goes up when you add DEF, the extra is ammonia, not NOx: look for overdosing or an inlet sensor reading high.',
  },
  acm: {
    n: 18, name: 'Aftertreatment control module (ACM)', short: 'ACM', sys: 'control',
    what: 'The module that runs all of this: it reads every sensor, doses DEF, decides when to regen, sets the dash lamps and logs the codes. On some engines this is part of the engine ECM.',
    how: [
      'Estimates soot from differential pressure and from a running soot model, and starts an active regen when it gets high enough and the duty allows it.',
      'Holds an ammonia storage target on the SCR and doses for the inlet NOx, trimmed by the outlet sensor.',
      'Lamps: DPF (soot high, drive at highway speed or do a parked regen), HEST (exhaust hot, keep clear of the tailpipe), DEF level, and the MIL for emission faults.',
    ],
    check: 'Start with the codes and freeze frame, then live data: temperatures, delta-P, soot load, NOx in and out, DEF dosing. Most aftertreatment faults show up as one reading that does not fit the others.',
  },
  tailpipe: {
    n: 19, name: 'Tailpipe', sys: 'engine',
    what: 'What comes out when everything works: nitrogen, oxygen, water vapour and CO2, with a few ppm of NOx and almost no soot. A clean stack should look clear.',
    how: ['Black soot on the tailpipe of a DPF truck means the filter is cracked or bypassed.', 'White smoke during a regen is unburned fuel (DOC not lit off) or DEF; steam on a cold morning is just water.'],
    check: 'Wipe the inside of the stack with a clean white rag. A sooty rag on a DPF-equipped truck is a failed filter.',
  },
};

export const ORDER = Object.keys(PARTS).sort((a, b) => PARTS[a].n - PARTS[b].n);

/** Particles drawn in the flow, their names and colours. */
export const SPECIES = {
  gas: { name: 'Exhaust gas (N₂, O₂, CO₂, H₂O)', col: '#4d4d4d' },
  no: { name: 'NO', col: '#ff3b30' },
  no2: { name: 'NO₂', col: '#ff7a70' },
  co: { name: 'CO', col: '#ffb020' },
  hc: { name: 'HC (fuel)', col: '#ffd27a' },
  pm: { name: 'Soot (PM)', col: '#9a9a9a' },
  nh3: { name: 'NH₃ (from DEF)', col: '#a78bfa' },
  urea: { name: 'Urea droplet', col: '#e6e6e6' },
  co2: { name: 'CO₂ made here', col: '#cccccc' },
  h2o: { name: 'H₂O made here', col: '#4ea4ff' },
  n2: { name: 'N₂ made here', col: '#3fd47f' },
} as const;
export type Species = keyof typeof SPECIES;
