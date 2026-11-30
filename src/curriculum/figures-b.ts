// Second set of course diagrams: engine, brakes and chassis, powertrain, electrical and HVAC. Original simplified
// schematics drawn for this course (not traced from any publication). Numbers shown are typical values the
// lessons cite; the maker's spec always wins.
import {
  AMBER, COLD, COLD_TINT, FILL, FILL2, GREEN, HOT, HOT_TINT, INK, LINE, MUTED,
  box, circ, label, line, path, rect, spring, svg, title,
} from './fig-kit';

// ---------- Engine ----------

function strokePanel(x0: number, name: string, pistonY: number, inOpen: boolean, exOpen: boolean, extra: string, note: string, c: string): string {
  const cx = x0 + 85;
  const parts = [
    title(cx, 18, name, c),
    line(`M${x0 + 35} 60 V210 M${x0 + 135} 60 V210`, LINE, 3),
    line(`M${x0 + 35} 60 H${x0 + 70} M${x0 + 100} 60 H${x0 + 135}`, LINE, 3),
    rect(x0 + 38, pistonY, 94, 34, INK, FILL2),
    line(`M${cx} ${pistonY + 34} L${cx + 10} 232`, MUTED, 3),
    // intake valve (left) and exhaust valve (right)
    line(inOpen ? `M${x0 + 64} 72 h-14 M${x0 + 57} 72 V34` : `M${x0 + 70} 60 h-20 M${x0 + 60} 60 V34`, inOpen ? COLD : LINE, 3),
    line(exOpen ? `M${x0 + 106} 72 h14 M${x0 + 113} 72 V34` : `M${x0 + 100} 60 h20 M${x0 + 110} 60 V34`, exOpen ? MUTED : LINE, 3),
    label(x0 + 48, 30, 'in', COLD), label(x0 + 122, 30, 'ex', MUTED),
    extra,
    label(cx, 250, note, MUTED),
  ];
  return parts.join('');
}

const FOUR_STROKE = svg(720, 262, [
  strokePanel(0, '1 INTAKE', 170, true, false, path('M48 44 L72 90', COLD) + path('M85 150 V200', MUTED), 'piston down, air in', COLD),
  strokePanel(180, '2 COMPRESSION', 70, false, false, path('M265 200 V150', MUTED) + label(265, 125, '≈ 15–18 : 1', AMBER), 'air heats to ~1,000 °F', AMBER),
  strokePanel(360, '3 POWER', 170, false, false, line('M445 60 V76', AMBER, 4) + line('M445 76 l-18 26 M445 76 l0 30 M445 76 l18 26', AMBER, 1.5) + label(445, 130, 'fuel injected, ignites', HOT), 'gas pushes piston down', HOT),
  strokePanel(540, '4 EXHAUST', 70, false, true, path('M650 56 L676 26', MUTED) + path('M625 200 V150', MUTED), 'piston up, gas out', INK),
].join(''), [COLD, MUTED, AMBER]);

const TURBO = svg(760, 300, [
  box({ x: 10, y: 30, w: 110, h: 46, t: 'Air filter', s: 'restriction gauge', c: COLD }),
  box({ x: 150, y: 30, w: 110, h: 46, t: 'Compressor', s: 'turbo cold side', c: COLD }),
  box({ x: 290, y: 30, w: 130, h: 46, t: 'Charge air cooler', s: 'cools boost air', c: COLD }),
  box({ x: 450, y: 30, w: 120, h: 46, t: 'Intake manifold', s: 'boost sensor', c: COLD }),
  box({ x: 600, y: 100, w: 150, h: 60, t: 'Cylinders', s: 'combustion' }),
  box({ x: 450, y: 210, w: 120, h: 46, t: 'Exhaust manifold', s: 'hot gas', c: HOT }),
  box({ x: 150, y: 210, w: 110, h: 46, t: 'Turbine', s: 'VGT or wastegate', c: HOT }),
  box({ x: 10, y: 210, w: 110, h: 46, t: 'Aftertreatment', s: 'DOC · DPF · SCR', c: HOT }),
  box({ x: 290, y: 120, w: 130, h: 46, t: 'EGR cooler + valve', s: 'ECM controlled', c: AMBER }),
  path('M120 53 H146', COLD), path('M260 53 H286', COLD), path('M420 53 H446', COLD), path('M570 53 H675 V96', COLD),
  path('M675 160 V233 H574', HOT), path('M450 233 H264', HOT), path('M150 233 H124', HOT),
  line('M205 76 V210', LINE, 3, true), label(212, 150, 'common shaft', MUTED, 'start'),
  path('M500 210 V170 H424', AMBER), path('M355 120 V100 H500 V80', AMBER),
  label(470, 190, 'some exhaust recirculated', AMBER, 'end'),
  label(380, 290, 'Blue: fresh air · Red: exhaust · Amber: EGR', MUTED),
].join(''), [COLD, HOT, AMBER]);

function curve(pts: [number, number][]): string {
  return pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ');
}
const ENGINE_BRAKE = (() => {
  const x0 = 70, y0 = 220, w = 600, h = 170;
  const X = (deg: number) => x0 + ((deg + 180) / 360) * w; // -180..180
  const bell = (deg: number) => y0 - h * Math.exp(-((deg / 55) ** 2));
  const normal: [number, number][] = [];
  const braked: [number, number][] = [];
  for (let d = -180; d <= 180; d += 6) {
    normal.push([X(d), bell(d)]);
    const v = d < -8 ? bell(d) : d < 6 ? bell(-8) + (y0 - bell(-8)) * ((d + 8) / 14) : y0 - 6;
    braked.push([X(d), v]);
  }
  return svg(720, 270, [
    line(`M${x0} ${y0} H${x0 + w} M${x0} ${y0} V${y0 - h - 20}`, LINE, 1.5),
    label(X(0), y0 + 16, 'TDC'), label(X(-180), y0 + 16, 'BDC'), label(X(180), y0 + 16, 'BDC'),
    label(X(-90), y0 + 32, 'compression stroke'), label(X(90), y0 + 32, 'power stroke'),
    label(x0 - 8, y0 - h, 'cylinder', MUTED, 'end'), label(x0 - 8, y0 - h + 13, 'pressure', MUTED, 'end'),
    line(curve(normal), LINE, 2, true),
    line(curve(braked) + ` L${X(180)} ${y0} L${X(-180)} ${y0} Z`, AMBER, 2.5, false, '#2a1d05'),
    label(X(50), bell(50) - 14, 'brake off: gas pushes piston back down', MUTED, 'start'),
    label(X(-8) - 6, bell(-8) - 10, 'exhaust valve opened', AMBER, 'end'),
    label(X(-8) - 6, bell(-8) + 4, 'near TDC: pressure released', AMBER, 'end'),
    label(X(70), y0 - 18, 'brake on: work absorbed', AMBER, 'start'),
  ].join(''), [AMBER]);
})();

const COMMON_RAIL = svg(760, 300, [
  box({ x: 10, y: 120, w: 90, h: 46, t: 'Tank', c: COLD }),
  box({ x: 125, y: 120, w: 120, h: 46, t: 'Lift pump', s: '+ filters, water sep.', c: COLD }),
  box({ x: 270, y: 120, w: 130, h: 46, t: 'High-pressure pump', s: 'inlet metering valve', c: AMBER }),
  rect(430, 128, 310, 30, HOT, HOT_TINT, 2), label(585, 147, 'RAIL  up to ≈ 2,500 bar', INK, 'middle', 12),
  ...[0, 1, 2, 3, 4, 5].map((i) => box({ x: 440 + i * 50, y: 210, w: 40, h: 40, t: `${i + 1}`, c: HOT }) + path(`M${460 + i * 50} 158 V206`, HOT)),
  label(590, 270, 'injectors (solenoid or piezo)', MUTED),
  box({ x: 270, y: 20, w: 130, h: 46, t: 'ECM', s: 'maps · sensors', c: COLD }),
  rect(680, 108, 40, 14, AMBER, FILL), label(700, 100, 'pressure sensor', AMBER),
  rect(436, 108, 40, 14, AMBER, FILL), label(456, 100, 'relief valve', AMBER),
  path('M100 143 H121', COLD), path('M245 143 H266', COLD), path('M400 143 H426', HOT),
  path('M400 43 H745 V115 H724', COLD, true), path('M335 66 V116', COLD, true), path('M560 66 V124', COLD, true),
  label(600, 38, 'data: rail pressure in, commands out', COLD),
  path('M440 220 H420 V280 H55 V170', LINE, true), label(250, 276, 'injector and relief returns', MUTED),
].join(''), [COLD, HOT, AMBER, LINE]);

const VALVE_LASH = svg(720, 260, [
  circ(300, 80, 12, INK), label(300, 60, 'rocker shaft (pivot)'),
  line('M150 80 H450', INK, 8),
  rect(160, 50, 20, 34, AMBER, FILL), label(150, 40, 'adjusting screw + locknut', AMBER, 'start'),
  line('M170 92 V235', MUTED, 6), label(180, 200, 'pushrod', MUTED, 'start'),
  rect(380, 106, 100, 12, LINE, FILL2), label(490, 116, 'crosshead (bridge)', MUTED, 'start'),
  line('M398 118 V230 M462 118 V230', INK, 5),
  spring(380, 150, 70, true, MUTED, 5, 8), spring(480, 150, 70, true, MUTED, 5, 8),
  rect(420, 88, 34, 6, AMBER, AMBER), label(470, 96, 'feeler gauge', AMBER, 'start'),
  label(430, 250, 'valves (closed)', MUTED),
  label(520, 160, 'Check on the base circle:', INK, 'start', 11.5),
  label(520, 176, 'cam lobe away from the lifter,', MUTED, 'start'),
  label(520, 190, 'valve fully closed.', MUTED, 'start'),
  label(520, 210, 'Gauge should slide with a light', MUTED, 'start'),
  label(520, 224, 'drag. Tighten the locknut', MUTED, 'start'),
  label(520, 238, 'and recheck.', MUTED, 'start'),
].join(''), [AMBER]);

const TORQUE_SEQ = (() => {
  const cols = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  const order: number[] = [];
  // centre-out alternating sequence for an 18-bolt head (2 rows of 9)
  const seqCols = [4, 3, 5, 2, 6, 1, 7, 0, 8];
  const pos: Record<string, number> = {};
  let n = 1;
  seqCols.forEach((c, i) => {
    const rows = i % 2 === 0 ? [0, 1] : [1, 0];
    rows.forEach((r) => { pos[`${r}-${c}`] = n++; });
  });
  const parts = [rect(40, 40, 640, 150, LINE, FILL, 2)];
  [0, 1, 2, 3, 4, 5].forEach((i) => parts.push(circ(110 + i * 100, 115, 34, LINE, 'none', 1.5)));
  cols.forEach((c) => [0, 1].forEach((r) => {
    const x = 70 + c * 72.5, y = r ? 172 : 58, k = pos[`${r}-${c}`];
    order.push(k);
    parts.push(circ(x, y, 11, k <= 4 ? AMBER : INK, FILL, 1.5), label(x, y + 4, String(k), k <= 4 ? AMBER : INK, 'middle', 10.5));
  }));
  parts.push(label(360, 222, 'Tighten from the centre outward, in steps: snug all, torque all, then angle all.', MUTED));
  parts.push(label(360, 240, 'Pattern is an example. Use the maker\'s sequence, values and bolt reuse rules.', AMBER));
  parts.push(label(360, 26, 'cylinder head, 6 cylinders, 18 bolts', MUTED));
  return svg(720, 252, parts.join(''), [AMBER]);
})();

const BORE = svg(720, 260, [
  title(170, 20, 'SIDE VIEW: three heights'),
  rect(90, 40, 160, 190, LINE, FILL, 2),
  ...[[70, 'A  top (ring reversal)'], [135, 'B  middle'], [200, 'C  bottom (below ring travel)']].map(([y, t]) =>
    line(`M90 ${y} H250`, AMBER, 1.5, true) + label(262, (y as number) + 4, t as string, AMBER, 'start')),
  title(560, 20, 'TOP VIEW: two directions'),
  circ(560, 130, 80, LINE, FILL, 2),
  path('M480 130 H636', GREEN), path('M640 130 H484', GREEN), label(560, 122, 'thrust (across crank)', GREEN),
  path('M560 50 V206', COLD), path('M560 210 V54', COLD), label(568, 70, 'axial (along crank)', COLD, 'start'),
  label(360, 248, 'Taper = A − C (same direction).   Out-of-round = thrust − axial (same height).   Compare with spec.', INK),
].join(''), [GREEN, COLD]);

const OIL_ANALYSIS = (() => {
  const rows: [string, string, string, string][] = [
    ['Fe', 'Iron', 'liners, gears, crank, cam, rocker parts', AMBER],
    ['Cr', 'Chromium', 'piston rings', AMBER],
    ['Al', 'Aluminum', 'pistons, some bearings, turbo (with Si: dirt)', AMBER],
    ['Cu', 'Copper', 'bushings, bearings, oil cooler core', AMBER],
    ['Pb', 'Lead', 'bearing overlays', AMBER],
    ['Si', 'Silicon', 'dirt entering through the intake', HOT],
    ['Na K', 'Sodium, potassium', 'coolant additives: coolant leak', HOT],
    ['', 'Fuel, soot, viscosity, TBN', 'oil condition: dilution, combustion, oil life', COLD],
  ];
  const parts = rows.map(([sym, name, src, c], i) => {
    const y = 20 + i * 29;
    return rect(20, y, 64, 22, c, FILL, 1.5) + label(52, y + 15, sym || '—', c, 'middle', 12)
      + label(100, y + 15, name, INK, 'start', 11.5) + label(260, y + 15, src, MUTED, 'start', 11);
  });
  parts.push(rect(20, 258, 12, 12, AMBER, FILL) + label(38, 268, 'wear metal', MUTED, 'start'));
  parts.push(rect(130, 258, 12, 12, HOT, FILL) + label(148, 268, 'contaminant', MUTED, 'start'));
  parts.push(rect(250, 258, 12, 12, COLD, FILL) + label(268, 268, 'oil condition', MUTED, 'start'));
  return svg(720, 280, parts.join(''), []);
})();

// ---------- Brakes and chassis ----------

const SCAM = svg(720, 270, [
  title(170, 18, 'CHAMBER, PUSHROD AND SLACK ADJUSTER'),
  rect(20, 60, 100, 80, COLD, FILL, 2), label(70, 98, 'service', INK, 'middle', 12), label(70, 112, 'chamber', INK, 'middle', 12),
  path('M70 26 V56', COLD), label(80, 40, 'air in', COLD, 'start'),
  line('M120 100 H250', INK, 4), circ(255, 100, 6, INK),
  line('M255 100 L300 195', INK, 10), label(300, 150, 'slack adjuster', INK, 'start'),
  circ(300, 200, 15, INK, FILL2), label(300, 236, 'camshaft (end view)'),
  path('M332 182 A34 34 0 0 1 322 228', AMBER),
  line('M150 86 V114', GREEN, 2), line('M205 86 V114', GREEN, 2),
  label(150, 130, 'released', GREEN), label(205, 80, 'applied', GREEN),
  path('M155 150 H200', GREEN), label(177, 166, 'applied stroke', GREEN),
  title(560, 18, 'INSIDE THE DRUM'),
  circ(560, 135, 100, LINE, 'none', 4),
  line('M552 58 A78 78 0 0 0 552 212', INK, 9), line('M568 58 A78 78 0 0 1 568 212', INK, 9),
  line('M548 70 A66 66 0 0 0 548 200', AMBER, 3), line('M572 70 A66 66 0 0 1 572 200', AMBER, 3),
  circ(560, 50, 7, INK), label(600, 48, 'anchor pin', MUTED, 'start'),
  line('M548 222 C540 210 580 230 572 216', AMBER, 5), label(560, 252, 'S-cam turns and spreads the shoes', AMBER),
  spring(536, 186, 48, false, MUTED, 4, 5), label(560, 176, 'return spring'),
  label(470, 135, 'lining', AMBER, 'end'), label(672, 135, 'drum', MUTED, 'start'),
].join(''), [COLD, AMBER, GREEN]);

const WHEEL_END = svg(720, 250, [
  rect(20, 128, 530, 36, LINE, FILL2), label(80, 151, 'spindle (axle)', INK, 'middle', 11.5),
  `<path d="M175 100 H500 V60 H280 V18 H250 V60 H175 Z" fill="${FILL}" stroke="${INK}" stroke-width="1.5"/>`,
  label(265, 12, 'hub flange + studs', MUTED),
  rect(262, 100, 128, 28, COLD, COLD_TINT, 1), label(326, 118, 'lube (oil or grease)', COLD),
  `<path d="M200 100 H260 L250 128 H210 Z" fill="${FILL}" stroke="${AMBER}" stroke-width="2"/>`,
  `<path d="M392 100 H442 L434 128 H400 Z" fill="${FILL}" stroke="${AMBER}" stroke-width="2"/>`,
  label(230, 196, 'inner bearing', AMBER), line('M230 132 V184', AMBER, 1, true),
  label(418, 196, 'outer bearing', AMBER), line('M418 132 V184', AMBER, 1, true),
  rect(176, 100, 14, 28, GREEN, FILL, 2), label(160, 210, 'wheel seal', GREEN), line('M183 132 V198', GREEN, 1, true),
  rect(452, 104, 26, 24, INK, FILL2), label(490, 210, 'spindle nut + lock', INK), line('M465 132 V198', INK, 1, true),
  line('M500 60 H560 V128 H500', MUTED, 1.5), label(590, 80, 'hubcap', MUTED, 'start'), label(590, 94, '(oil level window)', MUTED, 'start'),
  path('M620 160 H680', HOT), path('M650 160 H590', HOT), label(640, 186, 'end play', HOT), label(640, 200, '0.001–0.005 in', HOT),
  label(360, 240, 'Upper half shown in section. Adjust per TMC RP 618 or the hub maker; preset hubs need only torque.', MUTED),
].join(''), [HOT]);

const HYD_BRAKE = svg(740, 270, [
  box({ x: 10, y: 110, w: 80, h: 46, t: 'Pedal', s: 'leverage' }),
  box({ x: 115, y: 110, w: 110, h: 46, t: 'Booster', s: 'hydro or vacuum', c: AMBER }),
  rect(250, 95, 150, 76, COLD, FILL, 2), line('M325 95 V171', COLD, 1.5, true),
  label(287, 128, 'primary', INK, 'middle', 11.5), label(363, 128, 'secondary', INK, 'middle', 11.5), label(325, 188, 'master cylinder', MUTED),
  box({ x: 440, y: 110, w: 110, h: 46, t: 'Valves', s: 'proportioning · ABS', c: AMBER }),
  box({ x: 590, y: 30, w: 140, h: 46, t: 'Front calipers', s: 'large pistons', c: COLD }),
  box({ x: 590, y: 190, w: 140, h: 46, t: 'Rear calipers', s: 'or wheel cylinders', c: COLD }),
  path('M90 133 H111'), path('M225 133 H246', AMBER),
  path('M287 171 V200 H420 V150 H436', COLD), path('M363 95 V70 H420 V120 H436', COLD),
  path('M550 120 H570 V53 H586', COLD), path('M550 146 H570 V213 H586', COLD),
  label(370, 258, 'Pascal: pressure is the same everywhere in a closed circuit. Force at a piston = pressure × piston area.', INK),
  label(370, 20, 'Two separate circuits: a leak in one leaves the other working.', MUTED),
].join(''), [LINE, COLD, AMBER]);

const STEER_AXLE = svg(720, 270, [
  rect(100, 140, 520, 18, LINE, FILL2), label(360, 153, 'I-beam axle', INK, 'middle', 11),
  rect(50, 80, 32, 140, MUTED, FILL), rect(638, 80, 32, 140, MUTED, FILL), label(66, 240, 'wheel'), label(654, 240, 'wheel'),
  circ(105, 149, 13, AMBER, FILL2), circ(615, 149, 13, AMBER, FILL2), label(124, 172, 'kingpin', AMBER, 'start'),
  line('M105 149 L140 205', INK, 5), line('M615 149 L580 205', INK, 5), label(150, 226, 'tie-rod arm', MUTED),
  line('M140 205 H580', GREEN, 5), label(360, 198, 'tie rod (sets toe)', GREEN),
  line('M105 149 L170 92', INK, 5), label(150, 124, 'steering arm', MUTED, 'start'),
  box({ x: 300, y: 14, w: 120, h: 40, t: 'Steering gear', s: 'power assisted', c: COLD }),
  line('M330 54 L310 92', INK, 5), label(300, 74, 'pitman arm', MUTED, 'end'),
  line('M310 92 L170 92', AMBER, 5), label(262, 110, 'drag link', AMBER),
  label(360, 262, 'Top view. The drag link turns the left knuckle; the tie rod makes the right wheel follow.', MUTED),
].join(''), []);

function tireProfile(x0: number, top: string, t: string, cause: string): string {
  return title(x0 + 60, 24, t)
    + line(`M${x0} 150 ${top} L${x0 + 120} 150 Z`, INK, 1.5, false, FILL2)
    + line(`M${x0} 98 H${x0 + 120}`, GREEN, 1, true)
    + label(x0 + 60, 186, cause, MUTED)
    + rect(x0 - 6, 150, 132, 18, LINE, FILL, 1);
}
const TIRE_WEAR = svg(720, 244, [
  tireProfile(10, 'L10 100 L45 100 L65 120 L75 120 L95 100 L130 100', 'CENTER WEAR', 'over-inflation'),
  tireProfile(155, 'L155 122 L185 100 L245 100 L275 122', 'BOTH SHOULDERS', 'under-inflation, overload'),
  tireProfile(300, 'L300 124 L420 100', 'ONE SHOULDER', 'camber, bent axle'),
  tireProfile(445, 'L445 104 L465 100 L465 110 L485 104 L485 112 L505 104 L505 112 L525 104 L525 112 L545 104 L545 112 L565 100', 'FEATHERED', 'toe out of spec'),
  tireProfile(590, 'L590 112 L605 100 L620 112 L635 100 L650 112 L665 100 L680 112 L710 112', 'CUPPED (scallops)', 'balance, shocks, loose parts'),
  label(360, 206, 'Tread cross-sections. Green dashed line = new tread depth. Correct the cause before replacing the tire.', MUTED),
  label(360, 222, 'Cupping is seen around the tire, not across it.', MUTED),
].join(''), []);

const ALIGN = svg(720, 260, [
  title(110, 20, 'CAMBER (front view)'),
  line('M110 40 V200', LINE, 1, true),
  `<rect x="88" y="55" width="44" height="140" fill="${FILL2}" stroke="${INK}" stroke-width="1.5" transform="rotate(8 110 200)"/>`,
  label(110, 222, 'top tilts out = positive', GREEN), line('M60 200 H160', MUTED, 2),
  title(360, 20, 'CASTER (side view)'),
  circ(360, 140, 62, INK, FILL2, 1.5), line('M360 40 V200', LINE, 1, true),
  line('M374 40 L346 220', AMBER, 4), label(392, 60, 'kingpin axis', AMBER, 'start'),
  label(360, 232, 'top tilts back = positive', GREEN), label(360, 250, '← front of truck', MUTED),
  title(600, 20, 'TOE (top view)'),
  `<rect x="530" y="60" width="26" height="100" fill="${FILL2}" stroke="${INK}" stroke-width="1.5" transform="rotate(-4 543 110)"/>`,
  `<rect x="644" y="60" width="26" height="100" fill="${FILL2}" stroke="${INK}" stroke-width="1.5" transform="rotate(4 657 110)"/>`,
  line('M556 110 H644', LINE, 1.5), path('M600 196 V168', MUTED), label(600, 210, 'front', MUTED),
  label(600, 46, 'fronts closer = toe-in', GREEN),
  label(600, 232, 'Toe wears tires fastest.', MUTED),
].join(''), [MUTED]);

const FIFTH_WHEEL = svg(720, 270, [
  title(220, 18, 'SIDE VIEW, COUPLED'),
  rect(40, 50, 380, 26, MUTED, FILL2), label(230, 68, 'trailer upper coupler plate', INK, 'middle', 11),
  rect(220, 76, 22, 46, AMBER, FILL), label(194, 114, 'kingpin', AMBER, 'end'),
  rect(60, 78, 340, 20, INK, FILL), label(100, 92, 'fifth wheel top plate (greased)', MUTED, 'start'),
  rect(200, 98, 62, 26, GREEN, FILL, 2), label(231, 142, 'locking jaws closed', GREEN),
  line('M140 98 L120 150 H340 L320 98', LINE, 2), label(230, 168, 'mounting brackets on frame', MUTED),
  line('M262 112 H430', AMBER, 3), label(436, 116, 'release handle in', AMBER, 'start'),
  label(230, 200, 'No light gap between plate and coupler.', INK),
  label(230, 216, 'Jaws closed around the kingpin shank, not its head.', INK),
  label(230, 232, 'Tug test in low gear with trailer brakes set.', INK),
  title(590, 18, 'TOP VIEW OF JAWS'),
  line('M520 60 L590 130 L660 60', LINE, 2), label(590, 50, 'throat'),
  circ(590, 150, 16, AMBER, FILL), label(590, 154, 'pin', AMBER),
  line('M556 150 A34 34 0 0 0 624 150', GREEN, 6), line('M556 150 A34 34 0 0 1 624 150', GREEN, 6, true),
  label(590, 205, 'jaws wrap the kingpin', GREEN),
].join(''), []);

// ---------- Powertrain ----------

const CLUTCH = svg(740, 284, [
  label(40, 22, 'ENGINE SIDE', MUTED, 'start'), label(700, 22, 'TRANSMISSION SIDE', MUTED, 'end'),
  rect(30, 40, 40, 180, INK, FILL2), label(50, 240, 'flywheel'),
  rect(84, 60, 10, 140, GREEN, FILL), label(89, 52, 'disc', GREEN),
  rect(106, 50, 26, 160, INK, FILL2), label(119, 254, 'intermediate plate'),
  rect(144, 60, 10, 140, GREEN, FILL), label(149, 52, 'disc', GREEN),
  rect(166, 50, 30, 160, INK, FILL2), label(196, 240, 'pressure plate', MUTED, 'start'),
  line('M196 60 Q260 40 260 120 Q260 200 196 200', LINE, 2), label(270, 60, 'cover + springs', MUTED, 'start'),
  rect(300, 110, 34, 22, AMBER, FILL), label(317, 100, 'release bearing', AMBER),
  rect(400, 106, 18, 30, HOT, FILL), label(409, 96, 'clutch brake', HOT),
  line('M30 121 H560', MUTED, 4), label(480, 142, 'input shaft (splined)', MUTED),
  box({ x: 560, y: 90, w: 150, h: 62, t: 'Transmission', s: 'input shaft bearing' }),
  path('M340 160 H392', AMBER), path('M392 160 H340', AMBER), label(366, 178, '≈ ½ in typical', AMBER),
  label(366, 192, 'bearing to clutch brake', AMBER),
  label(380, 274, 'Two-plate pull-type clutch shown simply. Check free travel and the clutch brake gap per the clutch maker.', MUTED),
].join(''), [AMBER]);

const DIFF = svg(720, 270, [
  line('M30 130 H290 M430 130 H690', INK, 6), label(100, 122, 'left axle shaft', MUTED), label(620, 122, 'right axle shaft', MUTED),
  rect(290, 80, 140, 100, LINE, FILL, 2), label(360, 74, 'differential case (carrier)'),
  rect(316, 100, 14, 60, COLD, FILL2), rect(390, 100, 14, 60, COLD, FILL2), label(323, 198, 'side gears', COLD, 'end'),
  circ(360, 106, 12, AMBER, FILL2), circ(360, 154, 12, AMBER, FILL2), line('M360 118 V142', AMBER, 3), label(360, 198, 'spider gears', AMBER),
  rect(430, 60, 16, 150, GREEN, FILL2), label(454, 74, 'ring gear', GREEN, 'start'),
  `<path d="M450 196 L486 196 L478 216 L458 216 Z" fill="${FILL2}" stroke="${GREEN}" stroke-width="2"/>`,
  line('M468 216 V258', INK, 6), label(480, 250, 'pinion from driveshaft', INK, 'start'),
  label(120, 20, 'Straight ahead: case turns, spiders do not spin, both axles same speed.', MUTED, 'start'),
  label(120, 36, 'Turning: spiders spin so the outer wheel can go faster than the inner.', MUTED, 'start'),
].join(''), []);

const UJOINT = svg(720, 260, [
  box({ x: 10, y: 50, w: 110, h: 50, t: 'Transmission', s: 'output' }),
  line('M120 75 H170', INK, 6), circ(178, 75, 9, AMBER, FILL2),
  line('M186 77 L542 163', INK, 10), label(360, 108, 'driveshaft tube', MUTED),
  label(300, 92, 'slip yoke (splined)', MUTED, 'start'),
  circ(550, 165, 9, AMBER, FILL2), line('M558 165 H610', INK, 6),
  box({ x: 610, y: 140, w: 100, h: 50, t: 'Axle', s: 'pinion' }),
  line('M178 75 H240', LINE, 1, true), line('M550 165 H490', LINE, 1, true),
  label(220, 96, 'θ1', AMBER, 'middle', 12), label(512, 160, 'θ2', AMBER, 'middle', 12),
  line('M196 60 V94 M532 148 V182', GREEN, 3), label(196, 52, 'yoke ears', GREEN), label(532, 200, 'in line (in phase)', GREEN),
  label(360, 230, 'Rules: yokes in phase, working angles θ1 ≈ θ2 and opposite so the speed changes cancel,', INK),
  label(360, 246, 'and angles small (often under 3°). Wrong phasing or angles cause a vibration twice per shaft turn.', INK),
].join(''), []);

// ---------- Electrical ----------

function meterPanel(x0: number, kind: 'V' | 'A' | 'drop', ttl: string, note: string): string {
  const p: string[] = [title(x0 + 115, 18, ttl)];
  p.push(rect(x0 + 15, 60, 44, 70, AMBER, FILL, 1.5), label(x0 + 37, 92, '+', AMBER, 'middle', 13), label(x0 + 37, 101, 'batt', MUTED), label(x0 + 37, 122, '−', MUTED, 'middle', 13));
  p.push(rect(x0 + 170, 60, 50, 70, GREEN, FILL, 1.5), label(x0 + 195, 100, 'load', GREEN, 'middle', 12));
  if (kind === 'A') {
    p.push(line(`M${x0 + 37} 60 V40 H${x0 + 95} M${x0 + 135} 40 H${x0 + 195} V60`, AMBER, 2));
    p.push(circ(x0 + 115, 40, 16, COLD, FILL), label(x0 + 115, 45, 'A', COLD, 'middle', 13));
  } else {
    p.push(line(`M${x0 + 37} 60 V40 H${x0 + 195} V60`, AMBER, 2));
  }
  p.push(line(`M${x0 + 37} 130 V160 H${x0 + 195} V130`, LINE, 2));
  if (kind === 'V') {
    p.push(line(`M${x0 + 195} 40 H${x0 + 225} V75 M${x0 + 225} 115 V160 H${x0 + 195}`, COLD, 1.5, true));
    p.push(circ(x0 + 225, 95, 16, COLD, FILL), label(x0 + 225, 100, 'V', COLD, 'middle', 13));
  }
  if (kind === 'drop') {
    p.push(line(`M${x0 + 37} 160 V190 H${x0 + 99} M${x0 + 131} 190 H${x0 + 195} V160`, COLD, 1.5, true));
    p.push(circ(x0 + 115, 190, 16, COLD, FILL), label(x0 + 115, 195, 'V', COLD, 'middle', 13));
    p.push(label(x0 + 115, 175, 'ground path', MUTED));
  }
  p.push(label(x0 + 115, 228, note, INK));
  return p.join('');
}
const METER = svg(720, 250, [
  meterPanel(0, 'V', 'VOLTAGE: in parallel', 'across the part, circuit on'),
  meterPanel(240, 'A', 'CURRENT: in series', 'circuit opened, meter in it'),
  meterPanel(480, 'drop', 'VOLTAGE DROP', 'across a wire, under load'),
].join(''), []);

const STARTING = svg(740, 280, [
  box({ x: 10, y: 120, w: 100, h: 56, t: 'Batteries', s: '12 V, parallel', c: AMBER }),
  box({ x: 330, y: 20, w: 110, h: 46, t: 'Key switch', s: 'crank position' }),
  box({ x: 480, y: 20, w: 120, h: 46, t: 'Start relay', s: '+ neutral switch' }),
  box({ x: 460, y: 120, w: 150, h: 56, t: 'Starter solenoid', s: 'B · S · M terminals', c: AMBER }),
  box({ x: 640, y: 120, w: 90, h: 56, t: 'Motor', s: 'cranks engine', c: GREEN }),
  line('M110 135 H456', AMBER, 6), label(280, 128, 'positive cable (heavy)', AMBER),
  line('M110 165 H180 V240 H685 V180', LINE, 6), label(420, 258, 'ground cable and engine ground strap', MUTED),
  line('M210 135 V43 H326', AMBER, 1.5), path('M440 43 H476'), path('M540 66 V116'),
  path('M610 148 H636', AMBER),
  circ(300, 190, 14, COLD, FILL), label(300, 195, 'V1', COLD, 'middle', 11.5), line('M300 176 V137', COLD, 1, true), label(318, 200, 'positive side drop', COLD, 'start'),
  circ(560, 215, 14, COLD, FILL), label(560, 220, 'V2', COLD, 'middle', 11.5), line('M560 229 V238', COLD, 1, true), label(578, 214, 'ground side drop', COLD, 'start'),
  label(20, 230, 'Measure while cranking.', INK, 'start'), label(20, 246, 'Typical limit ≈ 0.5 V per side', MUTED, 'start'), label(20, 262, '(use maker spec).', MUTED, 'start'),
].join(''), [LINE, AMBER]);

const RELAY = svg(720, 250, [
  title(180, 20, 'CONTROL SIDE (low current)'), title(540, 20, 'LOAD SIDE (high current)'),
  rect(290, 70, 140, 120, LINE, FILL, 2), label(360, 64, 'relay'),
  line('M315 100 V160', COLD, 2), spring(315, 100, 60, true, COLD, 5, 8), label(338, 134, 'coil', COLD, 'start'),
  circ(305, 100, 0, COLD), label(278, 104, '86', COLD, 'end', 12), label(278, 164, '85', COLD, 'end', 12),
  line('M380 160 L410 112', AMBER, 3), label(424, 106, '87', AMBER, 'end', 12), label(424, 154, '30', AMBER, 'end', 12), label(368, 96, '87a', MUTED, 'end', 11),
  line('M290 100 H200 V80', COLD, 2), box({ x: 140, y: 40, w: 120, h: 40, t: 'Switch', s: 'or ECM output', c: COLD }),
  line('M290 160 H200 V200', LINE, 2), label(200, 214, 'ground'),
  line('M430 160 H560 V200', AMBER, 3), box({ x: 520, y: 200, w: 80, h: 36, t: 'Fuse', s: 'from battery', c: AMBER }),
  line('M430 112 H600 V96', AMBER, 3), box({ x: 560, y: 50, w: 100, h: 46, t: 'Load', s: 'fan, lamps, motor', c: GREEN }),
  label(360, 244, 'A small current through 86–85 pulls the switch closed so heavy current flows 30 → 87.', INK),
].join(''), []);

const PARASITIC = svg(720, 240, [
  rect(40, 80, 160, 100, AMBER, FILL, 2), label(120, 150, 'battery', MUTED, 'middle', 11.5),
  label(80, 112, '+', AMBER, 'middle', 16), label(160, 112, '−', MUTED, 'middle', 16),
  line('M80 80 V30 H360', AMBER, 3), label(220, 24, 'positive cable to truck (all loads)', AMBER),
  line('M160 80 V60 H226', COLD, 2.5), circ(250, 60, 22, COLD, FILL), label(250, 66, 'A', COLD, 'middle', 15),
  line('M272 60 H330 V108', COLD, 2.5), label(300, 52, 'meter leads', COLD),
  rect(310, 108, 40, 20, LINE, FILL2), label(330, 146, 'negative cable', MUTED), label(330, 160, '(off the post)', MUTED),
  label(400, 60, '1. Doors shut, key off, meter in the circuit.', INK, 'start'),
  label(400, 80, '2. Wait for modules to go to sleep (minutes).', INK, 'start'),
  label(400, 100, "3. Compare the reading with the maker's limit.", INK, 'start'),
  label(400, 120, '4. Pull fuses one at a time; the draw drops', INK, 'start'),
  label(412, 136, 'when you pull the bad circuit.', INK, 'start'),
  label(360, 222, "Use the meter's 10 A range first, then a lower range. Never crank with the meter connected.", AMBER),
].join(''), []);

const SEVEN_WAY = (() => {
  const pins: [number, string, string][] = [
    [1, 'White', 'Ground'], [2, 'Black', 'Clearance, side marker, ID lamps'], [3, 'Yellow', 'Left turn, hazard'],
    [4, 'Red', 'Stop lamps'], [5, 'Green', 'Right turn, hazard'], [6, 'Brown', 'Tail, license lamps'],
    [7, 'Blue', 'Auxiliary (often trailer ABS power)'],
  ];
  const p: string[] = [circ(140, 125, 95, INK, FILL, 2)];
  pins.forEach(([n], i) => {
    const a = i < 6 ? (-90 + i * 60) * Math.PI / 180 : 0;
    const x = i < 6 ? 140 + 62 * Math.cos(a) : 140, y = i < 6 ? 125 + 62 * Math.sin(a) : 125;
    p.push(circ(x, y, 15, i === 6 ? COLD : i === 0 ? GREEN : LINE, FILL2, 2), label(x, y + 4, String(n), INK, 'middle', 12));
  });
  pins.forEach(([n, wire, fn], i) => {
    const y = 34 + i * 27;
    p.push(label(300, y, `${n}`, INK, 'start', 12), label(325, y, wire, MUTED, 'start', 11.5), label(395, y, fn, INK, 'start', 11.5));
  });
  p.push(label(140, 242, 'Pin positions are schematic.', MUTED), label(470, 232, 'SAE J560 seven-way. Check pin numbers moulded on the socket.', MUTED));
  return svg(720, 250, p.join(''), []);
})();

const HVAC_AIR = svg(760, 260, [
  box({ x: 10, y: 40, w: 120, h: 46, t: 'Fresh / recirc', s: 'door', c: COLD }),
  box({ x: 155, y: 40, w: 100, h: 46, t: 'Blower', s: 'speed control' }),
  box({ x: 280, y: 40, w: 120, h: 46, t: 'Evaporator', s: 'cools, dries air', c: COLD }),
  box({ x: 425, y: 40, w: 110, h: 46, t: 'Blend door', s: 'sets temperature', c: AMBER }),
  box({ x: 425, y: 150, w: 110, h: 46, t: 'Heater core', s: 'engine coolant', c: HOT }),
  box({ x: 570, y: 90, w: 90, h: 46, t: 'Mode doors', c: AMBER }),
  box({ x: 690, y: 20, w: 60, h: 36, t: 'Defrost' }), box({ x: 690, y: 95, w: 60, h: 36, t: 'Panel' }), box({ x: 690, y: 170, w: 60, h: 36, t: 'Floor' }),
  path('M130 63 H151', COLD), path('M255 63 H276', COLD), path('M400 63 H421', COLD),
  path('M535 63 H550 V113 H566', COLD), label(548, 54, 'cool', COLD),
  path('M480 86 V146', AMBER), path('M535 173 H550 V113 H566', HOT), label(560, 190, 'warm', HOT),
  path('M660 105 L686 40'), path('M660 113 H686'), path('M660 121 L686 186'),
  label(380, 240, 'Air always passes the evaporator; the blend door mixes cooled air with air sent through the heater core.', MUTED),
].join(''), [LINE, COLD, HOT, AMBER]);

export const FIGURES_B: Record<string, { svg: string; caption: string }> = {
  'four-stroke': { svg: FOUR_STROKE, caption: 'Four-stroke diesel cycle: intake (air only), compression (air heats far above fuel ignition temperature), power (fuel injected and self-ignites), exhaust. Two crank revolutions per cycle.' },
  'turbo-egr': { svg: TURBO, caption: 'Air and exhaust path on an EGR engine: filtered air is compressed, cooled and fed to the cylinders; exhaust spins the turbine, part is cooled and recirculated, the rest goes to aftertreatment.' },
  'engine-brake': { svg: ENGINE_BRAKE, caption: 'Compression-release brake: the exhaust valve is opened near top dead center, so the compressed air is released and does not push the piston back down. The engine absorbs the work of compression.' },
  'common-rail': { svg: COMMON_RAIL, caption: 'Common rail fuel system: the high-pressure pump keeps the rail at the pressure the ECM asks for; the ECM fires each injector electrically for the timing and quantity it calculates.' },
  'valve-lash': { svg: VALVE_LASH, caption: 'Setting valve lash on a crosshead (four-valve) engine: the feeler gauge goes between the rocker pad and the crosshead with the valve closed on the cam base circle.' },
  'torque-sequence': { svg: TORQUE_SEQ, caption: 'Example centre-out tightening sequence for a cylinder head. Head bolts are tightened in stages so the gasket clamps evenly; the first four positions are highlighted.' },
  'bore-measure': { svg: BORE, caption: 'Measuring a cylinder or liner bore: three heights in two directions. Taper compares top with bottom; out-of-round compares the two directions at one height.' },
  'oil-analysis': { svg: OIL_ANALYSIS, caption: 'What oil analysis elements point to. Watch the trend for each unit; a sudden rise matters more than one high number.' },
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
  'meter-hookup': { svg: METER, caption: 'How to connect a multimeter: voltage across a part in parallel, current in series with the circuit, and voltage drop across a wire or ground path while the circuit carries current.' },
  'starting-circuit': { svg: STARTING, caption: 'Starting circuit with its control side (key, relay, neutral switch) and high-current side (batteries, cables, solenoid, motor). Voltage drop on each side is measured while cranking.' },
  'relay': { svg: RELAY, caption: 'Standard automotive relay terminals: coil 85 and 86 on the control side; common 30 switched to normally open 87 (or normally closed 87a) on the load side.' },
  'parasitic-draw': { svg: PARASITIC, caption: 'Measuring parasitic draw: the ammeter goes in series between the negative battery post and its cable, with the truck shut down and modules asleep.' },
  'seven-way': { svg: SEVEN_WAY, caption: 'SAE J560 seven-way trailer connector circuits and standard wire colours. The centre pin is the auxiliary circuit, often the constant power for trailer ABS.' },
  'hvac-airflow': { svg: HVAC_AIR, caption: 'HVAC air box: fresh or recirculated air is blown through the evaporator, the blend door mixes in heated air, and mode doors send it to defrost, panel or floor outlets.' },
};

