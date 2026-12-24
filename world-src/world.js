import * as THREE from "three";
import { Kit, C, matte, plate, sign, contact, rng } from "./kit.js";
import * as V from "./vehicles.js";
import { take as copy } from "./fleet.js";
import { createPort, PORT } from "./port.js";
import { createNetwork } from "./network.js";
import { createClosing } from "./closing.js";

export const PAPER = 0xf3f1ec;
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

/* ---------- Highway: one centre line, everything else is an offset from it ---------- */
const H = new THREE.CatmullRomCurve3(
  [[-260, 39], [-120, 38], [-40, 38], [40, 38], [110, 33], [180, 18], [250, 8], [320, 12], [400, 26], [480, 33], [560, 34], [625, 48], [710, 72], [830, 90], [1000, 98], [1250, 102]].map((p) => v3(p[0], 0, p[1])), false, "centripetal");
H.arcLengthDivisions = 2600;
const HL = H.getLength();
function at(s, off = 0, y = 0) {
  const u = THREE.MathUtils.clamp(s / HL, 0, 1), p = H.getPointAt(u), t = H.getTangentAt(u);
  return v3(p.x + t.z * off, y, p.z - t.x * off);          // positive offset = left of travel
}
const LANE = 7.6, FAST = 3.2;
const samples = Array.from({ length: 420 }, (_, i) => at((i / 419) * HL));
const roadDist = (x, z) => samples.reduce((m, p) => Math.min(m, Math.hypot(p.x - x, p.z - z)), 1e9);
// quieter second road in the distance, with its own Omkara traffic
const B2 = new THREE.CatmullRomCurve3([[-300, -78], [-140, -66], [-20, -56], [110, -50], [230, -52], [330, -48], [410, -54], [462, -78], [478, -130], [466, -220], [450, -340]].map((p) => v3(p[0], 0, p[1])), false, "centripetal");
B2.arcLengthDivisions = 1200;
const B2L = B2.getLength();
const far = (s, off = 0, y = 0) => { const u = THREE.MathUtils.clamp(s / B2L, 0, 1), p = B2.getPointAt(u), t = B2.getTangentAt(u); return v3(p.x + t.z * off, y, p.z - t.x * off); };
const farPts = Array.from({ length: 160 }, (_, i) => far((i / 159) * B2L));
const farDist = (x, z) => farPts.reduce((m, p) => Math.min(m, Math.hypot(p.x - x, p.z - z)), 1e9);
const riverX = (z) => 322 + 9 * Math.sin(z / 34) + z * 0.2;
const RW = 17;

/* ---------- Route of the lead truck: dock, yard, gate, slip road, highway ---------- */
const pts = [[4, -8], [4, 4], [4.6, 11], [9.5, 16.8], [18, 18.5], [30, 18.5], [44, 18.5], [58, 19.6], [74, 23], [90, 26.3]].map((p) => v3(p[0], 0, p[1]));
for (let s = 0; s < HL; s += 14) { const p = at(s, LANE); if (p.x > 106 && p.x < 550) pts.push(p); }
for (const p of [[572, 25.5], [592, 18.5], [614, 6], [636, -8], [657, -19.5], [682, -25.6], [712, PORT.lane], [760, PORT.lane], [820, PORT.lane], [880, PORT.lane], [960, PORT.lane]]) pts.push(v3(p[0], 0, p[1]));
const R = new THREE.CatmullRomCurve3(pts, false, "centripetal");
R.arcLengthDivisions = 2600;
const RL = R.getLength(), S0 = 11.9;

function ribbon(k, fn, a, b, o0, o1, y, color, step = 3) {
  const n = Math.max(1, Math.ceil((b - a) / step)), pos = [];
  for (let i = 0; i < n; i++) {
    const s = a + ((b - a) * i) / n, e = a + ((b - a) * (i + 1)) / n;
    const A = fn(s, o0, y), B = fn(s, o1, y), D = fn(e, o0, y), E = fn(e, o1, y);
    for (const p of [A, D, B, D, E, B]) pos.push(p.x, p.y, p.z);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  if (g.attributes.normal.getY(0) < 0) {
    const p = g.attributes.position.array;
    for (let i = 0; i < p.length; i += 9) for (let j = 0; j < 3; j++) [p[i + 3 + j], p[i + 6 + j]] = [p[i + 6 + j], p[i + 3 + j]];
    g.computeVertexNormals();
  }
  k.add(g, color);
}
const routeAt = (s, off, y) => {
  const u = THREE.MathUtils.clamp(s / RL, 0, 1), p = R.getPointAt(u), t = R.getTangentAt(u);
  return v3(p.x + t.z * off, y, p.z - t.x * off);
};

function blob(r, seed, sq = 0.7) {
  const q = rng(seed), ph = [q() * 6, q() * 6, q() * 6], out = [];
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2, w = r * (1 + 0.13 * Math.sin(2 * a + ph[0]) + 0.08 * Math.sin(3 * a + ph[1]) + 0.04 * Math.sin(5 * a + ph[2]));
    out.push(new THREE.Vector2(Math.cos(a) * w, Math.sin(a) * w * sq));
  }
  return out;
}
function slab(k, pts2, depth, x, y, z, color, ry = 0) {
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts2), { depth, bevelEnabled: false });
  g.rotateX(-Math.PI / 2); g.rotateY(ry);
  k.add(g, color, x, y, z);
}

function ground() {
  const k = new Kit(), z0 = -330, z1 = 230, L = [], Rr = [];
  for (let z = z0; z <= z1; z += 8) { L.push(new THREE.Vector2(riverX(z) - RW, -z)); Rr.push(new THREE.Vector2(riverX(z) + RW, -z)); }
  slab(k, [new THREE.Vector2(-420, -z1), new THREE.Vector2(-420, -z0), ...L].reverse(), 5, 0, -5, 0, 0xdfdacd);
  slab(k, [...Rr, ...[[1500, z1], [1500, -40], [548, -40], [530, -46], [518, -60], [511, -90], [514, -140], [505, -200], [512, -270], [500, z0]].map((p) => new THREE.Vector2(p[0], -p[1]))].reverse(), 5, 0, -5, 0, 0xdfdacd);
  const o = k.build(false);
  const w = new THREE.Mesh(new THREE.PlaneGeometry(130, 620), new THREE.MeshStandardMaterial({ color: 0x9dbcc4, roughness: 0.22, metalness: 0.1 }));
  w.rotation.x = -Math.PI / 2; w.position.set(322, -2.6, -40); w.receiveShadow = true; o.add(w);
  return o;
}

function bridge(k, fn, len, curve, decks, dw, rail) {
  let sm = 0, best = 1e9;
  for (let s = 0; s < len; s++) { const p = fn(s), d = Math.abs(p.x - riverX(p.z)); if (d < best && p.z > -100) { best = d; sm = s; } }
  const turn = (s) => { const t = curve.getTangentAt(s / len); return [0, Math.atan2(-t.z, t.x), 0]; };
  for (let i = -5; i <= 5; i++) for (const o of decks) { const p = fn(sm + i * 4.4, o); k.box(4.6, 0.9, dw, p.x, -0.88, p.z, 0xcfc8ba, turn(sm + i * 4.4)); }
  for (const i of [-10, 0, 10]) for (const o of decks) for (const e of [-2.8, 2.8]) { const p = fn(sm + i, o + e); k.cyl(0.8, 0.8, 4.4, p.x, -2.9, p.z, 0xc4bdae); }
  for (const o of [-rail, rail]) for (let i = -13; i <= 13; i++) { const p = fn(sm + i * 2, o), r = turn(sm + i * 2); k.box(0.22, 1.1, 0.22, p.x, 0.02, p.z, 0xf0ece2, r).box(2.06, 0.16, 0.16, p.x, 1.0, p.z, 0xf0ece2, r).box(2.06, 0.12, 0.1, p.x, 0.55, p.z, 0xf0ece2, r); }
}
const seek = (fn, len) => (x) => { let a = 0, b = len; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; fn(m).x < x ? (a = m) : (b = m); } return a; };
const highS = seek(at, HL), routeS = (x) => { let a = 60, b = RL; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; routeAt(m, 0, 0).x < x ? (a = m) : (b = m); } return a; };

function roads() {
  const k = new Kit(), f = at;
  ribbon(k, f, 0, HL, -12.4, 12.4, 0.05, 0xd0cabb);
  for (const s of [-1, 1]) {
    ribbon(k, f, 0, HL, s * 1.1, s * 10.6, 0.1, C.asphalt);
    ribbon(k, f, 0, HL, s * 1.35, s * 1.52, 0.13, 0xf2c14a); ribbon(k, f, 0, HL, s * 10.05, s * 10.22, 0.13, 0xf5f3ee);
    for (let d = 0; d < HL; d += 9) ribbon(k, f, d, d + 3.6, s * 5.32, s * 5.48, 0.13, 0xf5f3ee, 4);
  }
  ribbon(k, f, 0, HL, -1.0, 1.0, 0.24, C.sage);
  for (let d = 4; d < HL; d += 5) { const p = at(d); if (Math.abs(p.x - riverX(p.z)) > RW + 2) k.add(new THREE.SphereGeometry(0.62, 9, 6), d % 2 ? C.sageD : 0x8a9c70, p.x, 0.6, p.z); }
  ribbon(k, routeAt, 46, 118, -4.2, 4.2, 0.085, C.asphalt);                      // slip road
  ribbon(k, routeAt, 46, 98, -3.95, -3.8, 0.12, 0xf5f3ee); ribbon(k, routeAt, 46, 118, 3.8, 3.95, 0.12, 0xf5f3ee);
  ribbon(k, routeAt, routeS(566), routeS(640), -4.4, 4.4, 0.13, C.asphalt);        // port access road
  // second road
  ribbon(k, far, 0, B2L, -5.6, 5.6, 0.04, 0xd0cabb); ribbon(k, far, 0, B2L, -4.3, 4.3, 0.09, C.asphalt);
  for (const o of [-4, 4]) ribbon(k, far, 0, B2L, o - 0.08, o + 0.08, 0.12, 0xf5f3ee);
  for (let d = 0; d < B2L; d += 9) ribbon(k, far, d, d + 3.6, -0.08, 0.08, 0.12, 0xf5f3ee, 4);
  bridge(k, f, HL, H, [-6.2, 6.2], 11.6, 11.6); bridge(k, far, B2L, B2, [0], 11, 5.2);
  // street lights
  for (let d = 30; d < HL - 30; d += 34) {
    const p = at(d), t = H.getTangentAt(d / HL);
    if (p.x > 296 && p.x < 410) continue;                       // clear view of the heavy machine
    k.cyl(0.09, 0.13, 9, p.x, 4.6, p.z, 0xa9aeb2, "y", 8);
    for (const s of [-1, 1]) {
      const e = at(d, s * 2.6);
      k.bar([p.x, 9, p.z], [e.x, 9.5, e.z], 0.1, 0xa9aeb2).box(1.0, 0.12, 0.34, e.x, 9.46, e.z, C.white, [0, Math.atan2(-t.z, t.x) + Math.PI / 2, 0]);
    }
  }
  return k.build(true, 60);
}

function warehouse(root) {
  const k = new Kit(), X0 = -26, X1 = 18, Z0 = -27, Z1 = -6, HT = 7, PF = 1.15;
  k.rbox(X1 - X0 + 1.2, PF, Z1 - Z0 + 5, (X0 + X1) / 2, 0, (Z0 + Z1) / 2 + 2, C.concrete, 0.1);        // raised floor + dock
  for (let x = X0; x < X1; x += 2) k.box(1, 0.22, 0.06, x + 0.5, PF - 0.3, -1.45, C.yellow).box(1, 0.22, 0.06, x + 1.5, PF - 0.3, -1.45, C.dark);
  const W = 0xf1ece0, W2 = 0xdfd8c8, docks = [-20, -12, -4, 4, 12];
  // front wall with real door openings
  const edges = [X0, ...docks.flatMap((d) => [d - 1.9, d + 1.9]), X1];
  for (let i = 0; i < edges.length; i += 2) k.box(edges[i + 1] - edges[i], HT - PF, 0.35, (edges[i] + edges[i + 1]) / 2, PF, Z1, W);
  k.box(X1 - X0, HT - 5, 0.35, (X0 + X1) / 2, 5, Z1, W);
  docks.forEach((d, i) => {
    for (const s of [-1, 1]) k.box(0.18, 3.9, 0.5, d + s * 1.9, PF, Z1 + 0.05, C.dark).box(0.3, 0.6, 0.3, d + s * 1.5, PF - 0.7, -1.38, C.dark);
    k.rbox(4.0, 0.4, 0.6, d, 4.9, Z1 + 0.1, C.dark, 0.06);
    const shut = [1.6, 0.4, 3.6, 0, 0.9][i];
    for (let j = 0; j < shut / 0.3; j++) k.box(3.6, 0.26, 0.1, d, 4.9 - (j + 1) * 0.3, Z1, C.steel);
  });
  k.box(X1 - X0, 0.5, 0.1, (X0 + X1) / 2, 6.35, Z1 + 0.2, C.red);
  k.box(X1 - X0, HT - PF, 0.35, (X0 + X1) / 2, PF, Z0, W2).box(0.35, HT - PF, Z1 - Z0, X0, PF, (Z0 + Z1) / 2, W2).box(0.35, 3.2, Z1 - Z0, X1, PF, (Z0 + Z1) / 2, W);
  for (let x = X0 + 1; x < X1; x += 1.1) k.box(0.12, HT - PF, 0.1, x, PF, Z0 + 0.22, 0xcfc7b5);
  // gable roof: closed on the left, open trusses on the right to look inside
  const zc = (Z0 + Z1) / 2, hw = (Z1 - Z0) / 2 + 0.8, rise = 2.9, ang = Math.atan2(rise, hw), len = Math.hypot(rise, hw), cut = -6;
  for (const s of [-1, 1]) {
    k.box(cut - X0 + 0.8, 0.16, len, (X0 - 0.8 + cut) / 2, HT + rise / 2, zc + (s * hw) / 2, 0xd9d3c5, [s * ang, 0, 0]);
    for (let x = X0; x < cut; x += 0.8) k.box(0.1, 0.12, len, x, HT + rise / 2 + 0.12, zc + (s * hw) / 2, 0xc6bfaf, [s * ang, 0, 0]);
    for (const x of [-22, -16, -10]) k.pane(2.2, 0.06, len * 0.5, x, HT + rise / 2 + 0.26, zc + (s * hw) / 2, [s * ang, 0, 0]);
  }
  k.box(cut - X0 + 0.8, 0.3, 0.6, (X0 - 0.8 + cut) / 2, HT + rise + 0.02, zc, 0xc6bfaf);
  for (let x = cut + 0.2; x <= X1 + 0.1; x += 4.0) {
    const a = [x, HT, Z0], b = [x, HT, Z1], t = [x, HT + rise, zc], q = 0.17, col = C.steelD;
    k.bar(a, b, q, col).bar(a, t, q, col).bar(t, b, q, col);
    for (const s of [-1, 1]) k.bar([x, HT, zc + s * 5], [x, HT + rise * 0.53, zc + s * 5], 0.1, col).bar([x, HT, zc + s * 5], t, 0.1, col).box(0.3, HT - PF, 0.3, x, PF, s > 0 ? Z1 - 0.3 : Z0 + 0.4, col);
  }
  for (const f of [0, 0.5, 1]) for (const s of [-1, 1]) k.bar([cut, HT + rise * (1 - f), zc + s * f * hw * 0.93], [X1, HT + rise * (1 - f), zc + s * f * hw * 0.93], 0.11, C.steelD);
  // racking
  const q = rng(31);
  for (const z of [-25.2, -20.6, -16.2]) for (let b = 0; b < 8; b++) {
    const x = -5 + b * 2.75;
    for (const s of [-0.55, 0.55]) k.box(0.1, 5.4, 0.1, x - 1.37, PF, z + s, C.blue).box(0.1, 5.4, 0.1, x + 1.37, PF, z + s, C.blue);
    for (let h = 0; h < 3; h++) {
      const y = PF + h * 1.75;
      if (h) for (const s of [-0.55, 0.55]) k.box(2.7, 0.14, 0.08, x, y - 0.14, z + s, 0xe8752a);
      for (const s of [-0.66, 0.66]) if (q() > 0.14) V.pallet(k, x + s, y, z, Math.floor(q() * 3));
    }
  }
  [[-9, -4, 0], [-7.5, -4, 1], [-0.5, -3.6, 2], [8, -4.2, 0], [9.3, -4.2, 0], [15.6, -3.8, 1], [-16, -3.9, 2], [8.3, -10, 1], [0, -10, 0], [-1.4, -10, 2]].forEach((p) => V.pallet(k, p[0], PF, p[1], p[2]));
  V.worker(k, 1.6, PF, -3.2); V.worker(k, 6.9, PF, -2.7, C.blue); V.worker(k, -13.6, PF, -3); V.worker(k, 13.8, PF, -3.1, C.blue); V.worker(k, 6.6, PF, -11);
  for (let i = 0; i < 5; i++) k.box(0.9, 0.23 * (i + 1), 0.34, 17.6, 0, 0.3 - i * 0.34, C.concrete);
  const o = k.build();
  o.add(plate(8.2, -13.9, 0, Z1 + 0.25)); o.children.at(-1).position.y = 0; root.add(o);
  // big logo board on the closed roof side of the front wall
  o.children.at(-1).position.set(-23.0 + 7, 8.2, Z1 + 0.3);
  const post = new Kit(); post.box(0.2, 3, 0.2, -19, 6.8, Z1 + 0.1, C.dark).box(0.2, 3, 0.2, -13, 6.8, Z1 + 0.1, C.dark); root.add(post.build());
}

function yard(root) {
  const k = new Kit();
  k.rbox(88, 0.16, 57, 0, -0.06, -2.5, 0xddd6c8, 0.06);
  for (const x of [-24, -16, -8, 0, 8, 16]) k.box(0.16, 0.02, 12, x, 0.1, 5.2, 0xf8f6f0);
  for (let x = -40; x < 40; x += 5) k.box(2.4, 0.02, 0.16, x, 0.1, 18.5 + 4, 0xf0b323);
  // boundary wall and gate
  const wall = (x, z, w, d) => { k.box(w, 1.5, d, x, 0, z, 0xeae3d4).box(w + 0.12, 0.14, d + 0.12, x, 1.5, z, C.rust); };
  wall(0, 26, 88, 0.35); wall(-44, -2.5, 0.35, 57); wall(0, -31, 88, 0.35); wall(44, -9, 0.35, 44); wall(44, 25, 0.35, 2);
  for (const z of [13, 24]) k.rbox(1.1, 6.6, 1.1, 44, 0, z, C.white, 0.08).box(1.3, 0.3, 1.3, 44, 6.6, z, C.rust);
  k.rbox(0.9, 1.7, 12.6, 44, 6.0, 18.5, C.white, 0.08);
  k.rbox(3, 2.6, 3, 40.4, 0, 10.5, C.white, 0.08).rbox(3.6, 0.22, 3.6, 40.4, 2.6, 10.5, C.rust, 0.05).pane(1.8, 0.9, 0.05, 40.4, 1.2, 12.02).pane(0.05, 0.9, 1.8, 41.92, 1.2, 10.5);
  k.bar([41, 1.1, 13.6], [41, 7.5, 15.4], 0.14, C.red);
  // office
  k.rbox(13, 3.4, 10, 32.5, 0, -21, C.white, 0.08).rbox(13, 3.3, 10, 32.5, 3.5, -21, C.white, 0.08).rbox(13.8, 0.35, 10.8, 32.5, 6.9, -21, 0xd9d3c5, 0.06).rbox(13.5, 0.22, 10.5, 32.5, 3.36, -21, C.rust, 0.04);
  for (const y of [0.9, 4.4]) { for (let i = 0; i < 5; i++) if (!(y < 1 && i === 2)) k.pane(1.9, 1.6, 0.08, 27.7 + i * 2.4, y, -15.97); for (let i = 0; i < 4; i++) k.pane(0.08, 1.6, 1.7, 39.03, y, -24.6 + i * 2.4); }
  k.pane(1.9, 2.5, 0.1, 32.5, 0.1, -15.96).rbox(3.4, 0.2, 2.2, 32.5, 2.8, -15, C.rust, 0.05).cyl(0.06, 0.06, 2.8, 31, 1.4, -14.1, C.dark).cyl(0.06, 0.06, 2.8, 34, 1.4, -14.1, C.dark);
  k.rbox(1.6, 1, 1.6, 29, 7.2, -23, C.steel, 0.1).cyl(0.8, 0.8, 1.5, 36.5, 8, -23, 0x3d4247, "y", 24);
  // containers
  const box = (c, x, y, z, L = 6.06) => k.corrugated(L, 2.55, 2.44, x, y, z, c, c === C.rust ? C.rustD : undefined);
  box(C.rust, 30, 0.1, -7.5); box(C.steelD, 36.4, 0.1, -7.5); box(C.green, 30, 2.66, -7.5); box(C.rust, 33.2, 0.1, -4.6, 12.2); box(0x4d6a86, 36.2, 0.1, -1.7); box(C.rust, 29.9, 0.1, -1.7);
  // loose goods and people
  [[-34, -14, 1], [-32.6, -14, 1], [-34, -12.4, 1], [-34, -8, 2], [-32.6, -8, 2], [-34, -5, 0], [22, -8, 0], [22, -6.5, 0], [23.4, -8, 2]].forEach((p) => V.pallet(k, p[0], 0.1, p[1], p[2]));
  for (let i = 0; i < 18; i++) k.cyl(0.3, 0.3, 0.92, -38 + (i % 6) * 0.68, 0.56, -18 + Math.floor(i / 6) * 0.68, C.blue, "y", 16);
  V.worker(k, 7.4, 0.1, 5.6); V.worker(k, 21, 0.1, 9, C.blue); V.worker(k, -7.9, 0.1, 8.5); V.worker(k, -29, 0.1, -6); V.worker(k, 40.4, 0.1, 13, C.blue); V.worker(k, 32.6, 0.1, -12.6, C.white); V.worker(k, 33.5, 0.1, -12.2, C.steelD);
  const o = k.build(); root.add(o);
  o.add(plate(4.2, 33.2, 1.5, -3.36), plate(3.2, 29.9, 1.4, -0.46), plate(5, 32.5, 5.6, -15.86));
  o.children.at(-1).scale.setScalar(0.72); o.children.at(-1).position.y = 7.9;
  const g1 = sign("OMKARA TRANSPORT", 10, 1.15, "#ffffff", "#e10a0a"); g1.position.set(44.5, 6.86, 18.5); g1.rotation.y = Math.PI / 2; root.add(g1);
  for (const [x, z, w, d] of [[-4, -14, 52, 32], [32.5, -21, 18, 15], [33, -4.6, 17, 12]]) { const c = contact(w, d, 0.42); c.position.set(x, 0.12, z); root.add(c); }
  const place = (v, x, z, r) => { v.position.set(x, 0.1, z); v.rotation.y = r; root.add(v); };
  const S = -Math.PI / 2;
  place(V.boxTruck(C.rust, C.red), -20, 4, S); place(V.openTruck("drums"), -12, 3.4, S); place(V.lcv(), 12, 1.1, S);
  place(V.containerTruck(C.green), -30, 11.5, 0.0); place(V.openTruck("tarp", C.teal), 24, 9.4, Math.PI);
  place(V.car(), 27, -11.6, S); place(V.car(0x8d3b2a), 37.4, -11.8, S);
}

function countryside(root) {
  const k = new Kit(), q = rng(77), free = (x, z, r) => roadDist(x, z) > 15 + r && farDist(x, z) > 8 + r && !(x > 500 - r && z < 66 + r) && Math.abs(x - riverX(z)) > RW + 3 + r && !(x > -52 - r && x < 52 + r && z > -38 - r && z < 30 + r) && !(x > 40 && x < 116 && z > 8 - r && z < 40);
  const placed = [], clear = (x, z, r) => placed.every((p) => Math.hypot(p[0] - x, p[1] - z) > p[2] + r);
  // contour-cut hills, like layered card on an architect's model
  [[96, -100, 40, 6], [186, -118, 56, 9], [262, -96, 32, 5], [402, -112, 44, 8], [20, -108, 40, 5], [-76, -126, 50, 7], [-120, -10, 40, 4], [290, -170, 56, 8], [90, -184, 70, 10], [410, -190, 44, 9], [700, 168, 60, 7], [860, 190, 70, 9]].forEach(([x, z, r, n], i) => {
    placed.push([x, z, r]);
    for (let j = 0; j < n; j++) {
      const t = j / n, col = new THREE.Color(0xb9c19c).lerp(new THREE.Color(0xe9e3cf), t).getHex();
      slab(k, blob(r * (1 - t * 0.86), 13 + i * 7, 0.72), 1.5, x + j * 0.8, j * 1.5, z - j * 0.5, col);
    }
  });
  // fields
  for (let i = 0, n = 0; i < 900 && n < 70; i++) {
    const x = -160 + q() * 760, z = -120 + q() * 270, w = 18 + q() * 20, d = 13 + q() * 13, r = Math.hypot(w, d) / 2;
    if (!free(x, z, r) || !clear(x, z, r)) continue;
    placed.push([x, z, r]); n++;
    const c = [C.sage, C.field, C.earth, 0xc3cb9f, 0xd8cd9b][Math.floor(q() * 5)], dk = new THREE.Color(c).multiplyScalar(0.86).getHex(), ry = (q() - 0.5) * 0.5, cs = Math.cos(ry), sn = Math.sin(ry);
    k.box(w, 0.2, d, x, 0, z, c, [0, ry, 0]);
    for (let j = -d / 2 + 0.8; j < d / 2; j += 1.35) k.box(w - 1, 0.12, 0.42, x + j * sn, 0.2, z + j * cs, dk, [0, ry, 0]);
  }
  // villages
  for (const [cx, cz] of [[236, 46], [282, -22], [368, 62], [140, 72], [450, 72]]) for (let i = 0; i < 14; i++) {
    const x = cx + (q() - 0.5) * 34, z = cz + (q() - 0.5) * 24, w = 4 + q() * 4, d = 4 + q() * 3, h = 2.8 + Math.floor(q() * 2.4) * 2.6;
    if (!free(x, z, 5) || !clear(x, z, 4)) continue;
    placed.push([x, z, 5]);
    k.box(w, h, d, x, 0, z, [C.white, C.cream, 0xe8cdb0, 0xd9dfdc][i % 4]).box(w + 0.3, 0.35, d + 0.3, x, h, z, 0xd9d3c5).box(1.4, 1.2, 1.4, x + w * 0.2, h + 0.3, z, i % 3 ? 0x3d4247 : C.white);
    k.pane(w * 0.6, 1, 0.06, x, 1.1, z + d / 2).pane(0.06, 1, d * 0.5, x + w / 2, 1.1, z);
  }
  // pylons
  let prev;
  for (let s = 40; s < HL; s += 62) {
    const p = at(s, 30); if (p.x < 60 || p.x > 500 || Math.abs(p.x - riverX(p.z)) < RW + 4) { continue; }
    const h = 17, c = 0xa3a8ab;
    for (const a of [-1, 1]) for (const b of [-1, 1]) k.bar([p.x + a * 1.7, 0, p.z + b * 1.7], [p.x + a * 0.25, h, p.z + b * 0.25], 0.14, c);
    for (const y of [4, 8, 12]) { const e = 1.7 - (1.45 * y) / h; k.box(e * 2, 0.1, 0.1, p.x, y, p.z + e, c).box(e * 2, 0.1, 0.1, p.x, y, p.z - e, c).box(0.1, 0.1, e * 2, p.x + e, y, p.z, c).box(0.1, 0.1, e * 2, p.x - e, y, p.z, c); }
    const arms = [11.5, 14, 16.5].flatMap((y) => [[p.x, y, p.z - 3.2], [p.x, y, p.z + 3.2]]);
    [11.5, 14, 16.5].forEach((y) => k.box(0.14, 0.14, 6.6, p.x, y, p.z, c));
    if (prev) arms.forEach((a, i) => { let l = prev[i]; for (let j = 1; j <= 8; j++) { const t = j / 8, n = [prev[i][0] + (a[0] - prev[i][0]) * t, prev[i][1] - 7 * t * (1 - t), prev[i][2] + (a[2] - prev[i][2]) * t]; k.bar(l, n, 0.035, 0x8c9092); l = n; } });
    prev = arms;
  }
  root.add(k.build(true, 60));
  // trees
  const list = [];
  const tree = (x, z, s, ok) => { if (ok || (free(x, z, 1.5) && clear(x, z, 0.5))) list.push([x, z, s]); };
  for (let i = 0; i < 3600 && list.length < 760; i++) tree(-170 + q() * 1120, -130 + q() * 290, 0.75 + q() * 0.75);
  for (let s = 0; s < HL; s += 8.5) for (const o of [-17, 17]) { const p = at(s + q() * 4, o + (q() - 0.5) * 2.5); if ((p.x < 520 || o < 0)) tree(p.x, p.z, 0.8 + q() * 0.5); }
  [[-40, 22], [-34, 23], [-26, 23.4], [-18, 23], [-10, 23.6], [22, -26], [24, -14], [41, -28], [41, -15], [41.4, 4], [-41, -26], [-41, -20], [-41, -2], [-41, 6], [22, 24], [30, 23.6], [36, 23.8]].forEach((p) => tree(p[0], p[1], 0.85 + q() * 0.4, true));
  const crown = new THREE.SphereGeometry(1, 12, 8), a = crown.attributes.position;
  for (let i = 0; i < a.count; i++) { const f = 1 + 0.09 * Math.sin(a.getX(i) * 5 + 1) * Math.cos(a.getZ(i) * 4 + a.getY(i) * 3); a.setXYZ(i, a.getX(i) * f, a.getY(i) * f, a.getZ(i) * f); }
  crown.computeVertexNormals();
  const m = new THREE.Matrix4(), cols = [0x93a575, 0x82976a, 0xa5b283, 0x768c62].map((c) => new THREE.Color(c)), bins = new Map();
  const leaf = new THREE.MeshLambertMaterial({ }), bark = new THREE.MeshLambertMaterial({ color: 0x9a7a5c }), trunk = new THREE.CylinderGeometry(0.14, 0.2, 2.4, 6, 1, true);
  for (const t of list) { const c = Math.floor(t[0] / 50) + ":" + (t[1] > 30 ? 1 : 0); bins.has(c) ? bins.get(c).push(t) : bins.set(c, [t]); }
  for (const l of bins.values()) {
    const cm = new THREE.InstancedMesh(crown, leaf, l.length * 2), tm = new THREE.InstancedMesh(trunk, bark, l.length);
    l.forEach(([x, z, s], i) => {
      tm.setMatrixAt(i, m.makeScale(s, s, s).setPosition(x, 1.2 * s, z));
      cm.setMatrixAt(i * 2, m.makeScale(1.75 * s, 1.65 * s, 1.75 * s).setPosition(x, 3.4 * s, z)); cm.setColorAt(i * 2, cols[i % 4]);
      cm.setMatrixAt(i * 2 + 1, m.makeScale(1.15 * s, 1.1 * s, 1.15 * s).setPosition(x + 0.9 * s, 4.4 * s, z + 0.4 * s)); cm.setColorAt(i * 2 + 1, cols[(i + 1) % 4]);
    });
    for (const i of [cm, tm]) { i.castShadow = i.receiveShadow = true; i.computeBoundingSphere(); root.add(i); }
  }
}

function toll(root, s) {
  const k = new Kit(), g = new THREE.Group(), p = at(s), t = H.getTangentAt(s / HL);
  k.rbox(13, 0.9, 27, 0, 6.6, 0, C.white, 0.2).box(13.1, 0.26, 27.1, 0, 6.6, 0, C.red);
  for (const z of [-10.8, -5.4, 0, 5.4, 10.8]) {
    k.rbox(12, 0.32, 0.9, 0, 0.1, z, C.concrete, 0.12).cyl(0.2, 0.2, 6.4, -4.2, 3.4, z, C.steel).cyl(0.2, 0.2, 6.4, 4.2, 3.4, z, C.steel);
    k.rbox(2.2, 2.3, 0.86, 0, 0.42, z, C.white, 0.06).pane(1.6, 0.9, 0.9, 0, 1.45, z).box(2.4, 0.14, 1.0, 0, 2.72, z, C.red);
    for (let i = 0; i < 4; i++) k.box(0.3, 0.7, 0.92, -6.2 + i * 0.3, 0.1, z, i % 2 ? C.yellow : C.dark).box(0.3, 0.7, 0.92, 5.3 + i * 0.3, 0.1, z, i % 2 ? C.yellow : C.dark);
    if (z) k.bar([1.8, 1.2, z], [1.8, 5.2, z + 1.0], 0.1, C.red);
  }
  for (const x of [-3.4, 0, 3.4]) for (let z = -11.4; z < 12; z += 2.3) k.box(2.9, 0.1, 2.0, x, 7.62, z + 0.6, 0x3d5673, [0.14, 0, 0]).box(2.9, 0.3, 0.08, x, 7.48, z - 0.3, C.steel);
  g.add(k.build());
  for (const [x, r] of [[6.62, Math.PI / 2], [-6.62, -Math.PI / 2]]) { const b = sign("TOLL PLAZA", 9, 0.62, "#ffffff", "#25262b"); b.position.set(x, 7.12, 0); b.rotation.y = r; g.add(b); }
  const c = contact(16, 30, 0.35); c.position.y = 0.16; g.add(c);
  g.position.copy(p); g.rotation.y = Math.atan2(-t.z, t.x); root.add(g);
}

/* ---------- Camera track: hermite through keys, so it never stops at a key ---------- */
//        p     x    y   z    follow dist pitch yaw
const KEYS = [
  [0.0, 2, 1, -2, 0, 225, 36, 40],
  [0.06, 2, 2, -3, 0, 178, 34, 37],
  [0.145, 5, 3, -5, 0, 74, 29, 27],
  [0.2, 6, 3, -1, 0.1, 74, 27, 24],
  [0.28, 40, 2, 18, 1, 104, 25, 38],
  [0.36, 170, 2, 12, 1, 150, 25, 44],
  [0.43, 260, 2, 4, 1, 118, 22, 50],
  [0.5, 330, 3, 8, 1, 92, 16, 54],
  [0.56, 360, 3, 12, 1, 84, 15, 34],
  [0.61, 420, 3, 14, 1, 120, 21, 24],
  [0.665, 706, 6, -26, 0, 350, 26, 40],
  [0.73, 764, 14, -44, 0, 440, 20, 30],
  [0.79, 772, 15, -42, 0, 214, 13, 20],
  [0.84, 764, 22, -44, 0, 300, 24, 10],
  [0.88, 764, 60, -44, 0, 520, 46, 12],
];
// x position by scroll: lead truck, then the machine convoy
const LEAD = [[0.2, 0], [0.28, 58], [0.36, 176], [0.43, 256], [0.5, 316], [0.56, 366], [0.61, 440], [0.67, 600], [0.735, 700], [0.8, 762], [0.88, 806]];
const HEAVY = [[0.0, 214], [0.36, 252], [0.5, 318], [0.56, 348], [0.62, 384], [0.7, 440], [1.0, 470]];
const CLOUD = [0.852, 0.882];
function key(p, c, K = KEYS) {
  let i = 0; while (i < K.length - 2 && p > K[i + 1][0]) i++;
  const A = K[i], B = K[i + 1], h = B[0] - A[0], t = THREE.MathUtils.clamp((p - A[0]) / h, 0, 1);
  const sl = (j) => {
    if (j === 0 || j === K.length - 1) return 0;
    const l = (K[j][c] - K[j - 1][c]) / (K[j][0] - K[j - 1][0]), r = (K[j + 1][c] - K[j][c]) / (K[j + 1][0] - K[j][0]);
    return l * r <= 0 ? 0 : (2 * l * r) / (l + r);
  };
  const t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * A[c] + (t3 - 2 * t2 + t) * h * sl(i) + (-2 * t3 + 3 * t2) * B[c] + (t3 - t2) * h * sl(i + 1);
}
const DEPART = 0.2;
LEAD.forEach((k, i) => (k[1] = i ? routeS(k[1]) : S0));
const leadS = (p) => key(p, 1, LEAD);

export function createWorld(reflect) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(PAPER);
  scene.fog = new THREE.Fog(PAPER, 200, 500);
  const hemi = new THREE.HemisphereLight(0xe9f0fa, 0xd6cdbd, 2.15), sun = new THREE.DirectionalLight(0xfff5e6, 2.1);
  sun.castShadow = true; sun.shadow.mapSize.set(3072, 3072); sun.shadow.radius = 2.2; sun.shadow.normalBias = 0.05; sun.shadow.bias = -0.0003; sun.shadow.intensity = 0.82;
  scene.add(hemi, sun, sun.target);

  scene.add(ground(), roads());
  yard(scene); warehouse(scene); countryside(scene);
  let ts = 0; while (at(ts).x < 176) ts++;
  toll(scene, ts);

  const gs = routeS(603), gp = routeAt(gs, 0, 0.1), gq = routeAt(gs + 2, 0, 0.1);
  const MZ = -6000, CZ = 6000;
  let port, net, closing;
  // the yard and road come first; the rest is built after the page is showing
  const build = {
    port: () => (port = createPort(scene, { p: gp, r: Math.atan2(-(gq.z - gp.z), gq.x - gp.x) })).update(0),
    network: () => { net = createNetwork(MZ); scene.add(net.group); },
    closing: () => { closing = createClosing(CZ, copy); scene.add(closing.group); },
  };
  const need = (n) => { if (!build[n]) return; const f = build[n]; delete build[n]; f(); zone = ""; reflect(scene); };

  const lead = copy("box"), fork = V.forklift(), fork2 = V.forklift();
  const take = (n) => { const v = copy(n); scene.add(v); return v; };
  scene.add(lead, fork, fork2);
  // travelling with the lead truck: two ahead on its route, others behind on the highway
  const ahead = [take("cont"), take("tarp")], behind = [take("cont"), take("lcv"), take("box"), take("drums"), take("cont")];
  const oncoming = ["cont", "lcv", "box", "car", "drums", "blue", "low", "car2", "box", "tarp", "cont", "lcv", "box", "car", "cont", "drums"].map(take);
  const distant = ["box", "cont", "tarp", "lcv", "box", "blue", "drums", "cont", "box", "car2"].map(take);
  // the machine: pulling truck, trailer, pushing truck, escort cars front and rear
  const machine = V.machineTrailer(), pull = V.heavyTractor(C.red), push = V.heavyTractor(C.teal), escorts = [V.car(C.white), V.car(C.white)];
  const lampMat = new THREE.MeshBasicMaterial({ color: 0xff8a1f });
  escorts.forEach((e) => { const l = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.2, 1.1), lampMat); l.position.set(-0.4, 1.64, 0); e.add(l); const b = sign("OVERSIZE LOAD", 1.5, 0.42, "#f0b323", "#25262b"); b.position.set(-1.5, 1.7, 0); b.rotation.y = -Math.PI / 2; b.scale.z = 0.5; e.add(b); });
  scene.add(machine, pull, push, ...escorts);

  const F = v3(), B = v3();
  function ride(v, fn, s, off, dir = 1) {
    const u = v.userData; F.copy(fn(s + dir * u.front, off, 0.12)); B.copy(fn(s + dir * u.rear, off, 0.12));
    const k = -u.rear / (u.front - u.rear);
    v.position.lerpVectors(B, F, k); v.rotation.y = Math.atan2(-(F.z - B.z), F.x - B.x);
    const roll = (-dir * s * 1) / u.r; u.wheels.forEach((w) => (w.rotation.z = dir > 0 ? roll : -roll * -1));
  }
  const tgt = v3(), focus = v3(), dirV = v3(), right = v3(), up = v3(), sunDir = v3(-0.62, 0.74, 0.5).normalize();
  let zone = "";

  function update(p, time, camera, aspect) {
    // 0 to 1 is the journey; above 1 is the closing scene at the end of the page
    const z = p > 1 ? "close" : p > (CLOUD[0] + CLOUD[1]) / 2 ? "map" : "world";
    if (z === "close") need("closing"); else if (z === "map") need("network"); else if (p > 0.6) need("port");
    if (zone !== z) {
      zone = z; for (const c of scene.children) if (!c.isLight && c !== sun.target) c.visible = z === (c === net?.group ? "map" : c === closing?.group ? "close" : "world");
      sun.color.setHex(z === "close" ? 0xffe2b8 : 0xfff5e6);
    }
    if (z === "close") closing.update(p - 1); else if (z === "map") net.update(time); else world(p, time);
    view(p, camera, aspect, z === "map");
  }
  function world(p, time) {
    const s = leadS(p);
    ride(lead, routeAt, s, 0);
    lead.userData.body.position.y = p < DEPART ? 0 : Math.sin(s * 0.9) * 0.012;
    ahead.forEach((v, i) => ride(v, routeAt, Math.min(RL - 12, s + 40 + i * 34), 0));
    const hs = highS(lead.position.x); behind.forEach((v, i) => ride(v, at, Math.max(14, hs - 46 - i * 37), LANE));
    const h = highS(key(p, 1, HEAVY));
    ride(machine, at, h, FAST); ride(pull, at, h + 17.3, FAST); ride(push, at, h - 15.2, FAST); ride(escorts[0], at, h + 36, FAST); ride(escorts[1], at, h - 31, FAST);
    lampMat.color.setHex(time * 2.4 % 1 < 0.5 ? 0xff8a1f : 0xffd9a0);
    oncoming.forEach((o, i) => { const L = HL - 40; ride(o, at, L + 20 - ((time * 11 + i * (L / oncoming.length)) % L), i % 2 ? -FAST - 0.1 : -LANE, -1); });
    distant.forEach((o, i) => { const L = B2L - 40, d = i % 2 ? 1 : -1, q = (time * (d > 0 ? 9 : 10) + i * (L / distant.length)) % L; ride(o, far, d > 0 ? 20 + q : L + 20 - q, d * 2.1, d); });
    if (p > 0.5 && port) port.update(time);

    // forklifts: out with a pallet, back empty
    const cyc = (f, x, z0, z1, off, per) => {
      const t = ((time + off) % per) / per, e = (a) => a * a * (3 - 2 * a);
      const k = t < 0.42 ? e(t / 0.42) : t < 0.52 ? 1 : t < 0.92 ? 1 - e((t - 0.52) / 0.4) : 0;
      f.position.set(x, 1.15, z0 + (z1 - z0) * k); f.rotation.y = -Math.PI / 2;
      f.userData.lift.position.y = 0.12 + (t < 0.42 ? 0.25 : t < 0.52 ? 0.25 - (t - 0.42) * 2 : 0.05);
      f.userData.lift.children.forEach((c) => (c.visible = true)); f.userData.lift.scale.setScalar(1);
    };
    cyc(fork, 4, -14.6, s > S0 + 3 ? -6.5 : -4.1, 2, 9); cyc(fork2, 12, -13.5, -4.3, 6, 11);

  }
  function view(p, camera, aspect, onMap) {
    const narrow = aspect < 0.9, ss = THREE.MathUtils.smoothstep;
    let dist, pi, ya;
    if (p > 1) {
      const c = p - 1, e = 1 - (1 - c) * (1 - c);
      tgt.set(2, 5, CZ + 2 * e); dist = (240 - 106 * e) * (narrow ? 1.3 : aspect < 1.4 ? 1.15 : 1); pi = 25 - 10 * e; ya = 40 - 18 * e;
    } else if (onMap) {
      const t = (p - 0.867) / 0.133, e = 1 - (1 - t) * (1 - t);
      tgt.set(4, 0, MZ + 8); dist = (1060 - 250 * e) * (narrow ? 2.4 : aspect < 1.4 ? 1.25 : 1); pi = 58 - 7 * e; ya = 16 - 20 * t;
    } else {
      const w = THREE.MathUtils.clamp(key(p, 4), 0, 1), m = ss(p, 0.4, 0.49) * (1 - ss(p, 0.57, 0.63));
      focus.set(key(p, 1), 0, key(p, 3)); tgt.copy(focus).lerp(lead.position, w).lerp(machine.position, m * 0.85); tgt.y = key(p, 2);
      dist = key(p, 5) * (narrow ? (p > 0.65 ? 1.35 : 1.25) : aspect < 1.4 ? 1.12 : 1); pi = key(p, 6); ya = key(p, 7);
    }
    pi = THREE.MathUtils.degToRad(pi); ya = THREE.MathUtils.degToRad(ya);
    dirV.set(Math.sin(ya) * Math.cos(pi), Math.sin(pi), Math.cos(ya) * Math.cos(pi));
    camera.position.copy(tgt).addScaledVector(dirV, dist); camera.lookAt(tgt);
    camera.near = dist * 0.12; camera.far = dist * 3 + 700; camera.updateProjectionMatrix();
    // climbing through cloud links the port to the map of India
    const mid = (CLOUD[0] + CLOUD[1]) / 2, cloud = p < mid ? ss(p, CLOUD[0] - 0.012, mid - 0.004) : 1 - ss(p, mid + 0.004, CLOUD[1] + 0.012);
    const n = dist * 1.12, f = onMap ? dist * 1.75 : n + 95 + dist * 0.75;
    scene.fog.near = THREE.MathUtils.lerp(n, dist * 0.3, cloud); scene.fog.far = THREE.MathUtils.lerp(f, dist * 0.62, cloud);

    // one sun whose shadow area follows the view, snapped to avoid shimmer
    const ext = onMap ? 215 : Math.min(190, dist * 0.42 + 14), cam = sun.shadow.camera;
    if (Math.abs(cam.right - ext) > ext * 0.04) { cam.left = cam.bottom = -ext; cam.right = cam.top = ext; cam.near = 10; cam.far = 620; cam.updateProjectionMatrix(); }
    const tx = (2 * cam.right) / sun.shadow.mapSize.x;
    right.set(0, 1, 0).cross(sunDir).normalize(); up.copy(sunDir).cross(right);
    const a = Math.round(tgt.dot(right) / tx) * tx, b = Math.round(tgt.dot(up) / tx) * tx, c = tgt.dot(sunDir);
    sun.target.position.set(0, 0, 0).addScaledVector(right, a).addScaledVector(up, b).addScaledVector(sunDir, c);
    sun.position.copy(sun.target.position).addScaledVector(sunDir, 300);
  }
  const lowShadow = () => { sun.shadow.mapSize.set(1536, 1536); sun.shadow.map?.dispose(); sun.shadow.map = null; };
  return { scene, update, lowShadow, need, left: () => Object.keys(build) };
}
