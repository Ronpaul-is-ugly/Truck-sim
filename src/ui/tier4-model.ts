// The Tier 4 engine model (tools/engine-model, Blender), loaded once and shared: the Engine page teardown, the
// multimeter's 3D harness levels and the truck views all add their own clones of the same scene.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import HARNESS from './engine-harness.json';
import { upgradeTier4 } from './tier4-upgrades';

export const TIER4_MODEL = 'models/tier4_engine.glb';
export { HARNESS };

/**
 * Where the model sits in the multimeter / truck engine frame (crank centerline 0.38 m above that frame's origin,
 * flywheel housing face at x = -0.905, which is where the truck's clutch housing bolts on). Model coordinates plus
 * this offset give the shared frame; the harness routes in engine-harness.json are in model coordinates.
 */
export const ENGINE_FRAME_OFFSET: [number, number, number] = [-0.214, 0.38, 0];

let model: Promise<THREE.Group> | null = null;

function fetchModel(): Promise<ArrayBuffer> {
  const get = (u: string) => fetch(new URL(u, document.baseURI)).then((r) => {
    // dev servers answer a missing file with the HTML page: treat that as missing too
    if (!r.ok || (r.headers.get('content-type') ?? '').includes('html')) throw new Error(String(r.status));
    return r;
  });
  // hosts that won't serve .glb (the Claude artifact preview) get the same bytes as base64 text
  return get(TIER4_MODEL)
    .catch(() => get('../' + TIER4_MODEL)) // pages one folder down (the stand-alone anatomy previews)
    .then((r) => r.arrayBuffer())
    .catch(() => get(TIER4_MODEL + '.b64.txt').then((r) => r.text()).then((t) => Uint8Array.from(atob(t.trim()), (c) => c.charCodeAt(0)).buffer));
}

/** Load (once) and return the parsed model scene. Callers clone it; they must not change it. */
export function loadTier4Engine(): Promise<THREE.Group> {
  if (!model) {
    model = fetchModel().then((buf) => new Promise<THREE.Group>((res, rej) => {
      const gl = new GLTFLoader();
      gl.setMeshoptDecoder(MeshoptDecoder);
      gl.parse(buf, '', (g) => {
        upgradeTier4(g.scene);
        res(g.scene);
      }, rej);
    }));
    model.catch((e) => {
      console.warn('Tier 4 engine model failed to load', e);
      model = null;
    });
  }
  return model;
}

/** Walk up from o to the first ancestor (or o) whose userData has key. */
export function flagUp(o: THREE.Object3D | null, key: string): unknown {
  while (o) {
    if (o.userData[key] !== undefined) return o.userData[key];
    o = o.parent;
  }
  return undefined;
}
