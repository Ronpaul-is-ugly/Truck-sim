// Cutaway drawing of the fitted EGR valve, moved by the live model: stem lift, gas path, spring, and what drives it.
import type { EgrState, EgrValveType } from '../engine';

const LIFT = 26; // px at 100 % open
const text = (x: number, y: number, s: string, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}">${s}</text>`;
const lead = (x1: number, y1: number, x2: number, y2: number) => `<path class="eg-lead" d="M${x1} ${y1}L${x2} ${y2}"/>`;
const coilSpring = (x: number, w: number) => `<path data-e="spring" data-x="${x}" data-w="${w}" class="eg-spring"/>`;

/** Two heads on one stem. Exhaust enters between the seats; the stem moves down to open both. */
const POPPET = `
  <path class="eg-body" d="M170 150H466V390H170Z"/>
  <path class="eg-void" d="M196 172H404V212H196ZM60 238H404V290H60ZM196 316H404V366H196ZM404 172H444V366H404Z"/>
  <path class="eg-void" d="M444 238H560V290H444Z"/>
  <path class="eg-void" d="M266 210H334V240H266ZM266 288H334V318H266Z"/>
  <path class="eg-seat" d="M258 212H266V238H258ZM334 212H342V238H334ZM258 290H266V316H258ZM334 290H342V316H334Z"/>
  <path data-e="flow" class="eg-flow" d="M60 264H236Q262 264 272 240L276 226Q282 192 330 192H424V264H560"/>
  <path data-e="flow" class="eg-flow" d="M60 270H236Q262 270 270 296L276 320Q290 350 336 350H424V270H560"/>
  <g data-e="stem"><path class="eg-stem" d="M295 70H305V330H295Z"/><path class="eg-head" d="M262 250L270 240H330L338 250ZM262 328L270 318H330L338 328Z"/>
    <path class="eg-rack" d="M305 70H312V130H305Z"/></g>
  ${coilSpring(300, 22)}
  <circle class="eg-motor" cx="410" cy="82" r="40"/><circle class="eg-coil" data-e="coil" cx="410" cy="82" r="28"/><text x="410" y="86" text-anchor="middle" class="eg-m">M</text>
  <g data-e="pinion" data-cx="338" data-cy="100"><circle class="eg-gear" cx="338" cy="100" r="25"/><path class="eg-tooth" d="M338 77V123M315 100H361M322 84L354 116M354 84L322 116"/></g>
  <path class="eg-lead" d="M363 96L372 92"/>
  ${text(456, 60, 'Electric motor')}${text(456, 76, 'and gears')}
  ${lead(262, 245, 150, 216)}${text(146, 214, 'Upper head: gas', 'end')}${text(146, 228, 'pushes it up', 'end')}
  ${lead(262, 324, 150, 336)}${text(146, 334, 'Lower head: gas', 'end')}${text(146, 348, 'pushes it down', 'end')}
  ${lead(280, 140, 180, 120)}${text(176, 118, 'Return spring', 'end')}`;

/** One pintle. Exhaust enters above the seat and pushes it shut; the coil pulls the armature up to open. */
const SOLENOID = `
  <path class="eg-body" d="M170 212H430V390H170Z"/>
  <path class="eg-void" d="M60 238H404V292H60ZM196 318H404V366H196Z"/><path class="eg-void" d="M404 318H560V366H404Z"/>
  <path class="eg-void" d="M270 290H330V320H270Z"/>
  <path class="eg-seat" d="M260 292H270V318H260ZM330 292H340V318H330Z"/>
  <path data-e="flow" class="eg-flow" d="M60 264H240Q262 264 276 292L284 318Q296 342 340 342H560"/>
  <path class="eg-motor" d="M230 40H370V196H230Z"/>
  <path class="eg-void" d="M272 52H328V196H272Z"/>
  <path class="eg-coil" data-e="coil" d="M238 72H266V172H238ZM334 72H362V172H334Z"/>
  <path class="eg-winding" d="${[0, 1, 2, 3, 4, 5].map((i) => `M238 ${84 + i * 16}H266M334 ${84 + i * 16}H362`).join('')}"/>
  <g data-e="stem"><path class="eg-stem" d="M295 160H305V286H295Z"/><path class="eg-arm" d="M276 126H324V178H276Z"/><path class="eg-head" d="M262 282H338L328 298H314L300 312L286 298H272Z"/></g>
  ${coilSpring(300, 20)}
  ${lead(362, 100, 430, 80)}${text(434, 78, 'Solenoid coil,')}${text(434, 92, 'pulls up to open')}
  ${lead(276, 150, 190, 130)}${text(186, 128, 'Armature', 'end')}
  ${lead(290, 66, 190, 62)}${text(186, 66, 'Return spring', 'end')}
  ${lead(262, 288, 150, 206)}${text(146, 196, 'Pintle: exhaust', 'end')}${text(146, 210, 'pushes it shut', 'end')}`;

export function createValveView(svg: SVGSVGElement) {
  let type: EgrValveType | null = null;
  let dash = 0;
  const all = (e: string) => svg.querySelectorAll<SVGElement>(`[data-e="${e}"]`);
  return {
    update(s: EgrState, dt: number, color: string) {
      if (type !== s.valve) {
        type = s.valve;
        svg.setAttribute('viewBox', '0 0 600 400');
        svg.innerHTML = `${type === 'poppet' ? POPPET : SOLENOID}
          ${text(60, type === 'poppet' ? 308 : 230, 'From cooler')}${text(560, type === 'poppet' ? 230 : 384, 'To the intake', 'end')}`;
      }
      const lift = (s.posPct / 100) * LIFT * (type === 'poppet' ? 1 : -1);
      all('stem').forEach((g) => g.setAttribute('transform', `translate(0 ${lift.toFixed(2)})`));
      all('pinion').forEach((g) => g.setAttribute('transform', `rotate(${(-lift * 2.3).toFixed(1)} ${g.dataset.cx} ${g.dataset.cy})`));
      // the spring sits between a fixed end and the moving stem
      all('spring').forEach((p) => {
        const x = Number(p.dataset.x), w = Number(p.dataset.w);
        const [y0, y1] = type === 'poppet' ? [132 + lift, 170] : [54, 126 + lift];
        let d = `M${x - w} ${y0}`;
        for (let i = 1; i <= 8; i++) d += `L${x + (i % 2 ? w : -w)} ${(y0 + ((y1 - y0) * i) / 8).toFixed(1)}`;
        p.setAttribute('d', d);
      });
      const on = s.flowKgH > 1;
      dash = (dash + dt * (20 + s.flowKgH * 0.7)) % 1000;
      all('flow').forEach((p) => {
        p.style.stroke = color;
        p.style.opacity = on ? '1' : '0';
        p.style.strokeWidth = (2 + Math.min(6, s.flowKgH / 55)).toFixed(1);
        p.style.strokeDashoffset = (-dash).toFixed(1);
      });
      all('coil').forEach((c) => { c.style.fillOpacity = (0.08 + 0.8 * Math.min(1, s.dutyPct / 95)).toFixed(2); });
    },
  };
}
