// Plumbing practice: lines come off the model and the student reconnects each one, port to port.
// Ports are the ends of the removed lines; ends that sit at the same fitting are one port.
import * as THREE from 'three';
import type { LineDef } from './model';
import { CIRC } from './kit';

/** What each circuit color means, for the hookup panel and wrong-connection messages. */
export const CIRC_NAME: Record<string, string> = { sup: 'supply (blue)', pri: 'primary (green)', sec: 'secondary (red)', park: 'park / dash (amber)', trl: 'trailer (violet)' };

/** Guided shows where the selected line goes; on my own only names the ports. */
export type Mode = 'guided' | 'solo';

export const PORTS: Record<string, [string, string]> = {
  disch: ['Compressor discharge port', 'Air dryer inlet'],
  dryerOut: ['Air dryer outlet', 'Supply tank inlet'],
  wetPri: ['Supply tank outlet to primary', 'Primary tank check valve'],
  wetSec: ['Supply tank outlet to secondary', 'Secondary tank check valve'],
  govSig: ['Supply tank governor port', 'Governor reservoir port'],
  unloader: ['Governor unloader port', 'Compressor unloader port'],
  priFoot: ['Primary tank outlet', 'Foot valve primary supply port'],
  secFoot: ['Secondary tank outlet', 'Foot valve secondary supply port'],
  priRelay: ['Primary tank outlet to relay valve', 'Relay valve supply port'],
  footRelay: ['Foot valve primary delivery port', 'Relay valve control port'],
  relayL: ['Relay valve delivery, left', 'Left rear service chamber port'],
  relayR: ['Relay valve delivery, right', 'Right rear service chamber port'],
  footQR: ['Foot valve secondary delivery port', 'Front quick release valve inlet'],
  qrL: ['Quick release delivery, left', 'Left front service chamber port'],
  qrR: ['Quick release delivery, right', 'Right front service chamber port'],
  priDC: ['Primary tank dash supply port', 'Two-way check valve, primary side'],
  secDC: ['Secondary tank dash supply port', 'Two-way check valve, secondary side'],
  dcDash: ['Two-way check valve outlet', 'Dash valve supply tee'],
  dashP: ['Dash valve supply tee', 'Park control valve supply port'],
  dashT: ['Dash valve supply tee', 'Trailer supply valve supply port'],
  park: ['Park control valve delivery port', 'Spring brake quick release inlet'],
  sbL: ['Spring brake quick release delivery, left', 'Left rear hold-off port'],
  sbR: ['Spring brake quick release delivery, right', 'Right rear hold-off port'],
  tSup: ['Trailer supply valve delivery port', 'Tractor protection valve supply in'],
  tSvc: ['Foot valve trailer service port', 'Tractor protection valve service in'],
  ghSup: ['Tractor protection valve supply out', 'Red gladhand, tractor'],
  ghSvc: ['Tractor protection valve service out', 'Blue gladhand, tractor'],
  hoseSup: ['Red gladhand, tractor (hose end)', 'Red gladhand, trailer'],
  hoseSvc: ['Blue gladhand, tractor (hose end)', 'Blue gladhand, trailer'],
  tSupT: ['Red gladhand, trailer (pipe side)', 'Trailer spring brake valve supply'],
  tTank: ['Trailer spring brake valve reservoir port', 'Trailer tank inlet'],
  tRelaySup: ['Trailer tank outlet', 'Trailer relay valve supply port'],
  tSvcT: ['Blue gladhand, trailer (pipe side)', 'Trailer relay valve control port'],
  tRelayL: ['Trailer relay valve delivery, left', 'Trailer left service chamber port'],
  tRelayR: ['Trailer relay valve delivery, right', 'Trailer right service chamber port'],
  tHoldL: ['Trailer spring brake valve delivery, left', 'Trailer left hold-off port'],
  tHoldR: ['Trailer spring brake valve delivery, right', 'Trailer right hold-off port'],
};

/** Fittings that are one port as far as the student is concerned: any outlet on a tank, either side of a valve. */
const SAME: Record<string, [string, string]> = {
  'priFoot:0': ['pri', 'Primary tank outlet'], 'priRelay:0': ['pri', 'Primary tank outlet'], 'priDC:0': ['pri', 'Primary tank outlet'],
  'secFoot:0': ['sec', 'Secondary tank outlet'], 'secDC:0': ['sec', 'Secondary tank outlet'],
  'wetPri:0': ['wet', 'Supply tank outlet'], 'wetSec:0': ['wet', 'Supply tank outlet'], 'govSig:0': ['wet', 'Supply tank outlet'],
  'relayL:0': ['rly', 'Relay valve delivery port'], 'relayR:0': ['rly', 'Relay valve delivery port'],
  'qrL:0': ['qr', 'Quick release delivery port'], 'qrR:0': ['qr', 'Quick release delivery port'],
  'sbL:0': ['sb', 'Spring brake quick release delivery port'], 'sbR:0': ['sb', 'Spring brake quick release delivery port'],
  'tRelayL:0': ['trl', 'Trailer relay valve delivery port'], 'tRelayR:0': ['trl', 'Trailer relay valve delivery port'],
  'tHoldL:0': ['tsb', 'Trailer spring brake valve delivery port'], 'tHoldR:0': ['tsb', 'Trailer spring brake valve delivery port'],
};

export const JOBS: { id: string; name: string; what: string; lines: string[] }[] = [
  { id: 'supply', name: 'Supply side', what: 'Compressor to dryer to supply tank, the supply tank to both service tanks, and the governor lines.', lines: ['disch', 'dryerOut', 'wetPri', 'wetSec', 'govSig', 'unloader'] },
  { id: 'service', name: 'Service brakes', what: 'Both tanks to the foot valve, the front circuit through the quick release, the rear through the relay valve.', lines: ['priFoot', 'secFoot', 'footQR', 'qrL', 'qrR', 'priRelay', 'footRelay', 'relayL', 'relayR'] },
  { id: 'park', name: 'Parking brakes', what: 'Both tanks to the two-way check, the dash valves, and hold-off air to the rear spring brakes.', lines: ['priDC', 'secDC', 'dcDash', 'dashP', 'park', 'sbL', 'sbR'] },
  { id: 'trailer', name: 'Trailer', what: 'Trailer supply valve to the tractor protection valve, gladhands and hoses, then the whole trailer.', lines: ['dashT', 'tSup', 'tSvc', 'ghSup', 'ghSvc', 'hoseSup', 'hoseSvc', 'tSupT', 'tTank', 'tRelaySup', 'tSvcT', 'tRelayL', 'tRelayR', 'tHoldL', 'tHoldR'] },
];
JOBS.push({ id: 'all', name: 'Whole system', what: 'Every line on the tractor and the trailer.', lines: JOBS.flatMap((j) => j.lines) });

export interface Port { id: number; pos: THREE.Vector3; name: string; lines: string[]; mesh: THREE.Mesh; halo: THREE.Mesh; cls?: string }

export class Practice {
  job = JOBS[0];
  mode: Mode = 'guided';
  /** A target the student asked a hint for: it glows even in on-my-own mode. */
  reveal: number | null = null;
  active = false;
  open = new Set<string>();
  ports: Port[] = [];
  sel: Port | null = null;
  mistakes = 0;
  hints = 0;
  started = 0;
  done = 0;
  readonly group = new THREE.Group();
  private hitMat = new THREE.MeshBasicMaterial({ visible: false });

  constructor(private lines: LineDef[]) {}

  start(jobId: string) {
    this.stop();
    this.job = JOBS.find((j) => j.id === jobId) ?? JOBS[0];
    this.active = true;
    this.mistakes = 0; this.hints = 0; this.done = 0; this.sel = null; this.reveal = null;
    this.started = performance.now();
    for (const id of this.job.lines) this.open.add(id);
    for (const l of this.lines) if (this.open.has(l.id)) l.meshes.forEach((o) => (o.visible = false));
    this.buildPorts();
  }
  stop() {
    this.active = false;
    for (const l of this.lines) l.meshes.forEach((o) => (o.visible = true));
    this.open.clear();
    this.ports = [];
    this.sel = null;
    this.reveal = null;
    this.group.clear();
  }
  get total() { return this.job.lines.length; }
  get left() { return this.open.size; }
  isOpen(id: string) { return this.open.has(id); }

  private buildPorts() {
    this.group.clear();
    this.ports = [];
    const geo = new THREE.SphereGeometry(0.026, 16, 12);
    const ring = new THREE.SphereGeometry(0.038, 16, 12);
    const hit = new THREE.SphereGeometry(0.05, 8, 6);
    for (const l of this.lines) {
      if (!this.open.has(l.id)) continue;
      const ends = [l.curve.getPointAt(0), l.curve.getPointAt(1)];
      ends.forEach((p, i) => {
        const same = SAME[l.id + ':' + i];
        let port = same ? this.ports.find((q) => q.cls === same[0]) : this.ports.find((q) => !q.cls && q.pos.distanceTo(p) < 0.025);
        if (!port) {
          const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false, transparent: true, opacity: 0.95 });
          const mesh = new THREE.Mesh(geo, mat);
          mesh.renderOrder = 20;
          mesh.position.copy(p);
          const halo = new THREE.Mesh(ring, new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false, transparent: true, opacity: 0.9, side: THREE.BackSide }));
          halo.renderOrder = 19;
          mesh.add(halo);
          const h = new THREE.Mesh(hit, this.hitMat);
          mesh.add(h);
          port = { id: this.ports.length, pos: p.clone(), name: same ? same[1] : PORTS[l.id]?.[i] ?? l.id, lines: [], mesh, halo, cls: same?.[0] };
          mesh.userData.port = port.id; h.userData.port = port.id; halo.userData.port = port.id;
          this.ports.push(port);
          this.group.add(mesh);
        }
        port.lines.push(l.id + ':' + i);
      });
    }
    this.paint();
  }
  /** The line joining two ports, if one is still open. */
  private lineBetween(a: Port, b: Port): string | null {
    for (const x of a.lines) for (const y of b.lines) {
      const [la, ia] = x.split(':'), [lb, ib] = y.split(':');
      if (la === lb && ia !== ib && this.open.has(la)) return la;
    }
    return null;
  }
  /** Where a port's open lines go, for a wrong-connection message. */
  goesTo(p: Port): string[] {
    const out: string[] = [];
    for (const x of p.lines) {
      const [l, i] = x.split(':');
      if (!this.open.has(l)) continue;
      const j = i === '0' ? 1 : 0;
      out.push(SAME[`${l}:${j}`]?.[1] ?? PORTS[l]?.[j] ?? l);
    }
    return out;
  }
  private portOpen(p: Port) { return p.lines.some((x) => this.open.has(x.split(':')[0])); }

  /** Click on a port. Returns what happened, for the message line. */
  click(portId: number): { kind: 'select' | 'deselect' | 'connect' | 'wrong' | 'none'; line?: string; a?: Port; b?: Port } {
    const p = this.ports[portId];
    if (!p || !this.portOpen(p)) return { kind: 'none' };
    if (!this.sel) { this.sel = p; this.paint(); return { kind: 'select', a: p }; }
    if (this.sel === p) { this.sel = null; this.reveal = null; this.paint(); return { kind: 'deselect' }; }
    const a = this.sel;
    const line = this.lineBetween(a, p);
    if (line) {
      this.open.delete(line);
      this.done++;
      const l = this.lines.find((x) => x.id === line)!;
      l.meshes.forEach((o) => (o.visible = true));
      this.sel = null;
      this.reveal = null;
      this.flash = null;
      this.joined = { line, until: performance.now() + 900 };
      this.paint();
      return { kind: 'connect', line, a, b: p };
    }
    this.mistakes++;
    this.flash = { id: p.id, until: performance.now() + 500 };
    return { kind: 'wrong', a, b: p };
  }
  flash: { id: number; until: number } | null = null;
  /** The line just connected, for a short glow. */
  joined: { line: string; until: number } | null = null;

  /** Open lines that leave a port. */
  openLinesAt(p: Port): string[] {
    return [...new Set(p.lines.map((x) => x.split(':')[0]).filter((l) => this.open.has(l)))];
  }
  /** Ports that would complete an open line from this one. */
  targets(p: Port | null): Port[] {
    if (!p) return [];
    return this.ports.filter((q) => q !== p && this.lineBetween(p, q));
  }
  /** Circuits of a port's open lines (all its lines once it is done). */
  circsOf(p: Port): string[] {
    const ids = this.openLinesAt(p);
    const use = ids.length ? ids : p.lines.map((x) => x.split(':')[0]);
    return [...new Set(use.map((id) => this.lines.find((l) => l.id === id)?.circ ?? 'sup'))];
  }
  /** The port at one end of a line. */
  portOf(line: string, end: 0 | 1): Port | undefined {
    return this.ports.find((q) => q.lines.includes(`${line}:${end}`));
  }
  /** Name of one end of a line, as the student sees it. */
  endName(line: string, end: 0 | 1): string {
    return SAME[`${line}:${end}`]?.[1] ?? PORTS[line]?.[end] ?? line;
  }
  /** Pick up a line from the work order: select its start port. */
  pick(line: string): Port | null {
    if (!this.open.has(line)) return null;
    const p = this.portOf(line, 0) ?? null;
    this.sel = p; this.reveal = null;
    this.paint();
    return p;
  }
  /** Why a pair is wrong, in shop words. */
  whyWrong(a: Port, b: Port): string {
    const ca = this.circsOf(a), cb = this.circsOf(b);
    if (!ca.some((c) => cb.includes(c))) {
      return `${a.name} is on the ${ca.map((c) => CIRC_NAME[c]).join(' / ')} circuit, but ${b.name} is on the ${cb.map((c) => CIRC_NAME[c]).join(' / ')} circuit. Air never crosses circuits through a plain line.`;
    }
    if (this.openLinesAt(b).length === 0) return `${b.name} already has its line.`;
    return `Both are ${CIRC_NAME[ca[0]]}, but ${a.name} doesn't feed ${b.name}. Think about where its air has to go next.`;
  }

  /** A port that still needs a line, and where it goes. Uses the selected port if it has one. */
  hint(): { from: Port; to: Port; toName: string } | null {
    let line = this.sel ? this.openLinesAt(this.sel)[0] : undefined;
    let from = this.sel;
    if (!line || !from) {
      line = this.job.lines.find((l) => this.open.has(l));
      if (!line) return null;
      from = this.portOf(line, 0)!;
    }
    const end: 0 | 1 = from.lines.includes(`${line}:0`) ? 1 : 0;
    const to = this.portOf(line, end)!;
    this.hints++;
    this.sel = from;
    this.reveal = to.id;
    this.paint();
    return { from, to, toName: this.endName(line, end) };
  }

  /** Ports that glow as the place to connect to: all of them in guided mode, a hinted one otherwise. */
  glowing(): Set<number> {
    const t = this.mode === 'guided' ? this.targets(this.sel) : this.targets(this.sel).filter((q) => q.id === this.reveal);
    return new Set(t.map((q) => q.id));
  }

  paint(hover: number | null = null, cam?: THREE.Camera) {
    const now = performance.now();
    const glow = this.glowing();
    const pulse = 0.5 + 0.5 * Math.sin(now / 160);
    for (const p of this.ports) {
      const m = p.mesh.material as THREE.MeshBasicMaterial;
      const hm = p.halo.material as THREE.MeshBasicMaterial;
      const open = this.portOpen(p);
      p.mesh.visible = open;
      const flash = this.flash && this.flash.id === p.id && now < this.flash.until;
      const sel = this.sel === p, isT = glow.has(p.id);
      // the core is the circuit color, the ring says what the port is doing right now
      m.color.set(CIRC[this.circsOf(p)[0] as keyof typeof CIRC]?.lt ?? '#ffffff');
      hm.color.set(flash ? '#ff3b30' : sel ? '#ffffff' : isT ? '#3dff8a' : hover === p.id ? '#ffd27a' : '#0a0a0a');
      hm.opacity = isT ? 0.5 + 0.5 * pulse : 0.95;
      // constant size on screen: about 10 px across whatever the zoom
      const k = cam ? Math.max(0.6, cam.position.distanceTo(p.pos) * 0.17) : 1;
      const dimmed = !!this.sel && !sel && !isT && this.mode === 'guided';
      m.opacity = dimmed ? 0.35 : 0.95;
      p.mesh.scale.setScalar(k * (sel || hover === p.id ? 1.6 : isT ? 1.35 + 0.25 * pulse : flash ? 1.5 : 1));
    }
  }
}
