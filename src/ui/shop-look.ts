// Shared "shop" look for the 3D labs: a workshop reflection map (overhead strip lights, a bright bay door, dark walls),
// a sealed concrete floor that fades into the background, a soft backdrop gradient and a three-point light rig.
// Everything is generated in code, so it needs no downloads and works offline.
import * as THREE from 'three';

const envCache: WeakMap<THREE.WebGLRenderer, THREE.Texture> = new WeakMap();

/** Workshop reflection map for PBR metal. Built once per renderer. */
export function shopEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const hit = envCache.get(renderer);
  if (hit) return hit;
  const room = new THREE.Scene();
  const wall = new THREE.MeshStandardMaterial({ color: 0x2a2b2e, roughness: 1, side: THREE.BackSide });
  const box = new THREE.Mesh(new THREE.BoxGeometry(18, 7, 14), wall);
  box.position.y = 3;
  room.add(box);
  // floor: a little lighter than the walls, so the underside of parts picks up bounce light
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(18, 14), new THREE.MeshStandardMaterial({ color: 0x4a4a4c, roughness: 1 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.49;
  room.add(floor);
  const glow = (r: number, g: number, b: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b) });
  // rows of fluorescent tubes overhead: the long highlights you see running along machined edges
  const tube = glow(9, 9, 8.6);
  for (let x = -6; x <= 6; x += 3) {
    for (const z of [-3.2, 0, 3.2]) {
      const t = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.06, 0.22), tube);
      t.position.set(x, 6.4, z);
      room.add(t);
    }
  }
  // open bay door on one side: a big soft daylight panel
  const door = new THREE.Mesh(new THREE.PlaneGeometry(6, 4), glow(2.2, 2.35, 2.6));
  door.position.set(0, 2, -6.95);
  room.add(door);
  // warm work lamp and a dim cool window on the other walls, so the metal never reads as flat grey
  const lamp = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), glow(6, 4.4, 2.6));
  lamp.position.set(8.95, 2.4, 2);
  lamp.rotation.y = -Math.PI / 2;
  room.add(lamp);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(3, 1.4), glow(1.2, 1.4, 1.8));
  win.position.set(-8.95, 3.4, -1);
  win.rotation.y = Math.PI / 2;
  room.add(win);
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(room, 0.035).texture;
  pm.dispose();
  room.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh) {
      m.geometry.dispose();
      (m.material as THREE.Material).dispose();
    }
  });
  envCache.set(renderer, tex);
  return tex;
}

/** Backdrop: dark charcoal at the top fading to black at the floor line. */
export function shopBackdrop(): THREE.Texture {
  const c = document.createElement('canvas');
  c.width = 2;
  c.height = 256;
  const g = c.getContext('2d')!;
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#1b1c20');
  gr.addColorStop(0.55, '#0c0d10');
  gr.addColorStop(1, '#050507');
  g.fillStyle = gr;
  g.fillRect(0, 0, 2, 256);
  const t = new THREE.CanvasTexture(c);
  t.encoding = THREE.sRGBEncoding;
  return t;
}

/** Small deterministic noise, so every page load draws the same floor. */
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function concreteCanvas(px: number, tile: number) {
  const c = document.createElement('canvas');
  c.width = c.height = px;
  const g = c.getContext('2d')!;
  const r = rng(7);
  g.fillStyle = '#232427';
  g.fillRect(0, 0, px, px);
  // broad trowel clouds, then fine aggregate speckle
  for (let i = 0; i < 260; i++) {
    const x = r() * px, y = r() * px, s = 30 + r() * 160;
    const gr = g.createRadialGradient(x, y, 0, x, y, s);
    const v = r() < 0.5 ? 255 : 0;
    gr.addColorStop(0, `rgba(${v},${v},${v},${0.035 + r() * 0.03})`);
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.fillRect(x - s, y - s, s * 2, s * 2);
  }
  for (let i = 0; i < px * px * 0.06; i++) {
    const v = r() < 0.5 ? 255 : 0;
    g.fillStyle = `rgba(${v},${v},${v},${0.05 + r() * 0.08})`;
    g.fillRect(r() * px, r() * px, 1 + (r() < 0.1 ? 1 : 0), 1);
  }
  // old oil drips: darker, smoother patches
  for (let i = 0; i < 6; i++) {
    const x = px * (0.25 + r() * 0.5), y = px * (0.25 + r() * 0.5), s = 20 + r() * 60;
    const gr = g.createRadialGradient(x, y, 0, x, y, s);
    gr.addColorStop(0, 'rgba(10,8,6,0.35)');
    gr.addColorStop(0.7, 'rgba(10,8,6,0.12)');
    gr.addColorStop(1, 'rgba(10,8,6,0)');
    g.fillStyle = gr;
    g.beginPath();
    g.ellipse(x, y, s, s * (0.5 + r() * 0.5), r() * 3, 0, Math.PI * 2);
    g.fill();
  }
  // saw-cut control joints
  g.strokeStyle = 'rgba(0,0,0,0.55)';
  g.lineWidth = 2;
  for (let k = tile; k < px; k += tile) {
    g.beginPath();
    g.moveTo(k, 0);
    g.lineTo(k, px);
    g.moveTo(0, k);
    g.lineTo(px, k);
    g.stroke();
  }
  return c;
}

function fadeCanvas(px: number) {
  const c = document.createElement('canvas');
  c.width = c.height = px;
  const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(px / 2, px / 2, px * 0.12, px / 2, px / 2, px / 2);
  gr.addColorStop(0, '#fff');
  gr.addColorStop(0.6, '#8a8a8a');
  gr.addColorStop(1, '#000');
  g.fillStyle = gr;
  g.fillRect(0, 0, px, px);
  return c;
}

/** Sealed concrete floor, size metres square, with joints every `joint` metres, fading out at the edges. */
export function shopFloor(size: number, joint = 1.5): THREE.Mesh {
  const px = 1024;
  const map = new THREE.CanvasTexture(concreteCanvas(px, Math.round((px * joint) / size)));
  map.encoding = THREE.sRGBEncoding;
  map.anisotropy = 4;
  const mat = new THREE.MeshStandardMaterial({
    map,
    alphaMap: new THREE.CanvasTexture(fadeCanvas(256)),
    transparent: true,
    depthWrite: false,
    roughness: 0.62,
    metalness: 0,
    envMapIntensity: 0.35,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
  m.rotation.x = -Math.PI / 2;
  m.receiveShadow = true;
  m.renderOrder = -1;
  m.userData.noPick = true;
  return m;
}

/** Soft dark disc right under a part: the contact shadow a shadow map is too coarse to draw. */
export function contactShadow(w: number, d: number, opacity = 0.6): THREE.Mesh {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(0,0,0,1)');
  gr.addColorStop(0.5, 'rgba(0,0,0,0.55)');
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity, depthWrite: false }),
  );
  m.rotation.x = -Math.PI / 2;
  m.renderOrder = 0;
  m.userData.noPick = true;
  return m;
}

/**
 * Three-point rig: warm key with soft shadows, cool fill, and a rim light from behind that separates the part
 * from the dark backdrop. Returned as loose lights (pages hide scene-level groups when they isolate a part). `reach` is the half-size of the shadow box in metres.
 */
export function shopLights(reach = 3): THREE.Light[] {
  const g: THREE.Light[] = [];
  g.push(new THREE.HemisphereLight(0xdfe6f2, 0x1a1a1e, 0.25));
  const key = new THREE.DirectionalLight(0xfff4e6, 1.5);
  key.position.set(3, 6, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  const sc = key.shadow.camera as THREE.OrthographicCamera;
  sc.left = sc.bottom = -reach;
  sc.right = sc.top = reach;
  sc.near = 1;
  sc.far = 15;
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.012;
  g.push(key);
  const fill = new THREE.DirectionalLight(0x9fb4ff, 0.3);
  fill.position.set(-4, 2, 3);
  g.push(fill);
  const rim = new THREE.DirectionalLight(0xffffff, 0.9);
  rim.position.set(-2, 3.5, -5);
  g.push(rim);
  return g;
}

/** Renderer settings for the look (filmic tone mapping, sRGB output, soft shadows). */
export function shopRenderer(r: THREE.WebGLRenderer, exposure = 0.95) {
  r.outputEncoding = THREE.sRGBEncoding;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = exposure;
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.physicallyCorrectLights = false;
}
