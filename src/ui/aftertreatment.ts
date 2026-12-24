// Aftertreatment page (#after): the 3D DOC / DPF / DEF / SCR / ASC model, driven by the same truck as every
// other page (window.simEngine): key, road speed and load in Vehicle control set the engine it cleans up after.
// Built the first time the page is opened so the WebGL scene costs nothing until then.
import { createAftertreatment } from '../aftertreatment/viewer';
import type { AtFault, EngineIn } from '../aftertreatment/chem';
import { AT_PARTS } from '../engine/physics/aftertreatment';

const sec = document.getElementById('sec-after')!;
sec.innerHTML = `
<section class="panel" style="--c:var(--amber)">
  <h2>Exhaust aftertreatment · 3D · same truck, same engine</h2>
  <p class="note" style="margin:0 0 10px">The Tier 4 engine's exhaust from the turbo to the tailpipe: the diesel oxidation catalyst, the particulate filter, DEF dosing and the mixer, the SCR and the ammonia slip catalyst, with every sensor the ACM reads. Each housing is see-through. The dots are the exhaust: colour them by chemistry to follow NOx, CO, fuel, soot and ammonia as they are turned into N<sub>2</sub>, CO<sub>2</sub> and water, or by temperature. The strip under the model shows the gas and the reactions at each step.</p>
  <div id="atAnat"></div>
</section>`;

function truck(): EngineIn | null {
  const e = window.simEngine;
  if (!e) return null;
  const s = e.state;
  const running = s.running;
  // the engine's own exhaust stream (the powertrain works it out from air flow and fuel)
  return { running, rpm: running ? s.rpm : 0, load: running ? s.load : 0, mdot: running ? Math.max(0.02, s.exhaust.mdotKgS) : 0, ambientC: s.ambientC, mph: s.speedMph, noxK: s.egr.noxK, pmK: s.egr.pmK };
}

/** The aftertreatment faults live on the truck's parts, so the Whole truck page, the scan tool and this page agree. */
const partOf = (id: AtFault) => AT_PARTS.find((p) => p.at === id)!;
const shared = {
  get model() { return window.simEngine.after.model; },
  hasFault: (id: AtFault) => { const p = partOf(id); return !!window.simEngine.faults.has(p.part, p.kind); },
  setFault: (id: AtFault, on: boolean) => {
    const e = window.simEngine, p = partOf(id);
    if (on) { if (!e.faults.has(p.part, p.kind)) e.dispatch({ type: 'injectFault', fault: { part: p.part, kind: p.kind, value: p.kind === 'drift' ? 1.45 : undefined } }); }
    else for (const f of e.faults.at(p.part)) if (f.kind === p.kind) e.dispatch({ type: 'removeFault', id: f.id });
  },
};

let built = false;
function build() {
  if (built) return;
  built = true;
  createAftertreatment(document.getElementById('atAnat')!, { truck, embedded: true, shared });
}
window.addEventListener('tek:tab', (e) => { if ((e as CustomEvent).detail === 'after') build(); });
if (location.hash === '#after') requestAnimationFrame(build);
