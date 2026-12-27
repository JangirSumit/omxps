import * as THREE from "three";
import { Kit, C, plate, sign, rng, contact } from "./kit.js";
import { stage, ringRoad } from "./diorama.js";
import * as V from "./vehicles.js";
import { get, take } from "./fleet.js";
import { containers, reachStacker } from "./port.js";

/* Miniatures at the top of the inner pages. Only servicesDrive moves (js/mini.js);
   the others are drawn once as still pictures (stills.js). */
const smooth = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const GRASS = 0xc3cba6, LINE = 0xf5f3ee;
export const tree = (k, x, z, s = 1, y = 0) => k.cyl(0.12 * s, 0.18 * s, 1.8 * s, x, y + 0.9 * s, z, 0x9a7a5c, "y", 7).add(new THREE.SphereGeometry(1.25 * s, 16, 11), 0x93a575, x, y + 2.5 * s, z).add(new THREE.SphereGeometry(0.85 * s, 14, 9), 0x82976a, x + 0.6 * s, y + 3.2 * s, z + 0.3 * s);
const put = (root, v, x, z, ry = 0, y = 0.15) => { v.position.set(x, y, z); v.rotation.y = ry; root.add(v); return v; };
/* Warehouse with its doors facing +z; centre of the front wall at x, z. */
export function warehouse(k, root, x, z, w, d, h, doors) {
  k.rbox(w, h, d, x, 0.1, z - d / 2, 0xf1ece0, 0.12).box(w + 0.16, 0.5, d + 0.16, x, h - 1.3, z - d / 2, C.red).rbox(w + 0.5, 0.35, d + 0.5, x, h + 0.1, z - d / 2, 0xd9d3c5, 0.08);
  for (let i = -w / 2 + 0.3; i < w / 2; i += 0.7) k.box(0.08, h - 1.5, 0.08, x + i, 0.1, z + 0.02, 0xdcd4c3);
  const st = w / doors; for (let i = 0; i < doors; i++) { const X = x - w / 2 + st * (i + 0.5); k.rbox(3, 3.3, 0.2, X, 0.1, z + 0.06, C.dark, 0.05); for (let j = 0; j < 3; j++) k.box(2.7, 0.28, 0.1, X, 2.4 + j * 0.31, z + 0.16, C.steel); k.rbox(3.4, 0.16, 1.5, X, 3.6, z + 0.7, C.rust, 0.05); }
  const pw = Math.min(7.4, w * 0.6); k.box(pw + 0.3, pw * 0.41 + 0.3, 0.3, x, h + 0.3, z - 0.05, 0xd9d3c5); root.add(plate(pw, x, h + 0.45 + pw * 0.205, z + 0.13));
}

/** Services: loading bays, with vehicles arriving and leaving around them. */
export function loadingBay() {
  const S = stage(40, 30, 108, 3.4), { k, root } = S, road = ringRoad(k, 34.5, 24.5, 7);
  k.rbox(26, 0.16, 16.4, 0, 0, 0, C.concrete, 0.06); warehouse(k, root, 0, -2.6, 22, 5.2, 6.4, 5);
  for (let i = 0; i < 4; i++) k.box(5, 0.26, 2.6, -8 + i * 5.4, 6.5, -5.2, 0x3d5673);
  for (const [x, z, n] of [[10.6, 0.4, 0], [10.6, 1.9, 2], [9.1, 0.4, 2], [1.6, -0.6, 0], [-11.4, 4.6, 0], [-11.4, 6, 1]]) V.pallet(k, x, 0.16, z, n);
  [[-6.6, 6.4], [3, 1.2, C.blue], [7.6, 5.6], [11.6, 4, C.blue], [-1.6, 5.2, C.white]].forEach((p) => V.worker(k, p[0], 0.16, p[1], p[2]));
  for (const [x, z] of [[-18, -13], [18, -13], [-18.4, 13.2], [18.4, 13]]) tree(k, x, z, 0.8); root.add(k.build());
  put(root, take("lcv"), -8.8, 1.8, -Math.PI / 2); put(root, take("box"), -4.4, 4, -Math.PI / 2).scale.setScalar(0.94); put(root, V.forklift(), 4.6, 2.6, 0.4, 0.16); put(root, take("lcv"), 8.6, 4.4, -0.2);
  const cars = ["cont", "tarp", "box"].map(take); cars.forEach((v) => root.add(v));
  return { scene: S.scene, update(t, turn, cam, asp) { cars.forEach((v, i) => road.ride(v, 24 + t * 3 + [0, 38, 74][i])); S.aim(turn, cam, asp); } };
}

/** Truckload: a stretch of highway with full trucks in both directions. */
export function highway(flow) {
  const S = stage(46, 27, 116, 2.6), { k, root } = S, q = rng(7);
  k.rbox(45, 0.12, 26, 0, 0, 0, GRASS, 0.05); for (const z of flow ? [-2.6] : [-2.6, 7.4]) { k.box(45.4, 0.1, 8.2, 0, 0.08, z, C.asphalt); for (const s of [-3.7, 3.7]) k.box(45.4, 0.02, 0.14, 0, 0.18, z + s, LINE); for (let x = -21; x < 22; x += 3.6) k.box(1.7, 0.02, 0.13, x, 0.18, z, LINE); }
  k.rbox(45, 0.4, 1.1, 0, 0.1, 2.4, 0xd3ccbe, 0.08); for (let i = 0; i < 15; i++) k.add(new THREE.SphereGeometry(0.62, 12, 9), i % 2 ? 0x93a575 : 0x82976a, -21 + i * 3, 0.8, 2.4);
  // low hills behind the road
  for (const [x, w, n] of [[-13, 15, 4], [3, 12, 3], [15.6, 12, 4]]) for (let j = 0; j < n; j++) k.rbox(w * (1 - j * 0.2), 1, 4.6 * (1 - j * 0.17), x + j * 0.4, 0.1 + j * 0.9, -10.3, [0xb7c199, 0xc3cba6, 0xd3d6b8, 0xe6e3cf][j], 0.4);
  for (let i = 0; i < 9; i++) tree(k, -20 + i * 5 + q() * 1.6, 12.4, 0.5 + q() * 0.2); for (const x of [-21, -4.6, 9, 21.4]) tree(k, x, -8, 0.8);
  // overhead sign
  for (const z of [-7.2, 2.4]) k.box(0.4, 7.6, 0.4, 6, 0.1, z, C.steelD); k.box(0.4, 0.5, 10, 6, 7.5, -2.4, C.steelD); root.add(k.build());
  const b = sign("DELHI  ·  JAIPUR  ·  MUMBAI", 8.6, 1.5, "#1f6b4a", "#ffffff"); b.position.set(6.3, 6.7, -2.4); b.rotation.y = Math.PI / 2; root.add(b);
  put(root, take("box"), 13, 5.4); if (!flow) put(root, take("tarp"), -3.4, 9.4); put(root, take("drums"), -15.6, 5.4); put(root, take("cont"), -9, -4.6, Math.PI); put(root, take("open"), 13.4, -0.6, Math.PI);
  return { scene: S.scene, root, update(t, turn, cam, asp) { S.aim(turn, cam, asp); } };
}

/** Containers: a yard crane moving a box between the stack and a trailer. */
export function containerYard() {
  const S = stage(43, 33, 128, 6), { k, root } = S;
  k.rbox(42, 0.14, 32, 0, 0, 0, C.concrete, 0.05).box(42, 0.05, 4.6, 0, 0.12, 3, 0xbdb8ac).box(42, 0.06, 6, 0, 0.12, 11.6, C.asphalt); for (let x = -20; x < 21; x += 3.4) k.box(1.6, 0.02, 0.14, x, 0.19, 11.6, LINE); for (const z of [0.6, 5.4]) for (let x = -20.4; x < 20; x += 1.5) k.box(0.9, 0.02, 0.15, x + 0.4, 0.17, z, C.yellow);
  const list = [], rows = [-10.4, -7.8, -5.2, -2.6], high = [[3, 4, 3, 2], [3, 3, 3, 2], [4, 3, 2, 1]], q = rng(23);
  [-13, 0, 13].forEach((x, i) => rows.forEach((z, j) => { for (let h = 0; h < high[i][j]; h++) list.push([x, 0.14 + h * 2.6, z, Math.floor(q() * 9)]); })); root.add(containers(list));
  // crane frame
  const Z0 = -13.2, Z1 = 7.6; for (const x of [-4, 4]) for (const z of [Z0, Z1]) k.box(0.8, 16.4, 0.8, x, 1.4, z, C.yellow).cyl(0.75, 0.75, 0.7, x, 0.88, z, C.tyre, "z", 18).cyl(0.36, 0.36, 0.74, x, 0.88, z, C.steel, "z", 14);
  for (const x of [-2.4, 2.4]) k.box(0.9, 1.4, Z1 - Z0 + 2, x, 17.6, (Z0 + Z1) / 2, C.yellow); for (const z of [Z0, Z1]) k.box(9, 0.8, 0.9, 0, 17, z, C.yellow).box(9, 0.7, 0.7, 0, 1.7, z, C.yellow).bar([-4, 2.3, z], [4, 9.6, z], 0.24, C.steelD);
  for (let i = 0; i < 9; i++) k.box(1, 0.1, 0.8, 4.8, 2.4 + i * 1.7, Z1 + (i % 2 ? 0.4 : -0.4), C.steelD);
  // gate office
  k.rbox(4.2, 2.8, 3, 17.4, 0.14, 5.2, C.white, 0.1).box(4.4, 0.25, 3.2, 17.4, 2.9, 5.2, C.red).pane(2.6, 1, 0.06, 17.4, 1.3, 6.72).pane(0.06, 1, 1.8, 19.52, 1.3, 5.2);
  [[-7.4, 5.9], [9.8, 6.4, C.blue], [13.6, 7.2], [-13, 6.8, C.white]].forEach((p) => V.worker(k, p[0], 0.16, p[1], p[2])); root.add(k.build());
  put(root, take("empty"), 1.9, 3, 0, 0.17); put(root, take("cont"), -9.4, 11.6, 0, 0.18); put(root, reachStacker(), 10.4, 11.4, 0, 0.18);
  const TX = 0, tk = new Kit(); tk.rbox(6.4, 0.9, 2.6, 0, 19, 0, C.white, 0.15).rbox(1.6, 1.7, 1.6, 2.4, 15.6, 1.4, C.white, 0.15).pane(1.66, 0.9, 1.66, 2.4, 16.1, 1.4); const trolley = tk.build(); root.add(trolley);
  const cb = new Kit(); for (const x of [-2.6, 2.6]) for (const z of [-0.8, 0.8]) cb.cyl(0.06, 0.06, 1, x, 0.5, z, C.dark, "y", 6); const cable = cb.build(); root.add(cable);
  const b = new Kit(); b.corrugated(12.2, 2.6, 2.44, 0, 0, 0, C.rust, C.rustD); const load = b.build(); load.add(plate(4.4, 0, 1.36, 1.25)); const sp = new Kit().box(12, 0.4, 0.5, 0, 0, 0, C.yellow).box(6.5, 0.6, 2, 0, 0.2, 0, C.yellow).box(0.5, 0.4, 2.4, 5.8, 0, 0, C.yellow).box(0.5, 0.4, 2.4, -5.8, 0, 0, C.yellow).build(); root.add(load, sp);
  const low = 0.14 + 2 * 2.6 + 0.03, bed = 1.42, top = 11;
  return { scene: S.scene, update(t, turn, cam, asp) {
    // 22 seconds: lift, cross, lower onto the trailer, wait, and back again
    const u = ((t + 4) % 22) / 11, f = u > 1 ? 2 - u : u, z = -2.6 + 5.6 * smooth((f - 0.3) / 0.35), y = f < 0.45 ? low + (top - low) * smooth((f - 0.08) / 0.24) : top + (bed - top) * smooth((f - 0.63) / 0.27);
    load.position.set(TX, y, z); sp.position.set(TX, y + 2.62, z); trolley.position.z = z; cable.position.set(TX, y + 3.4, z); cable.scale.y = 19 - y - 3.4; S.aim(turn, cam, asp);
  } };
}

/** Heavy lift: the machine convoy, always under way while the roadside passes. */
export function heavyLift() {
  const L = 49, S = stage(L, 20, 117, 3.2), { k, root } = S;
  k.rbox(L - 0.8, 0.12, 19.2, 0, 0, 0, GRASS, 0.05).box(L - 0.4, 0.1, 11, 0, 0.08, 0, C.asphalt); for (const z of [-5, 5]) k.box(L - 0.4, 0.02, 0.16, 0, 0.18, z, LINE); root.add(k.build());
  const convoy = [[V.machineTrailer(), 0], [V.heavyTractor(C.red), 17.3], [V.heavyTractor(C.teal), -15.2]].map(([v, x]) => put(root, v, x - 1, 0.4));
  // the roadside: grows in at the front edge, shrinks away at the back
  const kinds = [() => { const m = new Kit(); tree(m, 0, 0, 1); return m.build(); }, () => { const m = new Kit(); tree(m, 0, 0, 0.8); m.add(new THREE.SphereGeometry(0.7, 12, 9), 0xa9b688, 1.7, 0.5, 0.6); return m.build(); }, () => { const m = new Kit(); m.box(0.26, 6.6, 0.26, 0, 0, 0, C.woodD).box(0.2, 0.2, 2.4, 0, 5.7, 0, C.woodD); for (const z of [-1, 0, 1]) m.cyl(0.08, 0.08, 0.3, 0, 6.05, z, C.white, "y", 8); return m.build(); }, () => { const m = new Kit(); m.rbox(0.7, 1.1, 0.3, 0, 0, 0, C.white, 0.12).box(0.72, 0.34, 0.32, 0, 0.78, 0, C.yellow); return m.build(); }].map((f) => f());
  const side = [], add = (n, x, z, s = 1) => { const m = kinds[n].clone(); m.position.set(0, 0.12, z); root.add(m); side.push({ m, x, s }); };
  for (let i = 0; i < 5; i++) { add(2, i * 9.5, -6.8); add(0, i * 9.5 + 4, -8.4, 0.9); add(1, i * 9.5 + 7.6, -8, 0.85); add(i % 2 ? 1 : 0, i * 9.5 + 2, 8.2, 0.6); } for (let i = 0; i < 3; i++) add(3, i * 15.8 + 7, 6.3);
  const dash = new Kit().box(2, 0.02, 0.16, 0, 0, 0, LINE).build(false); for (const z of [-3.4]) for (let i = 0; i < 11; i++) { const m = dash.clone(); m.position.set(0, 0.185, z); root.add(m); side.push({ m, x: i * 4.32, s: 1, flat: true }); }
  const span = 47.5;
  return { scene: S.scene, update(t, turn, cam, asp) {
    const d = t * 2.6; for (const o of side) { const x = (((o.x - d) % span) + span) % span, e = smooth(Math.min(x, span - x) / 2.6); o.m.position.x = x - span / 2; o.m.visible = e > 0.01; if (o.flat) o.m.scale.set(Math.max(e, 0.01), 1, 1); else o.m.scale.setScalar(Math.max(e * o.s, 0.01)); }
    for (const v of convoy) { v.userData.wheels.forEach((w) => (w.rotation.z = -d / v.userData.r)); v.userData.body.position.y = 0.012 * Math.sin(t * 7 + v.position.x); } S.aim(turn, cam, asp);
  } };
}

/** Fleet: one of each type, side by side from the smallest to the longest. */
export function lineup() {
  const S = stage(28, 35, 110, 1.4, 0.72, 0.56), { k, root } = S;
  k.rbox(27, 0.14, 34, 0, 0, 0, C.concrete, 0.05); for (let i = 0; i < 8; i++) k.box(25, 0.02, 0.16, 0, 0.14, 16.2 - i * 4.75 + 0.3, 0xf8f6f0);
  const row = [["lcv", 2.7], ["tarp", 5.2], ["open", 5.2], ["box", 5.6], ["cont", 7.8], ["empty", 7.8], ["low", 11.1]];
  row.forEach(([n, front], i) => put(root, take(n), 12.3 - front, 14.1 - i * 4.75, 0, 0.16)); V.worker(k, -1.4, 0.14, 14.4); V.worker(k, -2.6, 0.14, 13.6, C.blue); root.add(k.build());
  return { scene: S.scene, update(t, turn, cam, asp) { S.aim(turn, cam, asp); } };
}

/** Track: one consignment on its way between two branches. */
export function route() {
  const S = stage(42, 31, 114, 3.6), { k, root } = S, q = rng(5);
  k.rbox(41, 0.12, 30, 0, 0, 0, GRASS, 0.05);
  const P = [[-13, -8.4], [-6, -8], [-1, -4], [-5, 1.6], [-9.6, 6], [-4, 10.4], [4, 8.6], [8.4, 3], [13.6, 1.6]].map(([x, z]) => new THREE.Vector3(x, 0, z)), c = new THREE.CatmullRomCurve3(P, false, "centripetal"), N = 170, pts = c.getSpacedPoints(N), st = c.getLength() / N;
  for (let i = 0; i < N; i++) { const a = pts[i], b = pts[i + 1], g = Math.atan2(-(b.z - a.z), b.x - a.x), x = (a.x + b.x) / 2, z = (a.z + b.z) / 2; k.box(st + 0.7, 0.08, 4, x, 0.09 + (i % 2) * 0.002, z, C.asphalt, [0, g, 0]); if (i % 4 < 2) k.box(st, 0.02, 0.2, x, 0.175, z, i / N < 0.6 ? C.red : LINE, [0, g, 0]); }
  const depot = (x, z) => { k.rbox(9, 0.1, 9, x, 0.08, z, C.concrete, 0.04); warehouse(k, root, x, z - 0.2, 8, 4, 4.6, 2); }; depot(-15, -8.8); depot(15.4, 0.2);
  const pin = (x, z, s, y, col) => { k.cyl(0.95 * s, 0.02, 2.1 * s, x, y + 1.05 * s, z, col, "y", 36).add(new THREE.SphereGeometry(1.12 * s, 32, 22), col, x, y + 2.6 * s, z).add(new THREE.SphereGeometry(0.62 * s, 24, 16), C.white, x + 0.42 * s, y + 2.85 * s, z + 0.58 * s); };
  const at = c.getPointAt(0.6), F = c.getPointAt(0.655), B = c.getPointAt(0.545); pin(at.x, at.z, 1.7, 5.2, C.red);
  for (const u of [0.2, 0.41]) { const p = c.getPointAt(u); k.cyl(0.8, 0.8, 0.16, p.x, 0.22, p.z, C.white, "y", 28).cyl(0.48, 0.48, 0.2, p.x, 0.24, p.z, C.red, "y", 24); }
  for (const [x, z, s] of [[5, -11, 1.1], [8, -9.4, 0.8], [11.4, -11.6, 1], [2.4, -9, 0.7], [16.6, -8.6, 0.9], [-17, 3, 1], [-15, 6.6, 0.8], [-17.6, 11, 1.1], [-13, 12.6, 0.7], [1, 2, 0.8], [3.4, -1, 1], [16, 10.6, 1], [12.4, 12.6, 0.8], [18, 6.4, 0.7]]) tree(k, x, z, s * (0.9 + q() * 0.2), 0.05); root.add(k.build());
  put(root, take("box"), at.x, at.z, Math.atan2(-(F.z - B.z), F.x - B.x), 0.17);
  return { scene: S.scene, update(t, turn, cam, asp) { S.aim(turn, cam, asp); } };
}

/** Supply chain: goods arriving, stored on racks and sent out in smaller vehicles. */
export function supplyChain(flow) {
  const S = stage(43, 32, 121, 3), { k, root } = S, X = 13, Z = -13.4;
  k.rbox(42, 0.12, 31, 0, 0, 0, C.concrete, 0.05).box(27, 0.06, 17.6, 0, 0.1, -4.8, 0xe4dccb); if (!flow) k.box(42.2, 0.05, 6.4, 0, 0.1, 11, C.asphalt); if (!flow) for (let x = -20; x < 21; x += 3.4) k.box(1.6, 0.02, 0.14, x, 0.16, 11, LINE);
  // back and side wall, open towards the viewer
  k.box(X * 2 + 0.4, 7.4, 0.24, 0, 0.1, Z, 0xebe5d8).box(X * 2 + 0.5, 0.5, 0.3, 0, 7.2, Z, C.red).box(0.24, 7.4, 15, -X - 0.1, 0.1, Z + 7.5, 0xebe5d8).box(0.3, 0.5, 15, -X - 0.1, 7.2, Z + 7.5, C.red); for (let x = -X + 0.4; x < X; x += 0.7) k.box(0.08, 7, 0.06, x, 0.1, Z + 0.15, 0xdcd4c3);
  root.add(plate(5.6, 0, 8.9, Z + 0.1)); k.box(5.9, 2.6, 0.24, 0, 7.6, Z - 0.05, 0xd9d3c5);
  // racks
  const q = rng(31); for (const z of [-11.6, -7.4]) for (let i = 0; i < 6; i++) { const x = -10.6 + i * 3.6; for (const dz of [-0.6, 0.6]) k.box(0.14, 5.6, 0.14, x, 0.14, z + dz, C.blue); if (i === 5) continue; for (let h = 0; h < 3; h++) { const y = 0.14 + h * 1.75; if (h) for (const dz of [-0.6, 0.6]) k.box(3.6, 0.16, 0.1, x + 1.8, y - 0.14, z + dz, 0xe8752a); for (const d of [1, 2.55]) if (q() < 0.86) V.pallet(k, x + d, y, z, q() < 0.6 ? 0 : 2); } }
  // packing line and goods waiting to go
  k.box(9, 0.14, 1.2, 1.5, 0.95, -3, C.steelD); for (let i = 0; i < 6; i++) for (const s of [-0.5, 0.5]) k.box(0.1, 0.85, 0.1, -2.6 + i * 1.64, 0.12, -3 + s, C.dark); for (let i = 0; i < 5; i++) k.rbox(0.9, 0.62, 0.8, -2 + i * 1.8, 1.09, -3, i % 2 ? 0xcfa36c : 0xc4955c, 0.04);
  for (const [x, z, n] of [[8.6, 1.6, 0], [10, 1.6, 0], [8.6, 3, 2], [-9.8, 1.2, 1], [-9.8, 2.6, 0]]) V.pallet(k, x, 0.16, z, n);
  [[-1.4, -1.6], [3.8, -1.5, C.blue], [6.9, 2.4], [-7.6, 3.4, C.white], [1, 4.6, C.blue]].forEach((p) => V.worker(k, p[0], 0.16, p[1], p[2]));
  for (const [x, z] of [[17.6, -12], [18.4, -7], [-18.4, -11], [-18, -4.6]]) tree(k, x, z, 0.85); root.add(k.build());
  put(root, V.forklift(), -5.4, 0.8, 0.3, 0.16); put(root, take("cont"), -9.4, flow ? 8.6 : 11); put(root, take("lcv"), 6.6, flow ? 8.6 : 9.8); put(root, take("lcv"), 13.6, flow ? 8.6 : 9.8); put(root, take("box"), 16.6, flow ? 0.4 : 2.4, -Math.PI / 2 + 0.02).scale.setScalar(0.94);
  return { scene: S.scene, root, update(t, turn, cam, asp) { S.aim(turn, cam, asp); } };
}

/** Other services: containers, a heavy machine and project cargo in one yard. */
export function everyLoad(flow) {
  const S = stage(45, 34, 126, 3.4), { k, root } = S;
  k.rbox(44, 0.14, 33, 0, 0, 0, C.concrete, 0.05).box(44.2, 0.05, 7, 0, 0.12, 1.6, C.asphalt); for (const z of [-1.7, 4.9]) k.box(44.2, 0.02, 0.15, 0, 0.18, z, C.yellow);
  const list = [], hi = [[3, 3], [3, 2], [2, 1]]; [-14.6, -1.9].forEach((x, i) => [-14, -11.4, -8.8].forEach((z, j) => { for (let h = 0; h < hi[j][i]; h++) list.push([x, 0.14 + h * 2.6, z, [0, 3, 2, 4, 0, 5, 8, 1, 3][(i * 4 + j * 2 + h) % 9]]); })); root.add(containers(list)); put(root, reachStacker(), 10.6, -9.8, Math.PI / 12, 0.16);
  // project cargo in front: steel, crates and a vessel on stands
  for (let h = 0; h < 3; h++) for (let i = 0; i < 4; i++) k.box(7, 0.26, 0.4, -16, 0.16 + h * 0.4, (flow ? 5.5 : 9) + i * 0.66, [0x8c5a45, 0x7d848a, 0x8c5a45][h]);
  k.rbox(2.6, 2, 2.2, -9.6, 0.16, flow ? 6.5 : 9.6, C.wood, 0.05).rbox(2, 1.5, 1.8, flow ? -6.6 : -9.4, 0.16, flow ? 6.5 : 12.6, C.wood, 0.05); V.vessel(k, 15.6, 1.95, flow ? 6.5 : 11.4, 5.4, 0.95);
  [[-11.6, 7], [11.4, flow ? 6.6 : 8.4, C.blue], [6.2, -5.4], [flow ? -20.8 : -18, 6.6, C.white], [flow ? 8.4 : 9.8, flow ? 6.2 : 13.6]].forEach((p) => V.worker(k, p[0], 0.16, p[1], p[2])); root.add(k.build());
  put(root, V.machineTrailer(), -7, 1.6, 0, 0.17); put(root, V.heavyTractor(C.red), 10.3, 1.6, 0, 0.17); put(root, take("open"), 2.6, flow ? 10 : 11.2, 0, 0.16);
  return { scene: S.scene, root, update(t, turn, cam, asp) { S.aim(turn, cam, asp); } };
}

/** Fleet cards: a single vehicle on a small base. */
export function single(name, L) {
  const S = stage(L + 3, 6.4, (L + 3) * 2.2 + 12, 1, 0.5, 0.36); S.k.rbox(L + 2.2, 0.12, 5.6, 0, 0, 0, C.asphalt, 0.05); for (const z of [-2.4, 2.4]) S.k.box(L + 2, 0.02, 0.12, 0, 0.12, z, LINE); S.root.add(S.k.build());
  const v = put(S.root, take(name), 0, 0, 0, 0.14), b = new THREE.Box3().setFromObject(v.userData.body); v.position.x = -(b.min.x + b.max.x) / 2;
  return { scene: S.scene, update(t, turn, cam, asp) { S.aim(turn, cam, asp); } };
}

/** Services: the three scenes joined by a road, with one truck driving through them. update(p) takes 0 to 1. */
export function* servicesDrive() {
  const scene = new THREE.Scene(), X = [0, 68, 134];
  scene.add(new THREE.HemisphereLight(0xe9f0fa, 0xd6cdbd, 2.2));
  const sun = new THREE.DirectionalLight(0xfff5e6, 2.1), e = 46; sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 2.5; sun.shadow.normalBias = 0.05; sun.shadow.intensity = 0.8;
  Object.assign(sun.shadow.camera, { left: -e, right: e, top: e, bottom: -e, near: 1, far: 150 }); scene.add(sun, sun.target);
  // each scene is shifted so that its open lane lies on z = 0
  for (const n of ["lcv", "box", "cont", "tarp", "open", "low"]) { get(n); yield; }
  for (const [i, [make, lane]] of [[highway, 9.4], [supplyChain, 12.6], [everyLoad, 14]].entries()) { const { root } = make(true); root.position.set(X[i], 0, -lane); scene.add(root); yield; }
  // one unbroken two-lane road through all three: the truck keeps to z = 0, the others to z = -4
  const k = new Kit(), A = -60, B = 204, L = B - A, M = (A + B) / 2;
  k.rbox(L, 1.12, 11.2, M, -1.12, -1.3, 0xe6dcc6, 0.35).box(L, 0.1, 8.2, M, 0.07, -2, C.asphalt).box(L, 0.14, 1.9, M, 0, 3.05, GRASS);
  for (const z of [-5.7, 1.7]) k.box(L, 0.02, 0.14, M, 0.17, z, LINE); for (let x = A + 2; x < B; x += 3.6) k.box(1.7, 0.02, 0.13, x, 0.17, -2, LINE);
  for (let x = 25; x < B; x += 5.4) tree(k, x, 3.05, 0.55 + 0.12 * Math.sin(x * 2.3)); scene.add(k.build());
  const under = contact(L + 3, 15, 0.4); under.position.set(M, -1.14, -0.9); scene.add(under);
  const lead = put(scene, take("box"), 0, 0, 0, 0.17), T = [[0, -15], [0.2, 4], [0.45, 60], [0.57, 80], [0.8, 126], [1, 144]];
  const drive = (p) => { let i = 0; while (i < T.length - 2 && p > T[i + 1][0]) i++; const sl = (j) => (j <= 0 || j >= T.length - 1 ? (j <= 0 ? 80 : 60) : (2 * ((T[j][1] - T[j - 1][1]) / (T[j][0] - T[j - 1][0])) * ((T[j + 1][1] - T[j][1]) / (T[j + 1][0] - T[j][0]))) / ((T[j][1] - T[j - 1][1]) / (T[j][0] - T[j - 1][0]) + (T[j + 1][1] - T[j][1]) / (T[j + 1][0] - T[j][0]))), [a, A] = T[i], [b, B] = T[i + 1], h = b - a, t = (p - a) / h, u = t * t, w = u * t; return (2 * w - 3 * u + 1) * A + (w - 2 * u + t) * h * sl(i) + (3 * u - 2 * w) * B + (w - u) * h * sl(i + 1); };
  return { scene, sun, update(p, cam, asp) {
    const x = drive(p), c = X[1] * smooth((p - 0.17) / 0.29) + (X[2] - X[1]) * smooth((p - 0.55) / 0.27), away = Math.sin(Math.PI * smooth((p - 0.17) / 0.29)) + Math.sin(Math.PI * smooth((p - 0.55) / 0.27));
    lead.position.x = x; lead.userData.wheels.forEach((w) => (w.rotation.z = -x / lead.userData.r)); lead.userData.body.position.y = 0.012 * Math.sin(x * 0.9);
    // between scenes the camera drops a little closer to the truck
    const d = Math.max(122, 96 / (0.3527 * asp)) * (1 - 0.14 * away), a = 0.62 - 0.1 * away, q = 0.5 - 0.07 * away, tx = c + (x - c) * 0.35 * away, tz = -8.5 + 5 * away;
    cam.position.set(tx + Math.sin(a) * Math.cos(q) * d, Math.sin(q) * d + 2.6, tz + Math.cos(a) * Math.cos(q) * d); cam.lookAt(tx, 2.6, tz);
    const s = Math.round(tx); sun.target.position.set(s, 0, -6); sun.position.set(s - 32, 42, 24);
  } };
}
