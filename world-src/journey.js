import * as THREE from "three";
import { Kit, C, plate, rng } from "./kit.js";
import { warehouse, tree } from "./heroes.js";
import { containers } from "./port.js";
import * as V from "./vehicles.js";
import { take, get } from "./fleet.js";

/* Track: the road from pickup to delivery. Only drawn as pictures (stills.js): the road once for wide screens and once
   for phones, and the truck from 36 sides. On the page js/init.js moves the truck picture along the road. */
const UP = (43 * Math.PI) / 180, FIELD = 0xc9d0b0, LINE = 0xf5f3ee;
/* x to the right, z down the page. free: places kept empty for the words. */
const LAY = {
  wide: { big: 1.35, W: 150, w: 1800, h: 2300, r: 4.6, path: [[46, -26], [43, 4], [34, 36], [6, 62], [-30, 82], [-40, 104], [-22, 128], [14, 144], [36, 163], [24, 187], [-8, 201], [-33, 216], [-40, 246], [-41, 270]], office: [60, 34], dock: [-63, 104], end: [-64, 212], pin: [-22, 222], river: 128, stops: [20, 100, 160, 219],
    free: [[-68, 0, 0, 66], [4, 82, 70, 128], [-70, 134, -2, 186], [4, 194, 70, 240]], fields: [[58, 74, 26, 14], [-58, 74, 22, 10], [60, 146, 18, 20], [54, 180, 28, 9]] },
  tall: { big: 1.1, W: 62, w: 1000, h: 3560, r: 4, path: [[25, -24], [25, 6], [24, 26], [8, 46], [-15, 60], [-24, 80], [-24, 100], [-14, 120], [10, 134], [24, 152], [25, 172], [15, 192], [-10, 206], [-24, 222], [-25, 246], [-25, 262], [-25, 300]], office: [-15, 40], dock: [16, 114], end: [14, 262], pin: [-11, 262], river: 194, stops: [16, 92, 164, 252],
    free: [[-31, 0, 18, 26], [-17, 68, 31, 96], [-31, 142, 17, 172], [-17, 214, 31, 246]], fields: [[24, 66, 12, 8], [-24, 128, 11, 9], [22, 206, 16, 8]] },
};
// the layout above was drawn for a camera at 52 degrees; a lower camera needs a longer road
for (const L of Object.values(LAY)) { const f = Math.sin((52 * Math.PI) / 180) / Math.sin(UP), z = (list, ...at) => list.forEach((p) => at.forEach((i) => (p[i] *= f))); z(L.path, 1); z(L.free, 1, 3); z(L.fields, 1, 3); [L.office, L.dock, L.end, L.pin].forEach((p) => (p[1] *= f)); L.river *= f; L.stops = L.stops.map((v) => v * f); }
const lights = (scene, x, z, E) => { const s = new THREE.DirectionalLight(0xffeccf, 2.1); s.castShadow = true; s.shadow.mapSize.set(4096, 4096); s.shadow.radius = 2.6; s.shadow.normalBias = 0.05; s.shadow.intensity = 0.82; Object.assign(s.shadow.camera, { left: -E, right: E, top: E, bottom: -E, near: 1, far: 700 }); s.target.position.set(x, 0, z); s.position.set(x - 160, 220, z + 140); scene.add(new THREE.HemisphereLight(0xe9f0fa, 0xd6cdbd, 2.2), s, s.target); };
const floor = (scene, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.ShadowMaterial({ color: 0x4a3f2c, opacity: 0.3 })); m.rotation.x = -Math.PI / 2; m.position.set(0, 0, z); m.receiveShadow = true; scene.add(m); };
const camera = (W, H, z) => { const c = new THREE.OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, 1, 1400), y = 0; c.position.set(0, y + Math.sin(UP) * 600, z + Math.cos(UP) * 600); c.lookAt(0, y, z); return c; };
const curveOf = (L) => new THREE.CatmullRomCurve3(L.path.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, "centripetal");

export function road(kind) {
  const L = LAY[kind], H = (L.W * L.h) / L.w, zc = H / 2 / Math.sin(UP), scene = new THREE.Scene(), k = new Kit(), q = rng(17), c = curveOf(L), N = Math.round(c.getLength() / 1.4), pts = c.getSpacedPoints(N), st = c.getLength() / N;
  lights(scene, 0, zc, zc + 30); floor(scene, zc);
  for (const [x, z, w, d] of L.fields) { k.rbox(w, 0.1, d, x, 0, z, FIELD, 0.05); for (let i = -d / 2 + 1; i < d / 2; i += 1.6) k.box(w - 1, 0.06, 0.5, x, 0.09, z + i, 0xb4bd97); }
  // river with a bridge
  const wave = (x) => L.river + 5 * Math.sin(x / 15) - x * 0.1; { const p = []; for (let x = -L.W; x < L.W; x += 1.5) { const a = wave(x), b = wave(x + 1.5), w = 5; for (const v of [[x, a - w], [x, a + w], [x + 1.5, b - w], [x, a + w], [x + 1.5, b + w], [x + 1.5, b - w]]) p.push(v[0], 0.03, v[1]); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); k.add(g, 0xb5d2d8); }
  const flat = (o, w, h, col, y, gap) => { for (let i = 0; i < N; i++) { if (gap && i % 4 > 1) continue; const a = pts[i], b = pts[i + 1], g = Math.atan2(-(b.z - a.z), b.x - a.x), n = [Math.sin(g), Math.cos(g)]; k.box(st + (gap ? 0 : 0.8), h, w, (a.x + b.x) / 2 + n[0] * o, y + (i % 2) * 0.004, (a.z + b.z) / 2 + n[1] * o, col, [0, g, 0]); } };
  flat(0, L.r * 2 + 1.4, 0.08, 0xd9d2c4, 0.02); flat(0, L.r * 2, 0.1, C.asphalt, 0.06); flat(L.r - 0.6, 0.2, 0.03, LINE, 0.16); flat(-L.r + 0.6, 0.2, 0.03, LINE, 0.16); flat(0, 0.24, 0.03, LINE, 0.16, true);
  for (let i = 0; i < N; i++) { const a = pts[i], b = pts[i + 1], g = Math.atan2(-(b.z - a.z), b.x - a.x); if (Math.abs(a.z - wave(a.x)) < 8) for (const s of [-1, 1]) k.box(st + 0.2, 1.1, 0.5, a.x + Math.sin(g) * s * (L.r + 0.6), 0.1, a.z + Math.cos(g) * s * (L.r + 0.6), C.white, [0, g, 0]); }
  // drives from the yards to the road
  for (const [x, z] of [L.office, L.dock, L.end]) { const Z = z + 5.5, p = pts.reduce((a, b) => (Math.abs(b.z - Z) < Math.abs(a.z - Z) ? b : a)); k.box(Math.abs(p.x - x), 0.09, 6.4, (p.x + x) / 2, 0, Z, 0xcfc7b8); }
  // 1 booking office
  { const [x, z] = L.office; k.rbox(17, 0.12, 15, x, 0, z, C.concrete, 0.05).rbox(10, 6.4, 6.4, x, 0.1, z - 2.4, 0xf1ece0, 0.15).box(10.3, 0.7, 6.7, x, 5.9, z - 2.4, C.red).rbox(10.6, 0.3, 7, x, 6.6, z - 2.4, 0xd9d3c5, 0.08); for (const y of [1.3, 4]) for (const d of [-3.4, 0, 3.4]) if (y > 2 || d) k.pane(2.2, 1.4, 0.1, x + d, y, z + 0.84); k.rbox(2, 2.8, 0.2, x, 0.1, z + 0.86, C.dark, 0.05).rbox(3.4, 0.2, 1.6, x, 3.1, z + 1.5, C.rust, 0.05); scene.add(plate(5.4, x, 8.5, z + 0.9)); k.box(5.7, 2.5, 0.25, x, 7.15, z + 0.72, 0xd9d3c5); V.worker(k, x + 2.8, 0.12, z + 3.6); V.worker(k, x + 4.2, 0.12, z + 4.4, C.blue); V.pallet(k, x - 4.6, 0.12, z + 3.8, 0); }
  // 2 loading, 4 delivery
  const depot = (x, z, doors, w) => { k.rbox(w + 6, 0.12, 22, x, 0, z + 3, C.concrete, 0.05); warehouse(k, scene, x, z, w, 9, 6.6, doors); };
  { const [x, z] = L.dock, w = kind === "wide" ? 20 : 18; depot(x, z, 3, w); const v = take("cont"); v.position.set(x + w / 6 + 3, 0.12, z + 9.4); v.rotation.y = -Math.PI / 2; scene.add(v); const f = V.forklift(); f.position.set(x - 3.6, 0.12, z + 4.4); f.rotation.y = 0.5; scene.add(f); V.pallet(k, x - 7, 0.12, z + 3, 0); V.pallet(k, x - 7.4, 0.12, z + 5.6, 2); V.pallet(k, x - 0.4, 0.12, z + 7.4, 0); V.worker(k, x - 5, 0.12, z + 7.6); V.worker(k, x + 1, 0.12, z + 4, C.blue); }
  { const [x, z] = L.end; depot(x, z, 3, kind === "wide" ? 20 : 18); V.pallet(k, x - 6, 0.12, z + 4, 0); V.pallet(k, x - 3.4, 0.12, z + 4.4, 2); V.worker(k, x + 2, 0.12, z + 6); V.worker(k, x + 5, 0.12, z + 5, C.blue); const v = take("lcv"); v.position.set(x + 5.6, 0.12, z + 10.4); v.rotation.y = 0.2; scene.add(v); }
  { const [x, z] = L.pin, s = 2.3; k.cyl(1.9, 1.9, 0.14, x, 0.1, z, C.white, "y", 36).cyl(0.95 * s, 0.02, 2.1 * s, x, 0.2 + 1.05 * s, z, C.red, "y", 36).add(new THREE.SphereGeometry(1.12 * s, 32, 22), C.red, x, 0.2 + 2.6 * s, z).add(new THREE.SphereGeometry(0.6 * s, 24, 16), C.white, x + 0.3 * s, 0.2 + 2.8 * s, z + 0.66 * s); }
  // trees, clear of the road, the buildings and the words
  const spots = [[...L.office, 14], [...L.dock, 19], [...L.end, 19], [...L.pin, 7]], in4 = (x, z) => L.free.some((f) => x > f[0] - 3 && x < f[2] + 3 && z > f[1] - 2 && z < f[3] + 4) || L.fields.some((f) => Math.abs(x - f[0]) < f[2] / 2 + 1.4 && Math.abs(z - f[1]) < f[3] / 2 + 1.4); let n = 0;
  const all = []; for (let i = 0; i < 1500 && n < (kind === "wide" ? 90 : 46); i++) { const x = (q() - 0.5) * (L.W + 6), z = q() * zc * 2.04 - 2; if (in4(x, z) || Math.abs(z - wave(x)) < 7 || spots.some((s) => Math.hypot(s[0] - x, s[1] - z) < s[2]) || pts.some((p) => Math.hypot(p.x - x, p.z - z) < L.r + 3.4) || all.some((t) => Math.hypot(t[0] - x, t[1] - z) < 4)) continue; tree(k, x, z, 1.1 + q() * 0.8); all.push([x, z]); n++; }
  scene.add(k.build()); return { scene, cam: camera(L.W, H, zc), w: L.w, h: L.h };
}
/* The way of the truck: left and top in percent of the picture, and which of the 36 pictures to show. */
export function way(kind) {
  const L = LAY[kind], H = (L.W * L.h) / L.w, c = curveOf(L), out = [], M = 150; let t0 = 0; while (c.getPointAt(t0).z < L.stops[0]) t0 += 0.002; let t1 = t0; while (c.getPointAt(t1).z < L.stops[3]) t1 += 0.002;
  for (let i = 0; i <= M; i++) { const t = t0 + ((t1 - t0) * i) / M, d = c.getTangentAt(t), p = c.getPointAt(t).add(new THREE.Vector3(d.z, 0, -d.x).multiplyScalar(L.r * 0.46)); out.push([+((p.x / L.W + 0.5) * 100).toFixed(2), +(((p.z * Math.sin(UP)) / H) * 100).toFixed(2), Math.min(35, Math.max(0, Math.round((Math.atan2(d.z, d.x) * 180) / Math.PI / 5)))]); }
  return { size: +(((22 * L.big) / L.W) * 100).toFixed(2), stops: L.stops.map((z) => +(((z * Math.sin(UP)) / H) * 100).toFixed(1)), way: out };
}
/* One side of the truck: i = 0 drives to the right, 18 straight down, 35 almost to the left. */
export function side(i) {
  const scene = new THREE.Scene(), v = get("cont"); lights(scene, 0, 0, 24); floor(scene, 0); const g = new THREE.Group(); v.position.set(0, 0, 0); g.add(v); g.rotation.y = (-i * 5 * Math.PI) / 180; scene.add(g); return { scene, cam: camera(22, 22, 0) };
}
/* Contact: a short road with two empty signs. The page writes the cities on them. */
export function signs(kind) {
  const W = kind === "wide" ? 64 : 40, H = 13, scene = new THREE.Scene(), k = new Kit(), at = kind === "wide" ? 20 : 11.5, w = kind === "wide" ? 17 : 15; lights(scene, 0, 0, 44); floor(scene, 0);
  k.box(120, 0.08, 7.4, 0, 0, 3, 0xd3ccbe).box(120, 0.1, 6.4, 0, 0.02, 3, C.asphalt); for (let x = -58; x < 60; x += 3.4) k.box(1.7, 0.02, 0.14, x, 0.13, 3, LINE); for (const z of [0.2, 5.8]) k.box(120, 0.02, 0.14, 0, 0.13, z, LINE);
  for (const s of [-1, 1]) { for (const d of [-w / 2 + 2, w / 2 - 2]) k.box(0.36, 3, 0.36, s * at + d, 0, -2.4, 0x8b9095); k.rbox(w, 6.4, 0.3, s * at, 2.2, -2.2, C.white, 0.14).rbox(w - 0.5, 5.9, 0.3, s * at, 2.45, -2.14, 0x1f6a48, 0.12); }
  const T = kind === "wide" ? [[-31, -3, 1.1], [-8, -4.4, 1.3], [-4, -3, 0.9], [2, -4.8, 1.4], [7.6, -3.2, 1], [31, -3.4, 1.2]] : [[0, -3.4, 0.9]]; T.forEach(([x, z, s]) => tree(k, x, z, s)); scene.add(k.build());
  return { scene, cam: camera(W, H, -2.3), w: W * 24, h: H * 24 };
}
