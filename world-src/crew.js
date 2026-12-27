import * as THREE from "three";
import { Kit, C, plate, rng } from "./kit.js";
import { warehouse, tree } from "./heroes.js";
import { take } from "./fleet.js";
import * as V from "./vehicles.js";
import { ease, part } from "./run.js";

/* Careers: a yard with people at work. pick(1) shows the drivers, pick(2) the loading crew, pick(3) the office team.
   The people of that role work for a few seconds, then everything rests and nothing more is drawn. */
const PAPER = 0xf3f1ec, ACT = 7, S = 1.22;
/** Faceless model figure with arms and legs; looks towards +x. */
function person(top, { trousers = 0x3b4048, cap = "helmet", band = true } = {}) {
  const o = new THREE.Group(), limb = (k, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); g.add(k.build()); o.add(g); return g; };
  const b = new Kit().rbox(0.27, 0.62, 0.44, 0, 0.84, 0, top, 0.11).cyl(0.06, 0.07, 0.14, 0, 1.5, 0, C.skin, "y", 10).add(new THREE.SphereGeometry(0.135, 16, 12), C.skin, 0, 1.66, 0);
  if (band) b.rbox(0.285, 0.07, 0.455, 0, 1.06, 0, 0xf4f1e4, 0.03); if (cap === "helmet") b.add(new THREE.SphereGeometry(0.165, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), C.yellow, 0, 1.69, 0).cyl(0.2, 0.2, 0.025, 0.03, 1.69, 0, C.yellow, "y", 16); else b.add(new THREE.SphereGeometry(0.147, 16, 9, 0, Math.PI * 2, 0, Math.PI * 0.56), 0x2a2422, -0.012, 1.68, 0);
  o.add(b.build()); const L = [], A = [];
  for (const s of [-1, 1]) { L.push(limb(new Kit().cyl(0.095, 0.075, 0.8, 0, -0.42, 0, trousers, "y", 10).rbox(0.26, 0.1, 0.13, 0.05, -0.88, 0, 0x2b2320, 0.04), 0, 0.88, s * 0.12)); A.push(limb(new Kit().cyl(0.07, 0.06, 0.34, 0, -0.17, 0, top, "y", 10).cyl(0.05, 0.045, 0.3, 0, -0.46, 0, C.skin, "y", 9).add(new THREE.SphereGeometry(0.062, 10, 8), C.skin, 0, -0.63, 0), 0, 1.4, s * 0.285)); }
  o.scale.setScalar(S); return Object.assign(o, { L, A, walk(d, on = 1) { const w = Math.sin(d * 4.4) * 0.55 * on; L[0].rotation.z = w; L[1].rotation.z = -w; if (!o.busy) { A[0].rotation.z = -w * 0.8; A[1].rotation.z = w * 0.8; } }, arms(a, b = a) { o.busy = true; A[0].rotation.z = a; A[1].rotation.z = b; return o; }, sit() { L.forEach((l) => (l.rotation.z = 1.45)); return o; } });
}
export function* crewScene() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(PAPER); scene.fog = new THREE.Fog(PAPER, 135, 230);
  const sun = new THREE.DirectionalLight(0xffeccf, 2.1), E = 38; sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); sun.shadow.radius = 2.4; sun.shadow.normalBias = 0.04; sun.shadow.intensity = 0.82; Object.assign(sun.shadow.camera, { left: -E, right: E, top: E, bottom: -E, near: 1, far: 150 }); sun.position.set(-32, 46, 32); scene.add(new THREE.HemisphereLight(0xe9f0fa, 0xd6cdbd, 2.2), sun);
  const g = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), new THREE.MeshLambertMaterial({ color: 0xe3dccd })); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; scene.add(g); yield;
  const k = new Kit(), put = (o, x, z, ry = 0, y = 0.12) => { o.position.set(x, y, z); o.rotation.y = ry; scene.add(o); return o; };
  k.box(92, 0.1, 40, 6, 0, 2, 0xd9d1c2); for (let x = -34; x < 50; x += 7) k.box(0.1, 0.02, 39, x, 0.1, 2, 0xcbc2b1); k.box(170, 0.08, 9, 0, 0, 28, C.asphalt); for (let x = -80; x < 80; x += 6) k.box(3, 0.02, 0.22, x, 0.08, 28, 0xf5f3ee);
  warehouse(k, scene, 13, -8, 38, 12, 7.4, 6); yield;
  for (const [x, z, s] of [[-36, -12, 1.8], [-31, -15, 1.4], [38, -14, 1.8], [43, -8, 1.5], [-38, 2, 1.4], [44, 14, 1.6], [-37, 17, 1.6]]) tree(k, x, z, s); yield;
  // office without a front wall and roof, so that you can look in
  const ox = -21, oz = -5; k.rbox(17, 0.3, 11, ox, 0.05, oz, 0xe9e2d2, 0.06).box(17, 4.4, 0.3, ox, 0.3, oz - 5.4, 0xf4f0e6).box(0.3, 4.4, 11, ox - 8.4, 0.3, oz, 0xefeadd).box(17.2, 0.4, 0.44, ox, 4.7, oz - 5.4, C.red).box(0.44, 0.4, 11.1, ox - 8.4, 4.7, oz, C.red); for (const x of [-4.4, 0, 4.4]) k.pane(3, 1.7, 0.1, ox + x, 1.9, oz - 5.24);
  scene.add(plate(6, ox, 6.6, oz - 5.3)); k.box(6.3, 2.7, 0.24, ox, 5.2, oz - 5.45, 0xd9d3c5);
  const q = rng(4); for (let r = 0; r < 3; r++) { k.box(0.7, 0.1, 5.4, ox - 7.8, 0.9 + r, oz - 1.6, C.wood); for (let i = 0; i < 9; i++) if (q() < 0.85) k.rbox(0.5, 0.62, 0.42, ox - 7.8, 1 + r, oz - 3.9 + i * 0.56, [C.rust, C.blue, 0xe4d8c0, C.sageD, C.red][Math.floor(q() * 5)], 0.03); } for (const z of [-4.3, 1.1]) k.box(0.7, 3, 0.1, ox - 7.8, 0.3, oz + z, C.woodD); yield;
  const desk = (x, z) => { k.rbox(1.3, 0.12, 2.9, x, 1.18, z, C.wood, 0.04); for (const s of [-1, 1]) k.box(1.1, 0.95, 0.12, x, 0.3, z + s * 1.25, C.woodD); k.rbox(0.1, 0.72, 1.15, x + 0.24, 1.5, z - 0.2, C.dark, 0.04).box(0.3, 0.22, 0.2, x + 0.26, 1.3, z - 0.2, C.dark).rbox(0.34, 0.04, 0.9, x - 0.28, 1.3, z - 0.2, 0xf1ece0, 0.01).box(0.42, 0.05, 0.6, x - 0.1, 1.3, z + 0.9, C.white).box(0.42, 0.05, 0.6, x - 0.06, 1.35, z + 0.86, 0xe9e2d2); k.cyl(0.34, 0.34, 0.1, x - 1.4, 0.98, z - 0.1, C.dark, "y", 18).cyl(0.07, 0.07, 0.6, x - 1.4, 0.64, z - 0.1, C.steelD, "y", 8).cyl(0.36, 0.36, 0.06, x - 1.4, 0.34, z - 0.1, C.dark, "y", 16).rbox(0.1, 0.8, 0.62, x - 1.78, 1.2, z - 0.1, C.dark, 0.05); };
  desk(ox - 2.6, oz - 2.6); desk(ox + 2.2, oz - 2.6); k.rbox(1.1, 1.36, 5, ox + 5.8, 0.3, oz + 0.6, 0xf4f0e6, 0.06).rbox(1.4, 0.12, 5.3, ox + 5.8, 1.66, oz + 0.6, C.wood, 0.04).box(0.06, 0.4, 5, ox + 6.38, 0.9, oz + 0.6, C.red).box(0.5, 0.06, 0.7, ox + 5.8, 1.78, oz + 2.2, C.white); yield;
  // goods on the yard
  for (const [x, z, n] of [[-7.4, -4.6, 0], [-5.8, -4.8, 2], [-7.6, -3, 1], [16, -5, 0], [17.6, -5.2, 0], [23, -5, 2], [28, -4.6, 1]]) { const p = new Kit(); V.pallet(p, 0, 0, 0, n); put(p.build(), x, z).scale.setScalar(1.25); } scene.add(k.build()); yield;

  // vehicles
  const big = put(take("cont"), 13, 10), open = put(take("open"), 7.4, 0.4), small = put(take("lcv"), -8, 17.4); small.scale.setScalar(1.12); yield; const lift = put(V.forklift(), -8, 0.4); lift.scale.setScalar(1.2); yield;
  // people: drivers, loading crew, office
  const O = 0xe8752a, driver = person(C.white, { cap: "hair", band: false, trousers: 0x4a5a78 }), mate = person(0x4d6a86, { cap: "hair", band: false }), two = person(C.blue, { cap: "hair", band: false }); put(driver, 25, 13.4, Math.PI); put(mate, 21.6, 15.4, 2.2); put(two, 5, 15.2, -1.2);
  const a = person(O), b = person(O), lead = person(C.yellow), check = person(O); put(a, 0, -4); put(b, 0, -4); put(lead, -1.8, 4.6, 2.6); put(check, 11, 3.6, -2.4).arms(1.1, 1.3); const board = new Kit().rbox(0.05, 0.5, 0.36, 0, 0, 0, C.wood, 0.02).box(0.02, 0.42, 0.3, 0.035, 0.04, 0, C.white).build(); board.position.set(0.5, 1.02, 0); board.rotation.z = -0.7; check.add(board);
  const carton = new Kit().rbox(0.7, 0.56, 0.66, 0, 0, 0, 0xcfa36c, 0.03).box(0.72, 0.02, 0.12, 0, 0.55, 0, 0xb58a52).build(); carton.scale.setScalar(1.3); scene.add(carton); yield;
  const sit1 = person(0x5b7f95, { cap: "hair", band: false }).sit().arms(1.1), sit2 = person(0xb9543a, { cap: "hair", band: false }).sit().arms(1.2, 0.95), desk1 = person(C.white, { cap: "hair", band: false }), guest = person(0x6b7f5a, { cap: "hair", band: false }); put(sit1, ox - 4, oz - 2.7, 0, 0.02); put(sit2, ox + 0.8, oz - 2.7, 0, 0.02); put(desk1, ox + 4.6, oz + 2.4, 0, 0.36); put(guest, ox + 7.7, oz + 1.6, Math.PI, 0.36); guest.arms(0.5);
  const note = new Kit().box(0.46, 0.03, 0.34, 0, 0, 0, 0xffffff).box(0.3, 0.035, 0.05, 0, 0, -0.06, C.red).build(); scene.add(note); yield;

  const cams = [[6, 1, 3, 132, 0.3, 0.6], [19.4, 1.8, 11.6, 44, 0.42, 0.42], [4.6, 1.5, -0.2, 50, -0.12, 0.5], [ox + 1.4, 1.9, oz + 0.2, 45, 0.34, 0.56]], from = [...cams[0]], to = [...cams[0]], v = [...cams[0]]; let role = 0, t = 0;
  function people(r, t) {
    // drivers: one walks to the cab, the small truck leaves
    let s = r === 1 ? ease(part(t, 0.6, 3.6)) : 1; driver.position.x = 25 - 3.3 * s; driver.rotation.y = Math.PI - 0.9 * ease(part(s, 0.86, 1)); driver.busy = false; driver.walk(driver.position.x, s < 1 && s > 0 ? 1 : 0); if (s === 1) driver.arms(0.1, 1.9 + 0.35 * Math.sin(Math.min(t, 6) * 5) * part(t, 3.6, 4) * (1 - part(t, 5.4, 6))); mate.arms(0.15, 1.2); two.arms(0.1, 2.3 + (r === 1 ? 0.3 * Math.sin(t * 6) * (1 - part(t, 4, 5)) : 0));
    small.position.x = r === 1 ? -4 + 16 * ease(part(t, 0.3, ACT - 0.6)) : 12; small.userData.wheels.forEach((w) => (w.rotation.z = -small.position.x / 0.4));
    // loading: the forklift brings a pallet to the truck, two people carry a carton
    s = r === 2 ? ease(part(t, 0.4, 4)) : 0; lift.position.x = -9.6 + 5.2 * s; lift.userData.lift.position.y = 0.3 + 0.95 * (r === 2 ? ease(part(t, 3.4, 5)) : 0); lead.arms(0.1, 2.2 + (r === 2 ? 0.35 * Math.sin(t * 5.5) * (1 - part(t, 4.4, 5)) : 0));
    s = r === 2 ? part(t, 0.4, 5.6) : 0.35; const x = 14.6 - 6.4 * s, z = -4.2 + 0.5 * s; a.position.set(x - 1.05, 0.12, z); b.position.set(x + 1.05, 0.12, z); b.rotation.y = Math.PI; a.rotation.y = 0; for (const p of [a, b]) { p.arms(1.05); p.walk((p === a ? -1 : 1) * x * 1.5, r === 2 && s < 1 ? 0.6 : 0); } carton.position.set(x, 1.02 + 0.02 * Math.sin(x * 6), z);
    // office: a consignment note is taken from the desk to the counter
    s = r === 3 ? ease(part(t, 0.6, 3.8)) : 1; desk1.position.set(ox + 3.4 + 1.2 * s, 0.36, oz - 1.4 + 2.9 * s); desk1.rotation.y = -1.15 * (1 - part(s, 0.8, 1)); desk1.arms(1.25 + 0.15 * part(t, 3.8, 4.6), 1.25); desk1.walk(desk1.position.z * 1.4, r === 3 && s < 1 && s > 0 ? 0.8 : 0); note.position.set(desk1.position.x + 0.95 * Math.cos(desk1.rotation.y), 1.92 + 0.1, desk1.position.z - 0.95 * Math.sin(desk1.rotation.y)); note.rotation.y = desk1.rotation.y; guest.arms(0.2, r === 3 ? 0.4 + 0.9 * ease(part(t, 3.6, 4.6)) : 1.3); const n = r === 3 && t < ACT - 0.5 ? Math.sin(t * 13) * 0.07 : 0; sit1.arms(1.1 + n, 1.1 - n); sit2.arms(1.2 - n, 0.95 + n);
  }
  people(0, 0);
  return { scene, sun, pick(r) { if (r === role) return; role = r; t = 0; from.splice(0, 6, ...v); to.splice(0, 6, ...cams[r]); },
    update(p, cam, asp, dt) { if (p) { role = p; t = 4.2; v.splice(0, 6, ...cams[p]); } else { t += dt; const e = ease(part(t, 0, 1.6)); for (let i = 0; i < 6; i++) v[i] = from[i] + (to[i] - from[i]) * e; }
      people(role, t); const [x, y, z, d, az, el] = v, D = d * Math.max(1, 1.3 / asp); cam.position.set(x + D * Math.sin(az) * Math.cos(el), y + D * Math.sin(el), z + D * Math.cos(az) * Math.cos(el)); cam.lookAt(x, y, z); return role > 0 && t < ACT; } };
}
