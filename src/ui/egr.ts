// EGR page (#egr): the cooled EGR loop with a choice of valve, driven by the same truck as every other page
// (window.simEngine). Built the first time the page is opened so the WebGL scene costs nothing until then.
import { createEgr } from '../egr/viewer';
import { EGR_FAULTS, type EgrFault } from '../engine';

const sec = document.getElementById('sec-egr')!;
sec.innerHTML = `
<section class="panel" style="--c:var(--amber)">
  <h2>Exhaust gas recirculation · 3D · same truck, same engine</h2>
  <p class="note" style="margin:0 0 10px">Exhaust leaves the manifold ahead of the turbo, is cooled by engine coolant, is metered by the EGR valve and mixes with the charge air. It only flows while exhaust manifold pressure is higher than intake manifold pressure. Choose which valve is fitted, then watch temperature and pressure on both sides.</p>
  <div id="egAnat"></div>
</section>`;

const defOf = (id: EgrFault) => EGR_FAULTS.find((f) => f.id === id)!;
/** The matching faults on the truck's part. Stuck open and stuck closed are one fault kind told apart by position. */
const onTruck = (id: EgrFault) => {
  const d = defOf(id);
  return window.simEngine.faults.at(d.part).filter((f) => f.kind === d.kind && (d.kind !== 'stuck' || ((f.value ?? 45) <= 5) === (id === 'stuckClosed')));
};

let built = false;
function build() {
  if (built) return;
  built = true;
  createEgr(document.getElementById('egAnat')!, {
    truck: {
      model: () => window.simEngine.egr.model,
      status: () => { const s = window.simEngine.state; return s.running ? `${Math.round(s.rpm)} rpm · load ${Math.round(s.load * 100)}% · ${Math.round(s.speedMph)} mph · set in Vehicle control above` : 'Engine off: turn the key to Run in Vehicle control above'; },
      setValve: (valve) => { window.simEngine.dispatch({ type: 'setEgrValve', valve }); },
      hasFault: (id) => onTruck(id).length > 0,
      setFault: (id, on) => {
        const e = window.simEngine, d = defOf(id);
        for (const f of e.faults.at(d.part)) if (f.kind === d.kind) e.dispatch({ type: 'removeFault', id: f.id });
        if (on) e.dispatch({ type: 'injectFault', fault: { part: d.part, kind: d.kind, value: d.value } });
      },
    },
  });
}
window.addEventListener('tek:tab', (e) => { if ((e as CustomEvent).detail === 'egr') build(); });
if (location.hash === '#egr') requestAnimationFrame(build);
