// Powertrain (ASE Drive Train): clutches, manual transmissions, automated and automatic transmissions, driveshafts and U-joints,
// drive axles. Organized on the ASE Drive Train test and the Inspection/Maintenance drive train sub-areas
// (DT-A General, DT-B Clutch, DT-C Transmission, DT-D Driveshaft and Universal Joints, DT-E Drive Axles).
import type { Lesson } from './types';

export const DRIVETRAIN: Lesson[] = [
  {
    id: 'dt-clutch',
    area: 'drivetrain',
    task: 'Drive Train · B. Clutch',
    title: 'Clutches and clutch brakes',
    summary: 'The heavy-duty clutch connects a big diesel to the transmission. This lesson covers construction, push and pull types, adjustment, the clutch brake and failure analysis.',
    objectives: [
      'Identify clutch components: flywheel, intermediate plate, driven discs, pressure plate, release bearing and clutch brake.',
      'Explain pull-type and push-type clutches and manual and self-adjusting designs.',
      'Check free pedal, release bearing travel and clutch brake engagement against typical specs.',
      'Diagnose slipping, dragging, chatter and hard shifting from the start.',
    ],
    sections: [
      {
        h: 'Construction',
        fig: 'clutch-pack',
        p: [
          'Most Class 8 manual-transmission trucks use a two-plate (two driven disc) 15.5 in dry clutch. From the engine back: the flywheel (flat or pot type), the first driven disc, an intermediate plate, the second driven disc, and the pressure plate in the clutch cover with springs (coil or diaphragm). The driven discs are splined to the transmission input shaft; their facings are organic or ceramic buttons, and many discs have dampers (springs in the hub) to soak up torsional vibration. A pilot bearing in the flywheel or crankshaft supports the input shaft nose.',
          'On a pull-type clutch the release bearing is attached to the clutch and pulled toward the transmission to disengage. On a push-type clutch (common in medium duty) the bearing pushes on release levers or a diaphragm. Linkage is mechanical or hydraulic; many current clutches are self-adjusting, taking up facing wear automatically, but the external linkage still needs setting.',
        ],
      },
      {
        h: 'Adjustment and the clutch brake',
        p: [
          'Free pedal is the travel before the release fork contacts the bearing; it ensures the bearing is not riding on the clutch (which would let it slip and wear the bearing). On many pull-type heavy-duty clutches the typical settings are about 1/2–9/16 in of release bearing travel (bearing to clutch brake gap) and about 1.5–2 in of free pedal, but always use the clutch maker\'s values. As a manually adjusted clutch wears, free pedal decreases; it is adjusted internally (adjusting ring) to restore release travel, and then the linkage to restore free pedal.',
          'The clutch brake is a friction disc on the input shaft between the release bearing and the transmission. Pressing the pedal all the way to the floor squeezes it and stops the input shaft so the driver can shift into first or reverse from a stop without grinding. It should engage only in the last 1/2–1 in of pedal travel and must never be used for upshifts while moving; doing that destroys it and can damage the bearing.',
        ],
      },
      {
        h: 'Diagnosis',
        p: [
          'Slipping (engine rpm rises but road speed does not, especially on grades) comes from no free pedal, worn facings, oil-soaked facings (rear main seal or input shaft seal leak), or weak springs. Drag (hard to shift into gear from a stop) comes from too much free pedal, a warped disc, a binding disc on the input splines, a failed pilot bearing or a worn clutch brake. Chatter on engagement comes from oil on the facings, worn engine or transmission mounts, driveline angle problems, or uneven flywheel and pressure plate surfaces.',
          'When replacing a clutch, resurface or replace the flywheel, replace the pilot bearing, check flywheel housing face and bore runout with a dial indicator, check flywheel face runout, and use an alignment tool. Inspect the old parts: heat cracks and blue spots point to slipping or driver abuse; broken damper springs point to lugging or driveline vibration.',
        ],
      },
    ],
    specs: [
      { item: 'Common Class 8 clutch', value: '15.5 in, two-plate, dry' },
      { item: 'Release bearing travel (typical pull-type)', value: '≈ 1/2–9/16 in', note: 'Clutch maker spec rules.' },
      { item: 'Free pedal (typical)', value: '≈ 1.5–2 in' },
      { item: 'Clutch brake engagement', value: 'last ≈ 1/2–1 in of pedal travel' },
    ],
    procedures: [
      {
        id: 'clutch-check',
        title: 'Check clutch adjustment (manual-adjust pull-type)',
        purpose: 'Verify release travel, free pedal and clutch brake squeeze.',
        tools: ['Ruler or gauge set', 'Feeler gauge or clutch gauge', 'Inspection cover access'],
        steps: [
          { text: 'Chock wheels, engine off. Remove the clutch inspection cover.' },
          { text: 'Measure the gap between the release bearing and the clutch brake (release travel). If it is below spec, adjust the internal clutch adjusting ring (on manual-adjust clutches) as the maker directs.' },
          { text: 'Measure free pedal at the pedal pad: the travel before resistance increases. Adjust the external linkage to spec.' },
          { text: 'Check clutch brake squeeze: insert a 0.010 in feeler gauge between the bearing and clutch brake, depress the pedal; the gauge should be clamped about 1/2–1 in before the pedal reaches the floor.' },
          { text: 'Lubricate the release bearing and cross-shaft as directed; reinstall the cover.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Clutch slips under load', causes: ['No free pedal', 'Worn or oil-soaked facings', 'Weak pressure springs'], checks: ['Free pedal', 'Look for oil leaks (rear main, input seal)', 'Inspect clutch'] },
      { symptom: 'Grinds going into first at a stop', causes: ['Clutch brake worn or not engaging', 'Too much free pedal (incomplete release)', 'Disc binding on splines'], checks: ['Clutch brake squeeze', 'Release travel', 'Input shaft splines'] },
      { symptom: 'Chatter when starting off', causes: ['Oil on facings', 'Worn mounts', 'Driveline angles'], checks: ['Mounts', 'Driveshaft angles', 'Inspect discs'] },
    ],
    terms: [
      { term: 'Free pedal', def: 'Pedal travel before the release mechanism begins to move the bearing.' },
      { term: 'Clutch brake', def: 'Friction disc that stops the input shaft for shifting into gear from a stop.' },
      { term: 'Pull-type clutch', def: 'Release bearing pulls toward the transmission to disengage the clutch.' },
      { term: 'Intermediate plate', def: 'Plate between the two driven discs of a two-plate clutch.' },
    ],
    quiz: [
      { q: 'The clutch brake is used to:', choices: ['Slow the truck', 'Stop the input shaft for shifting into gear from a stop', 'Help upshifting while moving', 'Lock the driveshaft when parked'], answer: 1, why: 'It stops the input shaft only when stationary; using it for upshifts damages it.' },
      { q: 'Too little free pedal on a heavy-duty clutch causes:', choices: ['Drag', 'Slipping', 'Chatter', 'Pilot bearing noise'], answer: 1, why: 'The bearing rides on the clutch, reducing clamp load.' },
      { q: 'Oil on clutch facings usually comes from:', choices: ['Transmission over-fill only', 'Rear main or input shaft seal leaks', 'Coolant', 'The clutch brake'], answer: 1, why: 'Engine rear main seal and transmission input seal leaks are the common sources.' },
      { q: 'Most Class 8 manual clutches are:', choices: ['Single-plate 12 in', 'Two-plate 15.5 in', 'Wet multi-plate', 'Cone clutches'], answer: 1, why: '15.5 in two-plate dry clutches are the standard.' },
    ],
    sources: ['oem-pub', 'tmc-rp', 'ase-el-truck'],
    sim: [{ label: 'Powertrain simulator', href: '#drive' }],
  },
  {
    id: 'dt-manual',
    area: 'drivetrain',
    task: 'Drive Train · C. Transmission',
    title: 'Manual transmissions',
    summary: 'How twin-countershaft range and splitter transmissions multiply torque, how the air shift system works, and how to service and diagnose them.',
    objectives: [
      'Explain gear ratio, torque multiplication and overdrive.',
      'Describe twin-countershaft construction and why countershaft timing matters.',
      'Explain range (high/low) and splitter (deep reduction or overdrive) air shifting.',
      'Service lubrication and diagnose jumping out of gear, hard shifting and noise.',
    ],
    sections: [
      {
        h: 'Gearing basics',
        p: [
          'Gear ratio = driven gear teeth ÷ driving gear teeth. A 3:1 ratio turns the output once for every three turns of the input, multiplying torque by three (minus small losses) and dividing speed by three. Direct drive is 1:1; overdrive is less than 1:1 (output faster than input). Total ratio through the driveline = transmission ratio × axle ratio. Trucks need many ratios because a diesel has a narrow useful speed range and a loaded truck has a huge range of road loads.',
        ],
      },
      {
        h: 'Twin countershaft design',
        p: [
          'Most North American heavy manual transmissions (such as the Eaton Fuller family) use two countershafts on either side of the mainshaft. The load is split between them, so the gears can be narrower and the case shorter. The mainshaft gears float and are engaged by sliding clutches (dog clutches) rather than synchronizers; the driver matches speeds by double clutching or by timing the shift, which is why these are called non-synchronized.',
          'Because both countershafts drive the same mainshaft gears, they must be timed at assembly: marked teeth on the countershaft drive gears are aligned with marked teeth on the input gear. Mistiming makes the gears bind and the transmission cannot be assembled or will be damaged.',
          'A 10-speed has five ratios in the front section and a two-speed range section (low and high) at the back. 13- and 18-speed transmissions add a splitter that divides ratios (high range only on 13-speeds; both ranges on 18-speeds). Range and splitter are shifted by air cylinders controlled from the shift knob through an air filter/regulator (about 55–60 psi on many models) and slave valve. The range shift is preselected and completes when the lever passes through neutral, and interlocks prevent a range shift while a front-box gear is engaged.',
        ],
      },
      {
        h: 'Service and diagnosis',
        p: [
          'Check lubricant at the fill plug with the truck level: the oil must be level with the bottom of the fill hole. Use the lubricant the maker specifies (many current transmissions specify synthetic transmission oil with extended drain intervals). Overfilling causes foaming and heat; underfilling destroys bearings. Transmission oil temperature should not run continuously above the maker\'s limit (often about 250 °F); add a cooler if it does.',
          'Jumping out of gear is caused by worn sliding clutch teeth (tapered from partial engagement), worn shift forks, weak detent springs, or by driveline problems such as excessive angle or a heavy shift lever extension whipping. Slipping out of range points to air system problems (low regulated pressure, leaking range cylinder seals) or worn range synchronizers. Gear noise in all gears points to bearings or lubricant; noise in one gear points to that gear set.',
        ],
      },
    ],
    specs: [
      { item: 'Gear ratio', value: 'driven teeth ÷ driving teeth' },
      { item: 'Overall ratio', value: 'transmission ratio × axle ratio' },
      { item: 'Range/splitter air supply (typical)', value: '≈ 55–60 psi regulated', note: 'Model-specific.' },
      { item: 'Oil level', value: 'even with bottom of fill hole, truck level' },
    ],
    procedures: [],
    faults: [
      { symptom: 'Jumps out of gear under load', causes: ['Worn/tapered sliding clutch teeth', 'Weak detent springs', 'Worn shift fork'], checks: ['Inspect shift bar housing', 'Driveline angles', 'Engine and transmission mounts'] },
      { symptom: 'Slow or no range shift', causes: ['Low air pressure to transmission', 'Leaking range cylinder O-rings', 'Clogged filter/regulator', 'Slave valve fault'], checks: ['Gauge at regulator', 'Listen for leaks', 'Air line routing'] },
    ],
    terms: [
      { term: 'Countershaft timing', def: 'Aligning marked teeth so both countershafts mesh with the mainshaft gears in step.' },
      { term: 'Range section', def: 'Auxiliary gearbox giving low and high ranges.' },
      { term: 'Splitter', def: 'Auxiliary gearing that divides each ratio into two closer steps.' },
      { term: 'Sliding clutch', def: 'Dog clutch that locks a mainshaft gear to the mainshaft.' },
    ],
    quiz: [
      { q: 'A driving gear with 20 teeth meshes with a driven gear of 60 teeth. Ratio:', choices: ['0.33:1', '3:1', '20:1', '60:1'], answer: 1, why: '60 ÷ 20 = 3:1.' },
      { q: 'An overdrive ratio is:', choices: ['Greater than 1:1', 'Exactly 1:1', 'Less than 1:1', 'Any ratio in low range'], answer: 2, why: 'The output turns faster than the input.' },
      { q: 'Why must twin countershafts be timed?', choices: ['To set end play', 'So both mesh with the mainshaft gears in step', 'To match oil flow', 'To set clutch brake gap'], answer: 1, why: 'Mistimed countershafts bind against each other.' },
      { q: 'Transmission oil level should be:', choices: ['Two inches below fill plug', 'Even with the bottom of the fill hole', 'At the top of the case', 'Checked hot with engine running only'], answer: 1, why: 'With the truck level, fill to the bottom of the fill plug opening.' },
      { q: 'A truck slips out of high range under load. Check first:', choices: ['Clutch adjustment', 'Air supply and range cylinder', 'Axle oil', 'Engine timing'], answer: 1, why: 'Range shifts are air-operated; low air or leaks let it slip.' },
    ],
    sources: ['oem-pub', 'tmc-rp', 'ase-el-truck'],
    sim: [{ label: 'Powertrain simulator', href: '#drive' }],
  },
  {
    id: 'dt-automated',
    area: 'drivetrain',
    task: 'Drive Train · C. Transmission',
    title: 'Automated manual and automatic transmissions',
    summary: 'Most new Class 8 trucks use automated manual transmissions (AMTs), while vocational trucks and buses often use torque-converter automatics. This lesson covers how each works and is diagnosed.',
    objectives: [
      'Explain how an AMT uses a TCM, actuators and the engine ECM to shift a manual-type gearbox.',
      'Explain torque converter and planetary gear operation in a conventional automatic.',
      'Perform AMT clutch calibration and automatic transmission fluid level checks.',
      'Read and interpret transmission fault codes.',
    ],
    sections: [
      {
        h: 'Automated manual transmissions',
        fig: 'amt-layout',
        p: [
          'An AMT is a non-synchronized manual gearbox (often twin countershaft) with electronically controlled actuators for gear selection, range and splitter, and either an automatically actuated dry clutch or, in some designs, a centrifugal clutch. A transmission control module (TCM) chooses gears from vehicle speed, load, grade (sensed from torque and acceleration) and driver demand, and communicates with the engine ECM over J1939 to control engine speed for each shift, so the shift is synchronized without the driver. Many AMTs have an input shaft brake to slow the input shaft for upshifts.',
          'Because shifts are timed by the TCM, AMTs give consistent fuel economy regardless of driver skill. Maintenance items: clutch adjustment is automatic, but the clutch and the TCM may need recalibration after clutch replacement or component changes; actuator air or hydraulic supply must be clean and at the correct pressure; software updates fix shift quality complaints.',
        ],
      },
      {
        h: 'Torque converter automatics',
        p: [
          'A conventional automatic (such as Allison) uses a fluid torque converter to couple the engine to the transmission. The impeller (pump) is driven by the engine; it throws fluid into the turbine, which drives the transmission input; a stator between them redirects fluid back to the impeller, multiplying torque at low speed (stall). A lockup clutch locks the converter at cruising speed to eliminate slip. Planetary gear sets, each with a sun gear, carrier with planet pinions and ring gear, give the ratios when different members are held or driven by hydraulic clutch packs controlled by solenoids from the TCM.',
          'Checking fluid: follow the maker exactly. Many current automatics use an electronic oil level sensor read through the shift selector display; the cold and hot dipstick checks require a specific temperature, engine idle, level vehicle and neutral. Use the specified fluid (for example TES 295 or TES 668 approved fluid for Allison). Overheating and dirty fluid are the main causes of failure; a retarder adds heat and needs a properly working cooler.',
        ],
      },
      {
        h: 'Diagnosis',
        p: [
          'Start with codes from the TCM and engine, then check fluid level and condition, battery voltage (low voltage causes erratic shifting), and air supply on AMTs. Use the OEM software to check actuator positions, clutch calibration values, and shift history. Many shift complaints come from wrong input data: a faulty output speed sensor, a bad accelerator pedal signal or a J1939 network problem can make the TCM shift poorly or go into a limp-home gear.',
        ],
      },
    ],
    specs: [
      { item: 'TCM ↔ ECM communication', value: 'J1939 (torque and speed control for shifts)' },
      { item: 'Torque converter torque multiplication', value: 'about 1.5–2.5:1 at stall (model-dependent)' },
    ],
    procedures: [],
    faults: [
      { symptom: 'AMT will not engage a gear / shows fault', causes: ['Low air supply to transmission', 'Low battery voltage', 'Actuator or position sensor fault', 'Clutch needs calibration'], checks: ['Air pressure', 'Battery voltage while cranking', 'TCM codes and actuator tests'] },
      { symptom: 'Automatic overheats', causes: ['Low or high fluid level', 'Retarder overuse', 'Cooler restriction', 'Converter not locking up'], checks: ['Fluid level per procedure', 'Cooler flow', 'Lockup command and slip'] },
    ],
    terms: [
      { term: 'AMT', def: 'Automated manual transmission.' },
      { term: 'TCM', def: 'Transmission control module.' },
      { term: 'Stator', def: 'Torque converter member that redirects fluid to multiply torque.' },
      { term: 'Planetary gear set', def: 'Sun gear, planet carrier and ring gear giving different ratios when members are held or driven.' },
      { term: 'Lockup clutch', def: 'Clutch that mechanically locks the torque converter to eliminate slip.' },
    ],
    quiz: [
      { q: 'In an AMT, the engine and TCM coordinate shifts over:', choices: ['J1708 only', 'J1939', 'The 7-way connector', 'A mechanical cable'], answer: 1, why: 'The TCM requests engine speed and torque over J1939.' },
      { q: 'In a torque converter, which component multiplies torque?', choices: ['Impeller', 'Turbine', 'Stator', 'Lockup clutch'], answer: 2, why: 'The stator redirects fluid to add to impeller force at low turbine speed.' },
      { q: 'Low battery voltage can cause an AMT to:', choices: ['Shift better', 'Shift erratically or not engage', 'Run cooler', 'Lock the clutch brake'], answer: 1, why: 'Actuators and modules need correct voltage.' },
      { q: 'An automatic\'s fluid level is checked:', choices: ['Any time, engine off', 'Following the maker\'s temperature and procedure', 'Only after draining', 'With the vehicle on a grade'], answer: 1, why: 'Fluid level changes with temperature; use the exact procedure.' },
    ],
    sources: ['oem-pub', 'sae-j1939', 'ase-el-truck'],
  },
  {
    id: 'dt-driveshaft',
    area: 'drivetrain',
    task: 'Drive Train · D. Driveshaft and Universal Joints',
    title: 'Driveshafts and universal joints',
    summary: 'Driveshafts carry torque from the transmission to the axles through changing angles. This lesson covers U-joints, phasing, working angles, slip joints, balance and lubrication.',
    objectives: [
      'Explain why U-joints cause speed fluctuation and how phasing and equal angles cancel it.',
      'Measure driveline working angles with an inclinometer.',
      'Lubricate U-joints and slip yokes correctly and inspect for wear.',
      'Diagnose driveline vibration.',
    ],
    sections: [
      {
        h: 'U-joints and angles',
        p: [
          'A cardan U-joint operating at an angle makes the output yoke speed up and slow down twice per revolution even though the input turns steadily. On a driveshaft with a joint at each end, this fluctuation is cancelled if the two yokes on the shaft are in phase (lined up in the same plane) and the working angles at the two ends are equal (or within about 1°). Out-of-phase yokes or unequal angles produce torsional vibration felt as a shake that changes with speed and load, and they wear joints, transmission and axle bearings.',
          'Working angles are kept small. A common guideline is that each joint\'s working angle should be at least about 1/2° (so the needle bearings rotate and are lubricated) and generally no more than about 3° on highway trucks, with the angles at each end of a shaft within 1° of each other; check the driveline maker\'s guidelines. Angles are measured with an inclinometer on the yokes and shaft with the truck at ride height and the suspension loaded.',
        ],
      },
      {
        h: 'Slip joints, balance and service',
        p: [
          'A splined slip yoke lets the driveshaft change length as the axle moves. The splines must be lubricated through their fitting and protected by a boot or seal. Driveshafts are balanced at the factory with weights; lost weights, dents, or mud buildup cause vibration at road speed. Center bearings support long two-piece shafts and must be mounted at the correct height to keep angles right.',
          'Lubricate U-joints until fresh grease purges from all four bearing cup seals. If one cup will not purge, move the shaft to change load on the trunnion and try again; never assume it is greased. Inspect for play by trying to move the shaft up and down and side to side at each joint; any movement means replacement. Reinstall a driveshaft in its original position and phase (mark it before removal).',
        ],
      },
    ],
    specs: [
      { item: 'Working angle guideline', value: 'about 1/2° minimum, ≤ about 3° (highway)', note: 'Driveline maker guidelines rule.' },
      { item: 'Angle at each end of a shaft', value: 'equal within about 1°' },
      { item: 'U-joint lubrication', value: 'purge fresh grease from all four seals' },
    ],
    procedures: [
      {
        id: 'driveline-angles',
        title: 'Measure driveline working angles',
        purpose: 'Find angle problems that cause vibration.',
        tools: ['Digital or magnetic inclinometer'],
        steps: [
          { text: 'Park on a level surface at normal ride height (air suspension aired up, loaded if possible).' },
          { text: 'Rotate the driveshaft so the yoke ears are vertical. Measure the angle of the transmission output yoke face (or the component), the driveshaft tube, and the axle input yoke.' },
          { text: 'Working angle at each joint = difference between the component angle and the shaft angle.' },
          { text: 'Compare the two working angles on the shaft; they should be nearly equal and within the guideline range. Correct with axle pinion angle shims, suspension adjustments or center bearing height.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Vibration that rises with road speed', causes: ['Driveshaft out of balance (lost weight, dent, mud)', 'Worn U-joint', 'Worn slip yoke'], checks: ['Inspect shaft', 'Check joint play', 'Balance shaft'] },
      { symptom: 'Vibration under load or at certain speeds that changes with throttle', causes: ['Unequal working angles', 'Out-of-phase yokes', 'Wrong pinion angle after suspension work'], checks: ['Measure angles', 'Check phasing marks'] },
    ],
    terms: [
      { term: 'Phasing', def: 'Alignment of the yokes at each end of a driveshaft in the same plane.' },
      { term: 'Working angle', def: 'The angle between two connected shafts at a U-joint.' },
      { term: 'Slip yoke', def: 'Splined joint that allows driveshaft length change.' },
      { term: 'Inclinometer', def: 'Tool that measures angle from level.' },
    ],
    quiz: [
      { q: 'Driveshaft yokes at each end should be:', choices: ['90° apart', 'In phase (same plane)', '45° apart', 'Random'], answer: 1, why: 'In-phase yokes allow the speed fluctuations to cancel.' },
      { q: 'When greasing a U-joint, you know it is done when:', choices: ['Grease shows at one seal', 'Fresh grease purges from all four seals', 'The gun gets hard to pump', 'After five pumps'], answer: 1, why: 'All four bearing cups must be flushed with new grease.' },
      { q: 'A very small (near 0°) working angle can cause:', choices: ['Perfect operation', 'Brinelling because the needle bearings do not rotate', 'Vibration at idle', 'Oil leaks'], answer: 1, why: 'Needles stay in one spot and dent the trunnion.' },
      { q: 'Driveline angles are measured with:', choices: ['A dial indicator', 'An inclinometer', 'A feeler gauge', 'A straightedge'], answer: 1, why: 'An inclinometer reads angle from level.' },
    ],
    sources: ['oem-pub', 'tmc-rp', 'ase-el-truck'],
    sim: [{ label: 'Powertrain simulator', href: '#drive' }],
  },
  {
    id: 'dt-axles',
    area: 'drivetrain',
    task: 'Drive Train · E. Drive Axles',
    title: 'Drive axles, differentials and power dividers',
    summary: 'Drive axles turn the driveline torque 90°, multiply it and split it between wheels and between tandem axles. This lesson covers differentials, interaxle differentials, locks, gear setup and lubrication.',
    objectives: [
      'Explain differential action and why it is needed in turns.',
      'Explain the interaxle (power divider) differential and its lockout on tandem axles.',
      'Describe ring and pinion setup: pinion depth, preload, backlash and contact pattern.',
      'Service axle lubricant and match tires on tandems.',
      'Diagnose axle noise and interaxle differential failures.',
    ],
    sections: [
      {
        h: 'Differentials',
        fig: 'differential',
        p: [
          'The pinion gear drives the ring gear, turning power 90° and providing the axle ratio (for example 2.47:1 to 4.11:1 for highway tractors; lower numbers in fast-cruise downsped trucks). The ring gear carries the differential case with side gears and spider (pinion) gears. In a turn the outer wheel must travel farther than the inner; the spider gears rotate on their cross to let the side gears turn at different speeds while sharing torque equally. The downside is that if one wheel loses traction, it spins and the other gets little torque, which is why driver-controlled differential locks (wheel differential locks) are fitted: they lock the two side gears together for traction at low speed only and must be disengaged on dry pavement and in turns.',
        ],
      },
      {
        h: 'Tandem axles and the interaxle differential',
        p: [
          'On a tandem drive the forward axle has an interaxle differential (power divider) that splits torque between the forward and rear axles and lets them turn at slightly different speeds (tire size differences, uneven road). An output shaft passes through to the rear axle. The driver can lock the interaxle differential (IAD lockout) for slippery conditions; it should be unlocked on good roads, and it must never be engaged while a wheel is spinning, which can break parts.',
          'Because the IAD constantly works if tires on the two axles are different sizes, tires on tandem drive axles should be matched: a common axle-maker guideline is within 1/8 in of rolling radius or 3/4 in of rolling circumference. Mismatched tires or running with the lockout engaged on dry roads overheats and wears the IAD. Interaxle differential failures often show as a spinout of the IAD from one axle spinning on ice.',
        ],
      },
      {
        h: 'Gear setup and lubrication',
        p: [
          'When a carrier is rebuilt, the pinion bearing preload is set (by rolling torque), the pinion depth is set with shims so the gears mesh at the right position, the differential bearing preload is set, and the ring gear backlash is set (commonly in the 0.008–0.018 in range, per the maker). The tooth contact pattern is checked with marking compound: the pattern should be centered on the tooth, slightly toward the toe, on both drive and coast sides. Ring gear runout is also checked.',
          'Fill axles to the bottom of the fill hole with the specified gear oil (GL-5, often synthetic 75W-90 or 80W-140 with extended drains). Check that axle housing breathers are clear: a plugged breather pressurizes the housing and pushes oil past seals onto brake linings. After a rebuild, run the axle unloaded first so the gears can break in.',
        ],
      },
    ],
    specs: [
      { item: 'Highway tractor axle ratios', value: 'about 2.47–4.11:1' },
      { item: 'Ring gear backlash (typical range)', value: '≈ 0.008–0.018 in', note: 'Maker spec rules.' },
      { item: 'Tandem tire match (common guideline)', value: '≤ 1/8 in rolling radius or ≤ 3/4 in circumference' },
      { item: 'Axle lubricant', value: 'API GL-5, level to bottom of fill hole' },
    ],
    procedures: [
      {
        id: 'contact-pattern',
        title: 'Check ring and pinion tooth contact',
        purpose: 'Verify correct gear mesh after setup.',
        tools: ['Gear marking compound', 'Brush', 'Pry bar or wrench to rotate'],
        steps: [
          { text: 'Set bearing preloads and backlash to spec first.' },
          { text: 'Paint about a dozen ring gear teeth on both sides with marking compound.' },
          { text: 'Rotate the ring gear in both directions under light drag (resistance applied).' },
          { text: 'Read the pattern. A pattern high on the tooth (toward the top land) means pinion too far out (add depth); low near the root means too deep. Adjust pinion depth first, then reset backlash, and recheck.' },
        ],
      },
    ],
    faults: [
      { symptom: 'Whine that changes on drive and coast', causes: ['Gear set wear or incorrect setup', 'Low lubricant'], checks: ['Oil level and condition', 'Backlash and pattern'] },
      { symptom: 'Rumble or growl constant with speed', causes: ['Bearing wear (pinion, differential, wheel)'], checks: ['Raise and spin', 'Oil analysis for metal'] },
      { symptom: 'Repeated interaxle differential failures', causes: ['Mismatched tires', 'IAD lockout used on dry roads', 'Spinouts on ice'], checks: ['Measure tire rolling circumference', 'Driver training'] },
    ],
    terms: [
      { term: 'Spider gears', def: 'Differential pinion gears on the cross that allow side gears to turn at different speeds.' },
      { term: 'Interaxle differential (IAD)', def: 'Differential in the forward tandem axle that divides power between the two drive axles.' },
      { term: 'Backlash', def: 'Free play between ring gear and pinion teeth.' },
      { term: 'Pinion depth', def: 'Position of the pinion relative to the ring gear centerline, set with shims.' },
    ],
    quiz: [
      { q: 'Why do differentials let wheels turn at different speeds?', choices: ['For better fuel economy', 'The outer wheel travels farther in a turn', 'To reduce tire pressure', 'To allow braking'], answer: 1, why: 'Without differential action tires would scrub in turns.' },
      { q: 'The interaxle differential lockout should be engaged:', choices: ['At all times', 'On slippery roads, not while a wheel is spinning', 'Only at highway speed', 'When turning on dry pavement'], answer: 1, why: 'Engage it before traction is lost; never while spinning.' },
      { q: 'Mismatched tire sizes on a tandem drive mainly damage:', choices: ['The transmission', 'The interaxle differential', 'The clutch', 'The steering gear'], answer: 1, why: 'The IAD works constantly to make up the difference.' },
      { q: 'A tooth contact pattern near the top land of the ring gear teeth means:', choices: ['Pinion too deep', 'Pinion too far out (needs more depth)', 'Too much backlash only', 'Perfect'], answer: 1, why: 'High contact indicates the pinion needs to move toward the ring gear centerline.' },
      { q: 'A plugged axle housing breather can cause:', choices: ['Low oil temperature', 'Oil pushed past seals onto brake linings', 'Better lubrication', 'IAD lockout'], answer: 1, why: 'Housing pressure forces oil out at the seals.' },
    ],
    sources: ['oem-pub', 'tmc-rp', 'ase-el-truck'],
    sim: [{ label: 'Powertrain simulator', href: '#drive' }],
  },
];
