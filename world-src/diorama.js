import * as THREE from "three";
import { Kit, C, contact } from "./kit.js";
import * as V from "./vehicles.js";
import { take } from "./fleet.js";

const PI = Math.PI;
/* The same background, fog and lights as the big world, so the graphics chip can use what it has already prepared. */
const paper = (scene) => { scene.background = new THREE.Color(0xf3f1ec); scene.fog = new THREE.Fog(0xf3f1ec, 5000, 9000); return scene; };
/* Shared base, light and camera for the Our Focus miniatures. */
export function stage(W, D, dist, look = 4, a = 0.62, p = 0.5) {
  const scene = paper(new THREE.Scene()), root = new THREE.Group(); scene.add(root);
  scene.add(new THREE.HemisphereLight(0xe9f0fa, 0xd6cdbd, 2.2));
  const sun = new THREE.DirectionalLight(0xfff5e6, 2.1); sun.position.set(-32, 42, 30); sun.castShadow = true; const e = W * 0.78;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 2.5; sun.shadow.normalBias = 0.04; sun.shadow.intensity = 0.8;
  Object.assign(sun.shadow.camera, { left: -e, right: e, top: e, bottom: -e, near: 1, far: 130 }); scene.add(sun);
  const c = contact(W * 1.14, D * 1.2, 0.5); c.position.y = -1.12; root.add(c);
  const k = new Kit(); k.rbox(W, 1.1, D, 0, -1.1, 0, 0xe6dcc6, 0.35);
  return { scene, root, k, aim(turn, camera, aspect) { root.rotation.y = turn; const d = dist * (aspect < 1.2 ? 1.2 : 1); camera.position.set(Math.sin(a) * Math.cos(p) * d, Math.sin(p) * d + look, Math.cos(a) * Math.cos(p) * d); camera.lookAt(0, look, 0); } };
}
/* Rounded road around the edge of a base, with trucks following it. */
export function ringRoad(k, w, d, r) {
  const L = [w - 2 * r, (PI * r) / 2, d - 2 * r, (PI * r) / 2], T = 2 * (L[0] + L[1] + L[2] + L[3]);
  const at = (s, o = new THREE.Vector3()) => {
    s = ((s % T) + T) % T; let i = 0; const seg = [...L, ...L]; while (s > seg[i]) s -= seg[i++];
    const X = w / 2 - r, Z = d / 2 - r, a = s / r;
    return [() => o.set(-X + s, 0, Z + r), () => o.set(X + Math.sin(a) * r, 0, Z + Math.cos(a) * r), () => o.set(X + r, 0, Z - s), () => o.set(X + Math.cos(a) * r, 0, -Z - Math.sin(a) * r), () => o.set(X - s, 0, -Z - r), () => o.set(-X - Math.sin(a) * r, 0, -Z - Math.cos(a) * r), () => o.set(-X - r, 0, -Z + s), () => o.set(-X - Math.cos(a) * r, 0, Z + Math.sin(a) * r)][i]();
  };
  const N = 150, st = T / N; for (let i = 0; i < N; i++) { const a = at(i * st), b = at((i + 1) * st), g = Math.atan2(-(b.z - a.z), b.x - a.x); k.box(st + 0.55, 0.08, 4, (a.x + b.x) / 2, 0.06 + (i % 2) * 0.002, (a.z + b.z) / 2, C.asphalt, [0, g, 0]); if (i % 3 === 0) k.box(st * 0.9, 0.02, 0.1, (a.x + b.x) / 2, 0.145, (a.z + b.z) / 2, 0xf5f3ee, [0, g, 0]); }
  const F = new THREE.Vector3(), B = new THREE.Vector3();
  return { T, ride(v, s) { const u = v.userData; at(s + u.front, F); at(s + u.rear, B); v.position.lerpVectors(B, F, -u.rear / (u.front - u.rear)); v.position.y = 0.15; v.rotation.y = Math.atan2(-(F.z - B.z), F.x - B.x); u.wheels.forEach((w) => (w.rotation.z = -s / u.r)); } };
}
const beam = (k, x, z, h, y = 0.1) => k.box(0.5, h, 0.14, x, y, z - 0.2, C.steelD).box(0.5, h, 0.14, x, y, z + 0.2, C.steelD).box(0.14, h, 0.4, x, y, z, C.steelD);

/** "Engineering": the craned heat exchanger from the current Our Focus photo, as a miniature. */
function* engineering() {
  const scene = paper(new THREE.Scene()), root = new THREE.Group(); scene.add(root);
  scene.add(new THREE.HemisphereLight(0xeaf1fb, 0xd6cdbd, 2.2));
  const sun = new THREE.DirectionalLight(0xfff5e6, 2.1); sun.position.set(-26, 34, 24); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 2.5; sun.shadow.normalBias = 0.04; sun.shadow.intensity = 0.8;
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 100 }); scene.add(sun);
  const k = new Kit(), X = 11, Z = 7;
  k.rbox(26, 1.1, 18, 0, -1.1, 0, 0xe6dcc6, 0.35).rbox(25.2, 0.12, 17.2, 0, 0, 0, C.concrete, 0.05);
  for (let x = -12; x < 12; x += 1.6) k.box(0.9, 0.02, 0.16, x + 0.5, 0.12, 3.6, C.yellow);
  yield;
  // back and side walls of the works, left open towards the viewer
  for (let x = -X; x < X; x += 0.55) k.box(0.3, 10.6, 0.1, x + 0.28, 0.1, -Z - 0.02, 0xdcd5c5);
  k.box(X * 2, 10.6, 0.2, 0, 0.1, -Z - 0.15, 0xebe5d8).box(0.2, 10.6, 10, -X, 0.1, -Z + 5, 0xebe5d8);
  for (let i = 0; i < 6; i++) k.pane(2.4, 1.3, 0.12, -8.7 + i * 3.5, 8, -Z + 0.02);
  for (const x of [-X, -X / 3, X / 3, X]) for (const z of [-Z, Z - 1.2]) {
    if (z > 0 && Math.abs(x) < X) continue;
    k.box(0.5, 9.6, 0.14, x, 0.1, z - 0.2, C.steelD).box(0.5, 9.6, 0.14, x, 0.1, z + 0.2, C.steelD).box(0.14, 9.6, 0.4, x, 0.1, z, C.steelD).box(0.9, 0.14, 0.9, x, 0.1, z, C.steelD);
  }
  for (const z of [-Z, Z - 1.2]) k.box(X * 2 + 0.6, 0.6, 0.35, 0, 9.6, z, C.steelD).box(X * 2 + 0.6, 0.12, 0.12, 0, 10.2, z, C.dark);
  yield;
  // stock on the floor
  for (let i = 0; i < 3; i++) k.cyl(0.62, 0.62, 5, -7.4, 0.75, -5.4 + i * 1.32, C.steel, "x", 28); k.cyl(0.62, 0.62, 5, -7.4, 1.86, -4.75, C.steel, "x", 28);
  V.pallet(k, 7, 0.1, -5, 0); V.pallet(k, 8.5, 0.1, -5, 0); V.pallet(k, 8.5, 0.1, -3.6, 2);
  k.rbox(2.2, 1.6, 1.4, 4, 0.1, -5.2, C.wood, 0.04).box(2.3, 0.1, 0.1, 4, 0.8, -4.46, C.woodD);
  V.worker(k, -6.6, 0.12, 3.4); V.worker(k, 1.2, 0.12, 4.9, C.blue); V.worker(k, 7.8, 0.12, 4.4); V.worker(k, -3.8, 0.12, -3.4, C.blue);
  yield; root.add(yield* k.pieces()); yield;
  const truck = V.openTruck(null, C.blue); truck.position.set(0.4, 0.12, 0.7); root.add(truck);
  const b = new Kit();
  for (const x of [-0.6, 0.6]) b.box(0.4, 0.8, Z * 2 - 0.6, x, 10.3, -0.6, C.yellow);
  for (const z of [-Z, Z - 1.2]) b.box(2.4, 0.5, 0.6, 0, 10.25, z, C.dark);
  b.rbox(1.9, 0.6, 1.5, 0, 11.1, 0.7, C.red, 0.1);
  const bridge = b.build(); bridge.position.x = -0.9; root.add(bridge);
  const h = new Kit(); V.vessel(h, 0, 0, 0, 4.9, 0.72);
  for (const s of [-1, 1]) h.bar([s * 1.3, 0.72, 0], [0, 2.7, 0], 0.09, 0xd98b35);
  h.rbox(0.4, 0.6, 0.3, 0, 2.6, 0, C.yellow, 0.08);
  const load = h.build(); root.add(load);
  const cable = new Kit().cyl(0.045, 0.045, 1, -0.12, 0.5, 0, C.dark, "y", 6).cyl(0.045, 0.045, 1, 0.12, 0.5, 0, C.dark, "y", 6).build(); root.add(cable);
  const c = contact(29.5, 21.5, 0.5); c.position.y = -1.12; root.add(c);
  return {
    scene,
    update(t, turn, camera, aspect) {
      const y = 3.75 + 0.75 * Math.sin(t * 0.55); load.position.set(-0.9, y, 0.7); load.rotation.y = Math.sin(t * 0.4) * 0.03;
      cable.position.set(-0.9, y + 3.1, 0.7); cable.scale.y = 11.2 - (y + 3.1);
      root.rotation.y = turn;
      const d = aspect < 1.2 ? 98 : 82, p = 0.5, a = 0.62;
      camera.position.set(Math.sin(a) * Math.cos(p) * d, Math.sin(p) * d + 2.6, Math.cos(a) * Math.cos(p) * d); camera.lookAt(0, 4.4, 0);
    },
  };
}

/** Project Assignments: many loads arriving in order at a plant being built. */
function* projects() {
  const S = stage(40, 30, 111, 4.6), { k, root } = S, road = ringRoad(k, 34.5, 24.5, 7);
  k.rbox(26, 0.16, 16.4, 0, 0, 0, 0xd8cbb0, 0.06);
  yield;
  // steel frame going up: finished bays on the left, open ones on the right
  for (let i = 0; i < 5; i++) for (const z of [-6, -1]) { const h = i < 3 ? 9 : i < 4 ? 6 : 3; beam(k, -10 + i * 3.6, z, h); k.box(1.1, 0.3, 1.1, -10 + i * 3.6, 0.1, z, C.concrete); }
  for (const y of [3, 6, 9]) { const n = y === 3 ? 4 : y === 6 ? 3 : 2; for (const z of [-6, -1]) k.box(n * 3.6 + 0.4, 0.42, 0.3, -10 + n * 1.8, y - 0.3, z, C.steelD); for (let i = 0; i <= n; i++) k.box(0.3, 0.42, 5, -10 + i * 3.6, y - 0.3, -3.5, C.steelD); if (y < 9) k.box(n * 3.6, 0.14, 4.8, -10 + n * 1.8, y + 0.1, -3.5, C.concrete); }
  for (let x = -10; x < -3; x += 0.5) k.box(0.3, 5.6, 0.1, x + 0.2, 3.2, -6.3, 0xe6dfd0);
  V.vessel(k, -6.6, 1.7, -3.5, 4.6, 0.72); k.cyl(0.95, 0.95, 2.2, -4.6, 4.3, -3.5, C.vessel, "y", 28).cyl(0.6, 0.95, 0.4, -4.6, 5.6, -3.5, C.vessel, "y", 28);
  yield;
  // site stock and office
  k.rbox(5.4, 2.5, 2.4, 7.8, 0.12, -6, C.white, 0.08).box(5.5, 0.2, 2.5, 7.8, 2.6, -6, C.rust).pane(3.6, 0.9, 0.06, 7.4, 1.2, -4.78);
  for (let i = 0; i < 4; i++) k.box(6, 0.26, 0.3, -7.6, 0.14 + (i > 2 ? 0.3 : 0), 3.2 + (i % 3) * 0.55, C.steelD); k.rbox(2.2, 1.5, 1.7, -1.6, 0.12, 4.2, C.wood, 0.04).rbox(1.6, 1.2, 1.5, 0.7, 0.12, 4.4, C.wood, 0.04); V.pallet(k, 10.6, 0.12, 1, 2); V.pallet(k, 10.6, 0.12, 2.6, 0);
  [[-3, 1.8], [3, 0.6, C.blue], [9, -2.8, C.white], [-9.6, 1.2], [5.6, 5.2, C.blue]].forEach((p) => V.worker(k, p[0], 0.14, p[1], p[2]));
  yield;
  // tower crane mast
  const mx = 5.2, mz = -1.4; k.box(2.6, 0.5, 2.6, mx, 0.1, mz, C.concrete); for (const a of [-0.55, 0.55]) for (const b of [-0.55, 0.55]) k.box(0.16, 14, 0.16, mx + a, 0.5, mz + b, C.yellow);
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) k.bar([mx - 0.55 * s, 0.6 + i * 1.55, mz + 0.55], [mx + 0.55 * s, 2.15 + i * 1.55, mz + 0.55], 0.09, C.yellow).bar([mx + 0.55, 0.6 + i * 1.55, mz - 0.55 * s], [mx + 0.55, 2.15 + i * 1.55, mz + 0.55 * s], 0.09, C.yellow);
  yield; root.add(yield* k.pieces()); yield;
  const j = new Kit(); j.rbox(1.5, 1.5, 1.4, 0.4, 0, 0.9, C.white, 0.1).pane(0.06, 0.8, 1.1, 1.16, 0.5, 0.9).box(1.3, 0.4, 1.3, 0, -0.2, 0, C.dark).box(0.3, 3.2, 0.3, 0, 0, 0, C.yellow);
  for (const z of [-0.4, 0.4]) j.box(17, 0.16, 0.16, 4.4, 1.2, z, C.yellow); j.box(12.6, 0.16, 0.16, 6.5, 2, 0, C.yellow); for (let i = 0; i < 14; i++) for (const s of [-1, 1]) j.bar([0.4 + i * 0.88, 1.28, 0.4 * s], [0.84 + i * 0.88, 2.08, 0], 0.07, C.yellow); j.bar([0, 3.2, 0], [9, 2.1, 0], 0.07, C.dark).bar([0, 3.2, 0], [-3.6, 1.4, 0], 0.07, C.dark).box(1.6, 1.4, 1.2, -3.4, 0.3, 0, C.steelD);
  const jib = j.build(); jib.position.set(mx, 14.4, mz); root.add(jib);
  const h = new Kit(); h.box(0.05, 7, 0.05, 0, 0.9, 0, C.dark).bar([-1.6, 0.3, 0], [0, 1, 0], 0.05, C.dark).bar([1.6, 0.3, 0], [0, 1, 0], 0.05, C.dark).box(3.8, 0.36, 0.3, 0, 0, 0, C.rust); const hook = h.build(); jib.add(hook);
  const trucks = ["cont", "open", "box", "tarp"].map(take); yield; trucks.forEach((t) => root.add(t));
  return { scene: S.scene, update(t, turn, camera, aspect) {
    trucks.forEach((v, i) => road.ride(v, t * 3.2 + (i * road.T) / 4)); const a = 2.7 + 0.55 * Math.sin(t * 0.22); jib.rotation.y = a; hook.position.set(8.6, -6.6 + 0.8 * Math.sin(t * 0.35), 0); hook.rotation.y = -a * 0.6; S.aim(turn, camera, aspect);
  } };
}

/** Petrochemicals: columns, tanks and pipe racks, with supplies moving through. */
function* petro() {
  const S = stage(40, 30, 111, 4.8), { k, root } = S, road = ringRoad(k, 34.5, 24.5, 7), ST = 0xc9ced0, PIPE = [C.steel, 0x7fa0ad, C.rust, 0xd9d2c2];
  k.rbox(26, 0.16, 16.4, 0, 0, 0, C.concrete, 0.06);
  const column = (x, z, r, h, n) => { k.cyl(r * 1.25, r * 1.4, 0.9, x, 0.55, z, 0xb9b3a6, "y", 28).cyl(r, r, h, x, 1 + h / 2, z, ST, "y", 32); k.add(new THREE.SphereGeometry(r, 28, 12, 0, PI * 2, 0, PI / 2), ST, x, 1 + h, z); for (let i = 1; i <= n; i++) { const y = 1 + (h * i) / (n + 0.4); k.cyl(r + 0.5, r + 0.5, 0.1, x, y, z, C.yellow, "y", 28).cyl(r + 0.05, r + 0.05, 0.16, x, y - 0.5, z, 0xa9b0b3, "y", 28); for (let a = 0; a < 12; a++) k.box(0.05, 0.6, 0.05, x + Math.cos(a * 0.524) * (r + 0.46), y, z + Math.sin(a * 0.524) * (r + 0.46), C.yellow); k.add(new THREE.TorusGeometry(r + 0.46, 0.035, 5, 32), C.yellow, x, y + 0.62, z, [PI / 2, 0, 0]); } k.box(0.4, h, 0.08, x + r + 0.12, 1, z + 0.3, C.dark).cyl(0.2, 0.2, h * 0.86, x - r - 0.3, 1 + h * 0.43, z + 0.2, C.steel, "y", 12); };
  column(-9.6, -4.6, 1.15, 13, 4); column(-5.8, -5.2, 0.85, 10, 3); column(-2.6, -5, 1.3, 7.4, 2);
  yield;
  // storage: a sphere on legs and two tanks
  k.add(new THREE.SphereGeometry(2.3, 36, 24), C.white, 3, 3.6, -4.4); k.add(new THREE.TorusGeometry(2.32, 0.09, 6, 44), C.red, 3, 3.6, -4.4, [PI / 2, 0, 0]); for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2; k.cyl(0.13, 0.13, 3.6, 3 + Math.cos(a) * 2.1, 1.8, -4.4 + Math.sin(a) * 2.1, C.steelD, "y", 10); }
  for (const [x, z, r, h] of [[8.6, -4.6, 2.2, 3.6], [10.2, 1.3, 1.6, 2.7]]) { k.cyl(r, r, h, x, 0.1 + h / 2, z, C.white, "y", 40).cyl(0.2, r + 0.06, 0.5, x, 0.35 + h, z, 0xd9d3c5, "y", 40).cyl(r + 0.03, r + 0.03, 0.3, x, h - 0.4, z, C.rust, "y", 40); for (let i = 0; i < 9; i++) { const a = 0.2 + i * 0.17; k.box(0.5, 0.06, 0.36, x + Math.cos(a) * (r + 0.24), 0.4 + (i * h) / 9.4, z + Math.sin(a) * (r + 0.24), C.yellow, [0, -a, 0]); } }
  yield;
  // pipe rack with a loading bay
  for (let i = 0; i < 6; i++) { const x = -11 + i * 3.5; for (const z of [-1.4, 0.6]) k.box(0.22, 3.6, 0.22, x, 0.1, z, C.steelD); k.box(0.2, 0.2, 2.3, x, 2.2, -0.4, C.steelD).box(0.2, 0.2, 2.3, x, 3.6, -0.4, C.steelD); }
  for (const y of [2.52, 3.92]) for (let i = 0; i < 4; i++) k.cyl(0.14, 0.14, 18.4, -2.3, y, -1.15 + i * 0.5, PIPE[(i + (y > 3 ? 1 : 0)) % 4], "x", 12);
  for (const [x, z, y] of [[-9.6, -3.4, 3.92], [-5.8, -4.3, 2.52], [-2.6, -3.7, 3.92], [3, -2.2, 2.52]]) k.bar([x, y, z], [x, y, -0.9], 0.24, C.steel);
  V.vessel(k, -7.4, 1.6, 4, 4.4, 0.62); V.vessel(k, -1.6, 1.6, 4, 4.4, 0.62); k.rbox(3.6, 2.6, 2.6, 4.8, 0.12, 4.2, C.white, 0.08).box(3.7, 0.2, 2.7, 4.8, 2.7, 4.2, C.rust).pane(2.2, 0.8, 0.06, 4.6, 1.3, 5.52);
  yield;
  // flare stack
  k.cyl(0.16, 0.28, 13.4, 12, 6.8, -6.6, C.steel, "y", 12).cyl(0.3, 0.2, 0.6, 12, 13.6, -6.6, C.dark, "y", 14); for (const a of [0.4, 2.5, 4.6]) k.bar([12, 9.5, -6.6], [12 + Math.cos(a) * 1.7, 0.2, -6.6 + Math.sin(a) * 1.2], 0.05, C.steelD);
  [[0.9, 2.1], [7, 1.6, C.blue], [-4.4, 1.9], [8, 5.6, C.white]].forEach((p) => V.worker(k, p[0], 0.14, p[1], p[2])); yield; root.add(yield* k.pieces()); yield;
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 12), new THREE.MeshBasicMaterial({ color: 0xff9a3c })); flame.position.set(12, 14.4, -6.6); root.add(flame);
  const steam = Array.from({ length: 7 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10), new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, depthWrite: false })); root.add(m); return m; });
  const trucks = ["drums", "box", "tarp"].map(take); yield; trucks.forEach((t) => root.add(t));
  return { scene: S.scene, update(t, turn, camera, aspect) {
    trucks.forEach((v, i) => road.ride(v, t * 3.2 + (i * road.T) / 3)); const f = 1 + 0.16 * Math.sin(t * 9) + 0.1 * Math.sin(t * 23); flame.scale.set(1 / f, 1.7 * f, 1 / f); flame.position.x = 12 + 0.06 * Math.sin(t * 7);
    steam.forEach((m, i) => { const a = (t * 0.13 + i / 7) % 1; m.position.set(-2.6 + a * 2.4, 9.8 + a * 4.6, -5 - a * 0.6); m.scale.setScalar(0.5 + a * 1.9); m.material.opacity = 0.7 * Math.min(1, a * 6) * (1 - a); }); S.aim(turn, camera, aspect);
  } };
}

/** Steel Plants: a glowing slab on the rollers, coils craned onto a trailer. */
function* steel() {
  const S = stage(38, 25, 104, 5), { k, root } = S, X = 16.6, Z = -10.6, coil = (kit, x, y, z) => { kit.cyl(1.05, 1.05, 1.7, x, y, z, 0xaeb6bb, "z", 40).cyl(0.42, 0.42, 1.74, x, y, z, 0x3c4046, "z", 24); for (const s of [-1, 1]) for (const r of [0.6, 0.78, 0.94]) kit.add(new THREE.TorusGeometry(r, 0.02, 4, 36), 0x7f888e, x, y, z + s * 0.86); for (const o of [-0.45, 0.45]) kit.cyl(1.065, 1.065, 0.1, x, y, z + o, 0x4a5056, "z", 40); };
  k.rbox(37.2, 0.12, 24.2, 0, 0, 0, C.concrete, 0.05); for (let x = -17; x < 17; x += 1.7) k.box(1, 0.02, 0.16, x + 0.5, 0.12, 1.5, C.yellow).box(1, 0.02, 0.16, x + 0.5, 0.12, 9.6, C.yellow);
  yield;
  // mill wall, columns and crane rail
  for (let x = -X; x < X; x += 0.62) k.box(0.32, 11, 0.1, x + 0.3, 0.1, Z - 0.02, 0xd3ccbd); k.box(X * 2, 11, 0.2, 0, 0.1, Z - 0.16, 0xe3dccd); for (let i = 0; i < 8; i++) k.pane(3, 1.2, 0.12, -14.2 + i * 4.06, 8.6, Z + 0.02);
  for (const x of [-X, -X / 3, X / 3, X]) beam(k, x, Z + 0.7, 10.4); for (const x of [-X, X]) beam(k, x, 10, 10.4); for (const z of [Z + 0.7, 10]) k.box(X * 2 + 0.6, 0.6, 0.35, 0, 10.4, z, C.steelD).box(X * 2 + 0.6, 0.12, 0.12, 0, 11, z, C.dark);
  yield;
  // furnace, roller table and mill stand along the back
  k.rbox(5.4, 5.4, 4.6, -13.2, 0.12, -7, 0x8a6a58, 0.15).box(5.5, 0.4, 4.7, -13.2, 3.6, -7, C.steelD).box(0.2, 1.3, 2.3, -10.45, 1, -7, C.dark).cyl(0.7, 0.85, 5, -14, 7.6, -8, C.steelD, "y", 24);
  for (let i = 0; i < 29; i++) k.cyl(0.24, 0.24, 2.5, -9.8 + i * 0.78, 1.1, -7, C.steelD, "z", 14); for (const z of [-8.4, -5.6]) k.box(23.4, 0.6, 0.24, 1.2, 0.7, z, 0x5b6670); for (let i = 0; i < 9; i++) k.box(0.3, 0.8, 3, -9.4 + i * 2.7, 0.1, -7, C.steelD);
  for (const z of [-9, -5]) k.rbox(2.2, 5, 1, 1.4, 0.12, z, 0x4f8d86, 0.12); k.rbox(2.4, 1.1, 5, 1.4, 5, -7, 0x3d726d, 0.12).cyl(0.62, 0.62, 3.1, 1.4, 2.25, -7, C.steel, "z", 28).cyl(0.75, 0.75, 3.1, 1.4, 3.75, -7, C.steel, "z", 28);
  yield;
  // stock
  for (let i = 0; i < 4; i++) coil(k, -14.6 + i * 2.35, 1.17, -0.9); for (let i = 0; i < 3; i++) coil(k, -13.4 + i * 2.35, 3.05, -0.9); for (let h = 0; h < 4; h++) for (let i = 0; i < 5; i++) k.box(6.4, 0.18, 0.44, 12, 0.2 + h * 0.34, -2.6 + i * 0.56, [0x8c5a45, 0x7d848a][h % 2]);
  [[-8, 2.6], [5.8, 2.2, C.blue], [9.6, 2.4], [-1.2, -3.4, C.white]].forEach((p) => V.worker(k, p[0], 0.12, p[1], p[2])); yield; root.add(yield* k.pieces()); yield;
  const hot = new THREE.Mesh(new THREE.BoxGeometry(1, 0.32, 1.7), new THREE.MeshBasicMaterial({ color: 0xff7a2a })), glow = contact(10, 6, 0.55); glow.material = glow.material.clone(); glow.material.color.setHex(0xff7a2a); hot.position.set(0, 1.5, -7); root.add(hot, glow);
  yield;
  // trailer with two coils already on; the crane sets the third
  const v = take("empty"); v.position.set(0.6, 0.12, 5.7); root.add(v); const ld = new Kit(); for (const x of [-6.2, -3.3]) { coil(ld, x, 2.32, 0); ld.box(2, 0.2, 1.9, x, 1.24, 0, C.woodD); } ld.box(2, 0.2, 1.9, 1.6, 1.24, 0, C.woodD); v.add(ld.build());
  const b = new Kit(); for (const x of [-0.75, 0.75]) b.box(0.45, 0.9, 19.8, x, 11.1, 0, C.yellow); for (const z of [Z + 0.7, 10]) b.box(2.8, 0.5, 0.6, 0, 11, z, C.dark); const br = b.build(); root.add(br);
  const tk = new Kit().rbox(2, 0.7, 1.6, 0, 11.9, 0, C.red, 0.1), tr = tk.build(); root.add(tr); const l = new Kit(); coil(l, 0, 0, 0); l.box(0.3, 1.5, 0.3, 0, 0.9, 0, C.yellow).box(0.3, 0.3, 2.3, 0, 1.4, 0, C.yellow); for (const s of [-1, 1]) l.box(0.24, 1.7, 0.18, 0, -0.2, s * 1.05, C.yellow); const load = l.build(); root.add(load);
  const cb = new Kit(); for (const x of [-0.12, 0.12]) cb.cyl(0.04, 0.04, 1, x, 0.5, 0, C.dark, "y", 6); const cable = cb.build(); root.add(cable);
  return { scene: S.scene, update(t, turn, camera, aspect) {
    const a = (t * 0.09) % 1, x0 = -10.4 + a * 24, len = 6, l0 = Math.max(-10.4, x0 - len), l1 = Math.min(12.4, x0); hot.visible = l1 - l0 > 0.05; hot.scale.x = Math.max(0.05, l1 - l0); hot.position.x = (l0 + l1) / 2; glow.position.set(hot.position.x, 0.2, -4.6); glow.scale.x = Math.max(0.2, (l1 - l0) / 6); glow.visible = hot.visible;
    const q = 0.5 - 0.5 * Math.cos(t * 0.3), e = q * q * (3 - 2 * q), x = -5.4 + 7.6 * e, z = 1.4 + 4.3 * e, y = 6.6 - 2.6 * Math.max(0, e - 0.75) * 4 * 0.6; br.position.x = x; tr.position.set(x, 0, z); load.position.set(x, y, z); cable.position.set(x, y + 1.7, z); cable.scale.y = 11.9 - y - 1.7; S.aim(turn, camera, aspect);
  } };
}
export const MINIS = { engineering, projects, petro, steel };
