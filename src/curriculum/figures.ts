// Original schematic diagrams for the course, as inline SVG strings keyed by id. Lesson sections reference them with
// `fig`. Simple block-and-arrow schematics drawn for this course (not traced from any publication), dark-theme colours.

const INK = '#d9d8d3';
const MUTED = '#a9a7a0';
const LINE = '#6d6c68';
const HOT = '#ff7b4a';
const COLD = '#6fd3ff';
const GREEN = '#69db7c';
const AMBER = '#f5a623';

type Box = { x: number; y: number; w: number; h: number; t: string; s?: string; c?: string };

function box(b: Box): string {
  const c = b.c || LINE;
  const lines = b.t.split('\n');
  const ty = b.y + b.h / 2 - (lines.length - 1) * 7 + (b.s ? -5 : 4);
  return `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="3" fill="#151617" stroke="${c}" stroke-width="1.5"/>`
    + lines.map((l, i) => `<text x="${b.x + b.w / 2}" y="${ty + i * 14}" text-anchor="middle" fill="${INK}" font-size="12">${l}</text>`).join('')
    + (b.s ? `<text x="${b.x + b.w / 2}" y="${ty + lines.length * 14}" text-anchor="middle" fill="${MUTED}" font-size="10">${b.s}</text>` : '');
}

function path(d: string, c = LINE, dash = false): string {
  return `<path d="${d}" fill="none" stroke="${c}" stroke-width="2"${dash ? ' stroke-dasharray="5 4"' : ''} marker-end="url(#ah-${c.slice(1)})"/>`;
}

function label(x: number, y: number, t: string, c = MUTED, anchor = 'middle'): string {
  return `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${c}" font-size="10.5">${t}</text>`;
}

function svg(w: number, h: number, body: string, colors: string[]): string {
  const defs = colors.map((c) => `<marker id="ah-${c.slice(1)}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker>`).join('');
  return `<svg viewBox="0 0 ${w} ${h}" role="img" font-family="Inter Tight, Inter, sans-serif" xmlns="http://www.w3.org/2000/svg"><defs>${defs}</defs>${body}</svg>`;
}

const AIR = svg(720, 330, [
  box({ x: 10, y: 20, w: 100, h: 46, t: 'Compressor', s: 'engine driven' }),
  box({ x: 10, y: 110, w: 100, h: 40, t: 'Governor', s: 'cut-in / cut-out', c: AMBER }),
  box({ x: 150, y: 20, w: 100, h: 46, t: 'Air dryer', s: 'purges at cut-out' }),
  box({ x: 290, y: 20, w: 110, h: 46, t: 'Supply tank', s: 'safety valve 150 psi' }),
  box({ x: 450, y: 10, w: 120, h: 40, t: 'Primary tank', s: 'rear axles', c: GREEN }),
  box({ x: 450, y: 70, w: 120, h: 40, t: 'Secondary tank', s: 'front axle', c: COLD }),
  box({ x: 610, y: 40, w: 100, h: 46, t: 'Foot valve', s: 'dual circuit' }),
  box({ x: 600, y: 170, w: 110, h: 40, t: 'Relay valve', s: 'near rear axles', c: GREEN }),
  box({ x: 600, y: 270, w: 110, h: 46, t: 'Rear spring', s: 'brake chambers', c: GREEN }),
  box({ x: 400, y: 170, w: 120, h: 40, t: 'Quick release', s: 'near front axle', c: COLD }),
  box({ x: 400, y: 270, w: 120, h: 46, t: 'Front service', s: 'chambers', c: COLD }),
  box({ x: 150, y: 170, w: 140, h: 40, t: 'Parking valve', s: 'yellow knob', c: AMBER }),
  path('M110 43 H146'),
  path('M250 43 H286'),
  path('M400 33 H446', GREEN), path('M400 53 L446 88', COLD),
  label(423, 22, 'check'), label(423, 100, 'check'),
  path('M570 30 H630 V36', GREEN), path('M570 90 H592 V63 H606', COLD),
  path('M60 66 V106', AMBER, true), label(70, 88, 'senses supply', MUTED, 'start'),
  path('M110 130 H200 V70', AMBER, true), label(155, 125, 'unload signal'),
  path('M680 86 V166', GREEN, true), label(688, 130, 'control', MUTED, 'start'),
  path('M640 86 V140 H460 V166', COLD, true),
  path('M655 210 V266', GREEN),
  path('M460 210 V266', COLD),
  path('M345 66 V150 H220 V166', AMBER), label(282, 144, 'supply to spring brakes'),
  path('M260 210 V232 H560 V290 H596', AMBER, true), label(560, 310, 'hold-off air'),
].join(''), [LINE, GREEN, COLD, AMBER]);

const AFTER = svg(760, 210, [
  box({ x: 10, y: 70, w: 90, h: 50, t: 'Engine', s: 'EGR, VGT' }),
  box({ x: 130, y: 70, w: 80, h: 50, t: 'Turbine', s: 'VGT' }),
  box({ x: 240, y: 70, w: 80, h: 50, t: 'DOC', s: 'oxidizes CO, HC' }),
  box({ x: 350, y: 70, w: 80, h: 50, t: 'DPF', s: 'traps soot' }),
  box({ x: 460, y: 70, w: 90, h: 50, t: 'DEF doser', s: '+ mixer', c: COLD }),
  box({ x: 580, y: 70, w: 70, h: 50, t: 'SCR', s: 'NOx → N₂', c: COLD }),
  box({ x: 670, y: 70, w: 80, h: 50, t: 'ASC', s: 'slip catalyst' }),
  path('M100 95 H126', HOT), path('M210 95 H236', HOT), path('M320 95 H346', HOT), path('M430 95 H456', HOT), path('M550 95 H576', HOT), path('M650 95 H666', HOT),
  label(60, 150, 'NOx sensor in', AMBER), path('M60 140 V124', AMBER),
  label(280, 40, 'temp sensors', AMBER), path('M280 46 V66', AMBER), path('M390 46 V66', AMBER),
  label(390, 160, 'ΔP sensor (soot load)', AMBER), path('M360 150 V124', AMBER), path('M420 150 V124', AMBER),
  label(710, 160, 'NOx sensor out', AMBER), path('M710 150 V124', AMBER),
  label(505, 40, 'from DEF tank (heated)', COLD), path('M505 46 V66', COLD),
  label(390, 195, 'Fuel dosed into the DOC raises DPF temperature for active regeneration', MUTED),
].join(''), [HOT, AMBER, COLD]);

const COOL = svg(700, 300, [
  box({ x: 20, y: 120, w: 100, h: 46, t: 'Water pump', c: COLD }),
  box({ x: 160, y: 120, w: 100, h: 46, t: 'Oil cooler' }),
  box({ x: 300, y: 120, w: 110, h: 46, t: 'Block', s: 'around liners' }),
  box({ x: 450, y: 120, w: 100, h: 46, t: 'Head' }),
  box({ x: 580, y: 120, w: 110, h: 46, t: 'Thermostats', c: AMBER }),
  box({ x: 300, y: 230, w: 260, h: 50, t: 'Radiator', s: 'fan-cooled, in front of engine', c: COLD }),
  box({ x: 450, y: 20, w: 110, h: 40, t: 'EGR cooler', c: HOT }),
  box({ x: 160, y: 20, w: 110, h: 40, t: 'Heater cores', s: 'cab and sleeper' }),
  box({ x: 600, y: 20, w: 90, h: 40, t: 'Surge tank', s: 'de-aeration' }),
  path('M120 143 H156', COLD), path('M260 143 H296'), path('M410 143 H446', HOT), path('M550 143 H576', HOT),
  path('M635 166 V255 H564', HOT), label(645, 215, 'hot: open', MUTED, 'start'),
  path('M300 255 H70 V170', COLD),
  path('M600 120 V100 H70 V116', AMBER, true), label(330, 96, 'cold: bypass back to pump'),
  path('M500 120 V64', HOT), path('M450 40 H274', HOT), path('M160 40 H70 V116', COLD),
  path('M645 64 V116', COLD, true),
].join(''), [LINE, HOT, COLD, AMBER]);

const AC = svg(640, 280, [
  box({ x: 250, y: 20, w: 140, h: 46, t: 'Compressor', s: 'clutch driven', c: HOT }),
  box({ x: 480, y: 110, w: 140, h: 46, t: 'Condenser', s: 'gives heat to outside air', c: HOT }),
  box({ x: 250, y: 210, w: 140, h: 46, t: 'Receiver-drier', s: 'stores liquid, desiccant', c: HOT }),
  box({ x: 20, y: 210, w: 130, h: 46, t: 'Expansion valve', s: 'TXV meters liquid', c: AMBER }),
  box({ x: 20, y: 110, w: 140, h: 46, t: 'Evaporator', s: 'takes heat from cab air', c: COLD }),
  path('M390 43 H550 V106', HOT), label(470, 36, 'high-pressure hot vapor', HOT),
  path('M550 156 V233 H394', HOT), label(560, 200, 'high-pressure liquid', HOT, 'start'),
  path('M250 233 H154', HOT),
  path('M85 210 V160', COLD), label(95, 190, 'low-pressure liquid spray', COLD, 'start'),
  path('M90 110 V43 H246', COLD), label(160, 36, 'low-pressure cool vapor', COLD),
  label(320, 140, 'High side (red) · Low side (blue)', MUTED),
].join(''), [HOT, COLD]);

const LUBE = svg(700, 250, [
  box({ x: 20, y: 180, w: 110, h: 46, t: 'Oil pan', s: 'pickup screen' }),
  box({ x: 20, y: 90, w: 110, h: 46, t: 'Oil pump', s: 'relief valve', c: AMBER }),
  box({ x: 170, y: 90, w: 100, h: 46, t: 'Oil cooler' }),
  box({ x: 300, y: 90, w: 110, h: 46, t: 'Filters', s: 'bypass valve', c: AMBER }),
  box({ x: 440, y: 90, w: 120, h: 46, t: 'Main gallery', s: 'pressure regulator', c: AMBER }),
  box({ x: 590, y: 20, w: 100, h: 40, t: 'Turbo' }),
  box({ x: 590, y: 70, w: 100, h: 40, t: 'Cam / rockers' }),
  box({ x: 590, y: 120, w: 100, h: 40, t: 'Main & rod brgs' }),
  box({ x: 590, y: 170, w: 100, h: 40, t: 'Piston jets' }),
  path('M75 180 V140'), path('M130 113 H166'), path('M270 113 H296'), path('M410 113 H436'),
  path('M560 105 L586 40'), path('M560 110 H586'), path('M560 120 L586 140'), path('M560 130 L586 188'),
  path('M640 214 V235 H134', LINE, true), label(380, 230, 'drains back to the pan'),
].join(''), [LINE, AMBER]);

const CAN = svg(700, 170, [
  `<line x1="40" y1="70" x2="660" y2="70" stroke="${AMBER}" stroke-width="3"/>`,
  `<line x1="40" y1="84" x2="660" y2="84" stroke="${GREEN}" stroke-width="3"/>`,
  box({ x: 10, y: 60, w: 40, h: 34, t: '120Ω', c: MUTED }),
  box({ x: 650, y: 60, w: 40, h: 34, t: '120Ω', c: MUTED }),
  ...[['ECM', 110], ['TCM', 220], ['ABS', 330], ['Cluster', 440], ['ACM', 550]].map(([t, x]) => box({ x: +x, y: 120, w: 80, h: 36, t: String(t) }) + `<line x1="${+x + 40}" y1="84" x2="${+x + 40}" y2="118" stroke="${LINE}" stroke-width="2"/>`),
  box({ x: 300, y: 10, w: 110, h: 34, t: '9-pin diag', c: COLD }), `<line x1="355" y1="44" x2="355" y2="70" stroke="${LINE}" stroke-width="2"/>`,
  label(60, 62, 'CAN-H', AMBER, 'start'), label(60, 102, 'CAN-L', GREEN, 'start'),
  label(560, 30, 'Backbone with a terminator at each end', MUTED), label(560, 44, 'measures 60 Ω across H–L, key off', MUTED),
].join(''), [LINE]);

const TRAILER = svg(720, 260, [
  box({ x: 10, y: 20, w: 120, h: 46, t: 'Tractor protection', s: 'red knob, 20–45 psi', c: AMBER }),
  box({ x: 10, y: 150, w: 120, h: 46, t: 'Foot / hand valve', s: 'service signal', c: COLD }),
  box({ x: 180, y: 20, w: 90, h: 40, t: 'Red gladhand', s: 'supply', c: HOT }),
  box({ x: 180, y: 150, w: 90, h: 40, t: 'Blue gladhand', s: 'service', c: COLD }),
  box({ x: 320, y: 20, w: 140, h: 46, t: 'Spring brake valve', s: 'charges tank, holds off springs', c: AMBER }),
  box({ x: 320, y: 110, w: 140, h: 40, t: 'Trailer reservoir' }),
  box({ x: 520, y: 150, w: 100, h: 40, t: 'Relay valve', c: COLD }),
  box({ x: 600, y: 30, w: 110, h: 50, t: 'Spring brake', s: 'chambers (rear)', c: AMBER }),
  box({ x: 600, y: 210, w: 110, h: 40, t: 'Service chambers', c: COLD }),
  path('M130 43 H176', HOT), path('M270 40 H316', HOT),
  path('M130 173 H176', COLD), path('M270 170 H516', COLD), label(390, 185, 'control signal'),
  path('M390 66 V106'), label(400, 90, 'check', MUTED, 'start'),
  path('M460 130 H570 V146'), label(510, 124, 'supply air'),
  path('M460 43 H596', AMBER), label(530, 36, 'hold-off'),
  path('M570 190 V230 H596', COLD),
  label(360, 245, 'Lose the red line: the valve exhausts hold-off air and the spring brakes apply', MUTED),
].join(''), [LINE, HOT, COLD, AMBER]);

const PT = svg(740, 230, [
  box({ x: 10, y: 80, w: 90, h: 50, t: 'Engine', s: 'crankshaft', c: HOT }),
  box({ x: 125, y: 80, w: 95, h: 50, t: 'Clutch', s: 'or converter' }),
  box({ x: 245, y: 80, w: 110, h: 50, t: 'Transmission', s: 'ratio × torque', c: AMBER }),
  box({ x: 380, y: 80, w: 90, h: 50, t: 'Driveshaft', s: 'U-joints' }),
  box({ x: 495, y: 60, w: 110, h: 90, t: 'Forward axle', s: 'power divider', c: GREEN }),
  box({ x: 630, y: 60, w: 100, h: 90, t: 'Rear axle', s: 'ring & pinion', c: GREEN }),
  box({ x: 245, y: 170, w: 110, h: 40, t: 'PTO', s: 'side opening', c: COLD }),
  path('M100 105 H121'), path('M220 105 H241'), path('M355 105 H376'), path('M470 105 H491'), path('M605 105 H626'),
  label(617, 200, 'inter-axle shaft between axles'),
  path('M300 130 V166', COLD, true),
  path('M550 60 V30', GREEN), path('M550 150 V180', GREEN), path('M680 60 V30', GREEN), path('M680 150 V180', GREEN),
  label(615, 22, 'wheel differentials → axle shafts → hubs', MUTED),
  label(370, 40, 'Overall ratio = transmission × axle', AMBER),
].join(''), [LINE, COLD, GREEN]);

const CIRC = svg(720, 250, [
  box({ x: 10, y: 90, w: 90, h: 50, t: 'Battery', s: '12 V', c: AMBER }),
  box({ x: 150, y: 30, w: 80, h: 36, t: 'Fuse' }),
  box({ x: 290, y: 30, w: 90, h: 36, t: 'Switch' }),
  box({ x: 440, y: 30, w: 90, h: 36, t: 'Connector', s: 'C214' }),
  box({ x: 590, y: 90, w: 110, h: 50, t: 'Load', s: 'lamp / motor', c: GREEN }),
  `<path d="M55 90 V48 H150 M230 48 H290 M380 48 H440 M530 48 H645 V90" fill="none" stroke="${AMBER}" stroke-width="2"/>`,
  `<path d="M645 140 V200 H55 V140" fill="none" stroke="${LINE}" stroke-width="2"/>`,
  `<path d="M350 196 v12 m-10 0 h20 m-15 5 h10 m-5 5 h0" stroke="${LINE}" stroke-width="2"/>`, label(395, 222, 'ground point (frame)'),
  `<circle cx="560" cy="48" r="9" fill="none" stroke="${HOT}" stroke-width="2"/>`, label(560, 84, 'OPEN: no current, 12 V across it', HOT),
  `<path d="M260 48 L260 140" stroke="${HOT}" stroke-width="2" stroke-dasharray="4 3"/>`, label(262, 156, 'SHORT TO GROUND: fuse blows', HOT),
  `<rect x="600" y="188" width="40" height="24" fill="none" stroke="${COLD}" stroke-width="2"/>`, label(560, 236, 'HIGH RESISTANCE: voltage drop, dim load', COLD),
  label(110, 22, 'feed side', AMBER), label(110, 192, 'ground side', MUTED),
].join(''), [LINE]);

export const FIGURES: Record<string, { svg: string; caption: string }> = {
  'air-dual': { svg: AIR, caption: 'Simplified dual air brake system: supply, primary (rear) and secondary (front) circuits, relay and quick release valves, and parking (spring) brake control.' },
  'aftertreatment': { svg: AFTER, caption: 'Typical 2010-and-later exhaust aftertreatment layout and its sensors. Order and packaging vary by maker; many put DOC, DPF and SCR in one box.' },
  'cooling-flow': { svg: COOL, caption: 'Coolant flow on a typical EGR engine. Cold: thermostats send coolant back to the pump. Hot: they open to the radiator.' },
  'ac-cycle': { svg: AC, caption: 'Refrigeration cycle with a thermal expansion valve and receiver-drier. Orifice tube systems use a fixed orifice and a low-side accumulator instead.' },
  'lube-flow': { svg: LUBE, caption: 'Pressure lubrication: pump, cooler, filters, main gallery and the parts it feeds, with the valves that protect the system.' },
  'trailer-air': { svg: TRAILER, caption: 'Trailer air system with spring brakes: red supply line charges the reservoir and holds off the spring brakes; the blue service line signals the relay valve to apply the service chambers.' },
  'powertrain-flow': { svg: PT, caption: 'Power flow in a tandem-drive tractor: engine, clutch or torque converter, transmission (with PTO opening), driveshaft, forward axle with inter-axle differential, and rear axle.' },
  'circuit-faults': { svg: CIRC, caption: 'A simple circuit from battery through fuse, switch and connector to the load and back through ground, with the three faults marked: an open, a short to ground and high resistance.' },
  'can-backbone': { svg: CAN, caption: 'J1939 backbone: twisted CAN-H/CAN-L pair with 120 Ω terminators at both ends, modules on short stubs, and the diagnostic connector.' },
};
