import * as THREE from "three";
import { Kit, C, plate, sign, contact, rng } from "./kit.js";
import * as V from "./vehicles.js";

const QZ = -40, WATER = -2.6, smooth = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const BOXES = [C.rust, C.rust, 0x3f7f68, 0x4d6a86, 0x8a9299, 0xd9d2c2, 0x2f5f86, 0x9a5a48, 0xc9973f].map((c) => new THREE.Color(c));

/* Hundreds of containers drawn in one go; ribs come from a small texture. */
let boxGeo, boxMat;
export function containers(list) {
  if (!boxGeo) {
    const c = document.createElement("canvas"); c.width = 512; c.height = 64;
    const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, 512, 64);
    for (let i = 0; i < 40; i++) { x.fillStyle = "#c4c4c4"; x.fillRect(i * 12.8, 5, 5, 54); }
    x.fillStyle = "#b5b5b5"; x.fillRect(0, 0, 512, 3); x.fillRect(0, 61, 512, 3); x.fillRect(0, 0, 5, 64); x.fillRect(507, 0, 5, 64);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    boxGeo = new THREE.BoxGeometry(12.19, 2.56, 2.4); boxMat = new THREE.MeshLambertMaterial({ map: t });
  }
  const m = new THREE.InstancedMesh(boxGeo, boxMat, list.length), M = new THREE.Matrix4();
  list.forEach(([x, y, z, c], i) => { m.setMatrixAt(i, M.makeTranslation(x, y + 1.29, z)); m.setColorAt(i, BOXES[c % BOXES.length]); });
  m.castShadow = m.receiveShadow = true; m.computeBoundingSphere();
  return m;
}

/* ---------- The ship: a lofted hull, bow towards +x, about 230 long ---------- */
function* ship() {
  const g = new THREE.Group(), k = new Kit(), L = 232, B = 16, N = 56, DECK = 11;
  const half = (t, y) => {                                       // half-breadth along the hull at a height
    const flare = 0.5 + 0.5 * smooth((y + 3) / (DECK + 3)), bow = smooth((1 - t) / (0.2 - 0.09 * flare)), stern = 0.72 + 0.28 * smooth(t / 0.14);
    return B * Math.min(1, bow) * stern * (t > 0.8 ? 1 - (1 - flare) * smooth((t - 0.8) / 0.2) : 1) + 0.12;
  };
  const xAt = (t, y) => (t - 0.5) * L + (t > 0.9 ? ((t - 0.9) / 0.1) * 6 * ((y + 3) / (DECK + 3)) : 0);
  const band = (y0, y1, col) => {
    const pos = [];
    for (const s of [-1, 1]) for (let i = 0; i < N; i++) {
      const a = i / N, b = (i + 1) / N, P = (t, y) => [xAt(t, y), y, s * half(t, y)], q = [P(a, y0), P(b, y0), P(b, y1), P(a, y1)];
      for (const j of s > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) pos.push(...q[j]);
    }
    const w0 = half(0, y0), w1 = half(0, y1), x = xAt(0, 0);
    pos.push(x, y0, -w0, x, y0, w0, x, y1, w1, x, y0, -w0, x, y1, w1, x, y1, -w1);
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals(); k.add(geo, col);
  };
  band(-4, -0.9, 0x9c3a2c); band(-0.9, -0.5, C.white); for (const [a, b] of [[-0.5, 3], [3, 6.5], [6.5, 9.7]]) band(a, b, 0x2d4a66); band(9.7, DECK + 0.9, C.white);
  const pts = [];
  for (let i = 0; i <= N; i++) pts.push(new THREE.Vector2(xAt(i / N, DECK), half(i / N, DECK)));
  for (let i = N; i >= 0; i--) pts.push(new THREE.Vector2(xAt(i / N, DECK), -half(i / N, DECK)));
  const dg = new THREE.ShapeGeometry(new THREE.Shape(pts)); dg.rotateX(-Math.PI / 2); k.add(dg, 0x9a6a58, 0, DECK, 0);
  yield;
  // accommodation block, bridge wings, funnel, masts
  const HX = -58;
  k.rbox(11, 27, 25, HX, DECK, 0, C.white, 0.3).rbox(8, 3.4, 33, HX + 1, DECK + 27, 0, C.white, 0.3).pane(0.2, 1.5, 32, HX + 5.05, DECK + 28.1, 0).pane(8.1, 1.5, 0.2, HX + 1, DECK + 28.1, 16.5).rbox(9, 0.4, 34, HX + 1, DECK + 30.4, 0, 0xd9d3c5, 0.1);
  for (let f = 0; f < 8; f++) { for (let i = 0; i < 9; i++) k.pane(0.1, 1.1, 1.3, HX + 5.52, DECK + 2 + f * 3.1, -10.4 + i * 2.6); for (let i = 0; i < 4; i++) k.pane(1.2, 1.1, 0.1, HX - 3.6 + i * 2.4, DECK + 2 + f * 3.1, 12.52); k.box(11.3, 0.16, 25.3, HX, DECK + 3.9 + f * 3.1, 0, 0xd9d3c5); }
  k.rbox(8, 17, 9, HX - 14, DECK, 0, 0x2d4a66, 0.8).box(8.1, 2.6, 9.1, HX - 14, DECK + 11.5, 0, C.rust).cyl(1, 1, 4, HX - 14, DECK + 18, -2, C.dark).cyl(1, 1, 4, HX - 14, DECK + 18, 2, C.dark);
  k.cyl(0.3, 0.45, 11, HX + 1, DECK + 35, 0, C.white).box(0.3, 0.3, 7, HX + 1, DECK + 37, 0, C.white).cyl(0.35, 0.6, 14, 106, DECK + 7, 0, C.white);
  k.cyl(0.7, 0.7, 4, 101, DECK + 1, 0, C.steelD, "z").cyl(0.7, 0.7, 4, 97, DECK + 1, 0, C.steelD, "z").rbox(9, 5, 11, HX, DECK + 10, 19 - 16, C.white, 0.2);
  for (const s of [-1, 1]) k.rbox(8, 2.2, 2.6, HX + 0.5, DECK + 9, s * 14, 0xe8752a, 1);
  const list = [], q = rng(19);
  for (let b = 0; b < 15; b++) {
    const x = -106 + b * 13.6; if (Math.abs(x - HX) < 13 || Math.abs(x - (HX - 14)) < 11) continue;
    const rows = Math.min(12, Math.floor((2 * half((x + 7) / L + 0.5, DECK) - 1) / 2.5)); if (rows < 3 || x > 88) continue;
    const base = [4, 5, 6, 6, 5, 6, 5, 4][b % 8] - (x > 60 ? 1 : 0);
    k.box(0.7, base * 2.6 + 1.2, rows * 2.5, x + 6.75, DECK, 0, C.steelD);
    for (let r = 0; r < rows; r++) { const n = Math.max(2, base - (q() < 0.3 ? 1 : 0)); let c = Math.floor(q() * 9); for (let h = 0; h < n; h++) { if (q() < 0.7) c = Math.floor(q() * 9); list.push([x, DECK + 0.6 + h * 2.6, (r - (rows - 1) / 2) * 2.5, c]); } }
  }
  yield; g.add(yield* k.pieces(), containers(list));
  return g;
}

/* ---------- Ship-to-shore crane, straddling the truck lanes ---------- */
function crane() {
  const g = new THREE.Group(), k = new Kit(), col = 0x2f6f95, lt = 0x5b93b3, z0 = -18, z1 = -37, H = 34;
  for (const x of [-9, 9]) {
    for (const z of [z0, z1]) { k.box(1.3, H, 1.3, x, 1.4, z, col); for (let i = -1; i < 2; i += 2) k.rbox(2.6, 1.3, 1.2, x + i * 1.6, 0.2, z, C.dark, 0.2); }
    k.box(1.1, 1.3, z0 - z1, x, 13, (z0 + z1) / 2, col).box(1.1, 1.3, z0 - z1, x, H, (z0 + z1) / 2, col).bar([x, 14, z0], [x, H, z1], 0.6, lt);
    k.bar([x, H + 1, z1], [x * 0.3, H + 17, z1 + 2], 0.9, col).bar([x, H + 1, z0], [x * 0.3, H + 17, z1 + 2], 0.7, col);
  }
  for (const z of [z0, z1]) k.box(19, 1.4, 1.1, 0, 13, z, col).box(19, 1.4, 1.1, 0, H, z, col).box(19, 0.9, 1.5, 0, 1.5, z, C.yellow);
  for (const x of [-2.6, 2.6]) {
    k.box(0.9, 1.7, 88, x, H - 1.4, -42, col);
    for (const z of [-55, -80]) k.bar([x * 1.1, H + 17, z1 + 2], [x, H, z], 0.26, lt);
    k.bar([x * 1.1, H + 17, z1 + 2], [x, H, -2], 0.3, lt);
  }
  for (let z = 0; z > -86; z -= 7) k.box(5.4, 0.35, 0.35, 0, H + 0.1, z, lt);
  k.box(6.2, 0.6, 0.8, 0, H + 16.8, z1 + 2, col).box(6.3, 1.8, 1, 0, H - 1.4, -86, C.red).rbox(6.4, 4, 9, 0, H + 0.4, -12, C.white, 0.3).cyl(0.16, 0.16, 3, 0, H + 18.6, z1 + 2, C.red);
  for (let i = 0; i < 9; i++) k.box(1.2, 0.12, 2, 9.9, 3 + i * 3.4, z0 + (i % 2 ? 0.8 : -0.8), C.yellow);
  g.add(k.build());
  const tr = new THREE.Group(), t = new Kit(); t.box(5.2, 0.8, 5, 0, H - 2.4, 0, C.dark).rbox(2, 2.3, 2, 3.4, H - 5, 1, C.white, 0.2).pane(2.06, 1.2, 2.06, 3.4, H - 4.4, 1); tr.add(t.build());
  const cab = new Kit(); for (const x of [-3, 3]) for (const z of [-0.8, 0.8]) cab.cyl(0.07, 0.07, 1, x, 0.5, z, C.dark, "y", 5); const cable = cab.build(); tr.add(cable);
  const load = new THREE.Group(), s = new Kit(); s.box(12, 0.4, 0.5, 0, 2.75, 0, C.yellow).box(6.5, 0.6, 2, 0, 2.95, 0, C.yellow).box(0.5, 0.4, 2.4, 5.8, 2.7, 0, C.yellow).box(0.5, 0.4, 2.4, -5.8, 2.7, 0, C.yellow); load.add(s.build());
  const b = new Kit(); b.corrugated(12.2, 2.6, 2.44, 0, 0, 0, C.rust, C.rustD); const box = b.build(); box.add(plate(4.4, 0, 1.36, 1.25)); load.add(box); tr.add(load); g.add(tr);
  g.userData.set = (z, y, has) => { tr.position.z = z; load.position.y = y; box.visible = has; cable.position.y = y + 3.4; cable.scale.y = H - 2.4 - (y + 3.4); };
  return g;
}

function gantry(k, x, z) {                                       // yard crane over the stacks
  for (const dx of [-4, 4]) for (const dz of [-13, 13]) k.box(0.8, 17, 0.8, x + dx, 1, z + dz, C.yellow).cyl(0.75, 0.75, 0.7, x + dx, 0.85, z + dz, C.tyre, "z", 16);
  for (const dx of [-2.4, 2.4]) k.box(1, 1.5, 28, x + dx, 18, z, C.yellow);
  for (const dz of [-13, 13]) k.box(9, 0.9, 0.9, x, 17.2, z + dz, C.yellow).box(9, 0.7, 0.7, x, 2, z + dz, C.yellow);
  k.rbox(5.4, 1.4, 4, x, 19.4, z - 4, C.white, 0.2).box(12, 0.4, 2, x, 13.6, z - 4, C.dark); for (const dx of [-3, 3]) k.cyl(0.07, 0.07, 5, x + dx, 16.3, z - 4, C.dark, "y", 5);
}
export function reachStacker() {
  const k = new Kit(); k.rbox(7.4, 1.5, 3.2, 0, 0.9, 0, C.yellow, 0.3).rbox(2, 2.2, 1.6, -1.2, 2.3, 0.7, C.dark, 0.2).pane(2.05, 1.1, 1.65, -1.2, 3, 0.7).rbox(2.2, 1.4, 3.2, -3.4, 1.4, 0, C.dark, 0.3);
  k.bar([-3, 3.2, 0], [5.6, 7.4, 0], 0.8, C.yellow).box(1.2, 1, 1.2, 5.6, 6.6, 0, C.dark).box(1.6, 0.4, 12, 5.8, 6.2, 0, C.yellow);
  for (const x of [-2.8, 2.5]) for (const s of [-1, 1]) k.cyl(0.95, 0.95, 0.9, x, 0.95, s * 1.7, C.tyre, "z", 22).cyl(0.45, 0.45, 0.94, x, 0.95, s * 1.72, C.yellow, "z", 14);
  const g = new THREE.Group(); g.add(k.build()); const b = containers([[0, 0, 0, 0]]); b.rotation.y = Math.PI / 2; b.position.set(5.8, 3.6, 0); g.add(b);
  const c = contact(12, 6, 0.45); c.position.y = 0.03; g.add(c); return g;
}

export const PORT = { x: 748, lane: -26.5, shipX: 762 };
export function* portParts(scene, gate) {
  const k = new Kit(), X0 = 556, X1 = 985;
  const poly = [[X0, QZ], [X1, QZ], [X1, 84], [820, 72], [720, 54], [650, 34], [606, 17], [X0, 6]].map((p) => new THREE.Vector2(p[0], -p[1])).reverse();
  const sg = new THREE.ExtrudeGeometry(new THREE.Shape(poly), { depth: 0.16, bevelEnabled: false }); sg.rotateX(-Math.PI / 2); k.add(sg, 0xcbc7bd, 0, -0.05, 0);
  k.box(X1 - X0, 5.4, 1.2, (X0 + X1) / 2, -5, QZ - 0.4, 0xb9b3a6).box(X1 - X0, 0.35, 0.7, (X0 + X1) / 2, 0.1, QZ + 0.2, C.concrete);
  for (let x = X0 + 3; x < X1; x += 6) k.box(3, 0.37, 0.72, x, 0.1, QZ + 0.2, C.yellow);
  for (let x = X0 + 8; x < X1; x += 13) k.cyl(0.4, 0.55, 0.9, x, 0.5, QZ + 1.6, C.dark, "y", 12).cyl(1, 1, 2.6, x + 4, -1, QZ - 1.6, C.tyre, "z", 18);
  for (const z of [-37, -18]) k.box(X1 - X0 - 6, 0.05, 0.3, (X0 + X1) / 2, 0.11, z, C.steelD);
  for (const z of [-34.8, -29.4, -23.6]) for (let x = 640; x < X1 - 4; x += 8) k.box(4, 0.02, 0.18, x, 0.12, z, 0xf8f6f0);
  yield;
  // stacks on the land side, kept clear of the view to the quay
  const q = rng(5), list = [];
  for (const [x0, n, z0, rows] of [[700, 5, 14, 6], [790, 7, 14, 6], [790, 7, 44, 6], [905, 5, -10, 5]]) for (let i = 0; i < n; i++) {
    const top = 2 + Math.floor(q() * 3);
    for (let r = 0; r < rows; r++) for (let h = 0; h < Math.max(1, top - Math.floor(q() * 2)); h++) list.push([x0 + i * 12.9, 0.12 + h * 2.58, z0 + r * 2.7, Math.floor(q() * 9)]);
  }
  scene.add(containers(list));
  gantry(k, 727, 20.7); gantry(k, 830, 20.7); gantry(k, 858, 50.7);
  yield;
  // terminal office, light masts, people
  k.rbox(24, 7, 11, 632, 0.1, 9, C.white, 0.1).rbox(24.6, 0.4, 11.6, 632, 7.1, 9, 0xd9d3c5, 0.1).box(24.1, 0.5, 11.1, 632, 3.5, 9, C.rust); for (const y of [1.2, 4.7]) for (let i = 0; i < 8; i++) k.pane(2, 1.5, 0.1, 622.6 + i * 2.7, y, 14.53);
  for (const x of [672, 775, 885]) { k.cyl(0.25, 0.5, 30, x, 15, 6, 0xa9aeb2, "y", 10).cyl(1.8, 1.8, 0.5, x, 30, 6, C.steelD); for (let i = 0; i < 6; i++) k.box(0.8, 0.6, 0.5, x + 2 * Math.cos(i), 29.4, 6 + 2 * Math.sin(i), C.white); }
  [[741, -21], [752, -22], [760, -35.4], [701, -21], [811, -21.5], [646, 1], [790, -20]].forEach((p, i) => V.worker(k, p[0], 0.1, p[1], i % 2 ? C.blue : undefined));
  yield;
  // tug
  k.profile([[-9, 0], [8, 0], [10.5, 3.4], [-9.5, 2.4]], 7, 648, WATER - 0.6, -70, C.dark, 0.3).rbox(17, 0.5, 6.4, 648, WATER + 2, -70, C.rust, 0.2).rbox(6, 3.4, 4.4, 650, WATER + 2.4, -70, C.white, 0.2).pane(4.2, 1.2, 4.5, 650.6, WATER + 6.2, -70).rbox(4.4, 0.6, 4.6, 650.6, WATER + 7.4, -70, C.white, 0.1).cyl(0.7, 0.8, 4, 645.6, WATER + 4.4, -70, C.rust);
  yield; scene.add(yield* k.pieces(true, 70));
  yield;
  // gate over the access road
  const ag = new THREE.Group(), a = new Kit(); for (const z of [-7, 7]) a.rbox(1.4, 8, 1.4, 0, 0, z, C.white, 0.1); a.rbox(1.2, 2.2, 15.4, 0, 7.4, 0, C.white, 0.1).box(1.3, 0.3, 15.5, 0, 7.2, 0, C.rust); ag.add(a.build());
  for (const s of [-1, 1]) { const b = sign("CONTAINER TERMINAL", 12.5, 1.3, "#ffffff", "#25262b"); b.position.set(s * 0.62, 8.5, 0); b.rotation.y = (s * Math.PI) / 2; ag.add(b); }
  ag.position.copy(gate.p); ag.rotation.y = gate.r; scene.add(ag);

  const sea = new THREE.Mesh(new THREE.PlaneGeometry(1500, 1300), new THREE.MeshPhongMaterial({ color: 0xb4deeb, specular: 0x10181a, shininess: 40 }));
  sea.rotation.x = -Math.PI / 2; sea.position.set(1230, WATER, -640); sea.receiveShadow = true; scene.add(sea);
  yield;
  // soft ripples
  const w = new Kit(), r = rng(8); for (let i = 0; i < 260; i++) w.box(5 + r() * 14, 0.03, 0.22 + r() * 0.2, 560 + r() * 520, WATER + 0.02, -82 - r() * r() * 330, 0xb9d3d9); const ripples = w.build(false); scene.add(ripples);

  yield; const s1 = yield* ship(); s1.position.set(PORT.shipX, 0, QZ - 18.6); scene.add(s1);
  const s2 = new THREE.Group(); s1.children.forEach((c) => s2.add(c.clone())); s2.position.set(890, -0.6, -330); s2.rotation.y = 0.35; scene.add(s2);
  const cranes = []; for (const d of [-62, 0, 62]) { yield; const c = crane(); c.position.set(PORT.x + d, 0.1, 0); scene.add(c); cranes.push(c); }
  const rs = [reachStacker(), reachStacker()]; rs.forEach((v) => scene.add(v));

  yield;
  // trucks step under the middle crane, take a box each, and move on
  const queue = [], one = () => {
    const v = V.containerTruck(null), b = new Kit(); b.corrugated(12.2, 2.6, 2.44, 0, 0, 0, C.rust, C.rustD);
    const box = b.build(); box.add(plate(4.4, 0, 1.36, 1.25)); box.position.set(-1.9, 1.24, 0); v.add(box); v.userData.box = box; scene.add(v); return v;
  };
  for (let i = 0; i < 6; i++) { queue.push(one()); yield; }
  const cyc = 13, step = 44, shipZ = QZ - 12.35, laneZ = -31.8, top = 29.6 - 3;
  return {
    update(time) {
      const n = time / cyc, f = n - Math.floor(n), mv = smooth(f / 0.32);
      queue.forEach((v, j) => {
        const i = j - 3; v.position.set(PORT.x + 1.9 + (i - 1 + mv) * step, 0.12, laneZ);
        v.userData.box.visible = i > 0 || (i === 0 && f > 0.74); v.userData.wheels.forEach((w) => (w.rotation.z = -v.position.x / v.userData.r));
      });
      const go = smooth((f - 0.34) / 0.2) - smooth((f - 0.84) / 0.16), z = shipZ + (laneZ - shipZ) * go, low = 25.4;
      const y = f < 0.34 ? top - (top - low) * smooth(f / 0.14) * (1 - smooth((f - 0.2) / 0.14)) : f < 0.56 ? top : f < 0.74 ? top - (top - 1.36) * smooth((f - 0.56) / 0.18) : 1.36 + (top - 1.36) * smooth((f - 0.75) / 0.12);
      cranes[1].userData.set(z, y, f > 0.17 && f < 0.74);
      [0, 2].forEach((c, i) => { const t = (time / 21 + i * 0.45) % 1, a = 0.5 - 0.5 * Math.cos(t * Math.PI * 2); cranes[c].userData.set(-13 - 47 * a, 26.2 - 5 * (1 - smooth(a * 4)), true); });
      rs.forEach((v, i) => { const t = time * 0.16 + i * 3; v.position.set(770 + i * 118 + 11 * Math.sin(t), 0.12, i ? -14 : 4); v.rotation.y = i ? Math.PI : 0; });
      ripples.position.x = Math.sin(time * 0.25) * 2.5; s1.position.y = Math.sin(time * 0.5) * 0.07;
    },
  };
}
