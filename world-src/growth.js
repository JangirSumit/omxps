import * as THREE from "three";
import { Kit, C, plate, sign, rng } from "./kit.js";
import { get, take } from "./fleet.js";
import { ease, part } from "./run.js";

/* About: one truck in 1999, 600 trucks today. Every truck in the count is really there:
   7 full models around the first one and 593 simple copies further out. Shadows are flat
   shapes under the trucks, so there is no shadow picture to redraw. */
const N = 600, ROADS = 15, COLS = 20, PITCH = 12.6, STEP = 19.5, PAPER = 0xf3f1ec;
export const trucksAt = (p) => { const e = ease(part(p, 0.05, 0.86)); return e >= 1 ? N : Math.max(1, Math.round(Math.pow(N, e))); };

function simple(kind) {
  const k = new Kit(), wheel = (x) => k.cyl(0.5, 0.5, 2.3, x, 0.5, 0, C.tyre, "z", 8);
  const L = kind === "cont" ? 12 : 8.4, back = kind === "cont" ? -9.4 : -5.6, mid = back + L / 2, nose = back + L;
  k.box(L + 2.6, 0.3, 1, mid + 1.2, 0.78, 0, C.dark).box(2, 2.1, 2.4, nose + 1.35, 0.95, 0, C.white).box(0.06, 0.85, 2.1, nose + 2.36, 1.95, 0, 0x2c3a47).box(1, 0.7, 2.44, nose + 1.6, 2, 0, 0x2c3a47).box(0.1, 0.3, 2.42, nose + 2.36, 0.95, 0, C.yellow);
  if (kind === "tarp") k.box(L, 1.1, 2.44, mid, 1.08, 0, C.rust).box(L - 0.2, 1.3, 2.3, mid, 2.18, 0, C.tarp).box(L - 0.8, 0.3, 1.7, mid, 3.48, 0, C.tarp); else k.box(L, 2.75, 2.44, mid, 1.08, 0, C.rust).box(L + 0.06, 0.1, 2.5, mid, 3.75, 0, C.rustD);
  for (const x of kind === "cont" ? [nose + 1.5, nose - 1.2, back + 3.2, back + 1.8] : [nose + 1.5, back + 2.6, back + 1.3]) wheel(x);
  return { geo: k.build().children[0].geometry, mid, L, back, nose };
}
/* footprint and top of the body, pushed over by the light */
function shadeShape(a, b, h) {
  const s = new THREE.Shape(), dx = h * 0.76, dz = h * 0.7, w = 1.25;
  s.moveTo(a, -w); s.lineTo(a, w); s.lineTo(a + dx, w + dz); s.lineTo(b + dx, w + dz); s.lineTo(b + dx, -w + dz); s.lineTo(b, -w); s.closePath();
  const g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2); return g;
}
export function* growthScene() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(PAPER); scene.fog = new THREE.Fog(PAPER, 200, 500);
  const sun = new THREE.DirectionalLight(0xffeccf, 2.1); sun.position.set(-32, 42, 30); scene.add(new THREE.HemisphereLight(0xe9f0fa, 0xd6cdbd, 2.2), sun);
  const q = rng(41), LEN = 1100, z0 = -((ROADS - 1) / 2) * PITCH;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.MeshLambertMaterial({ color: 0xe4dfd2 })); ground.rotation.x = -Math.PI / 2; scene.add(ground);
  // the Delhi to Mumbai road is there from the start; a new lane pair opens as soon as a truck needs it
  const lane = (color, line) => { const k = new Kit(); k.box(LEN, 0.1, 8.6, 0, 0, 0, color); for (const s of [-3.95, 3.95]) k.box(LEN, 0.02, 0.16, 0, 0.1, s, line); for (let x = -LEN / 2 + 4; x < LEN / 2; x += 9) k.box(3.4, 0.02, 0.16, x, 0.1, 0, line); return k.build(false).children[0]; };
  const mr = 7, first = lane(0x77777a, 0xf5f3ee); first.position.z = z0 + mr * PITCH; scene.add(first); yield;
  const more = new THREE.InstancedMesh(lane(0xcfc8b9, 0xfbfaf6).geometry, new THREE.MeshLambertMaterial({ vertexColors: true }), ROADS); more.frustumCulled = false; scene.add(more); yield;
  const M = new THREE.Matrix4(), many = (geo, mat, list, after) => { const m = new THREE.InstancedMesh(geo, mat, list.length); list.forEach((a, i) => { M.makeScale(a[3] || 1, a[3] || 1, a[3] || 1).setPosition(a[0], a[1], a[2]); m.setMatrixAt(i, M); }); m.frustumCulled = false; scene.add(m); after?.(m); return m; };
  const t = new Kit().cyl(0.13, 0.2, 2, 0, 1, 0, 0x9a7a5c, "y", 6).add(new THREE.SphereGeometry(1.35, 9, 6), 0x93a575, 0, 2.7, 0).add(new THREE.SphereGeometry(0.9, 7, 5), 0x82976a, 0.7, 3.5, 0.3), wood = [];
  for (let r = -3; r < ROADS + 2; r++) for (let x = -470 + q() * 20; x < 470; x += 20 + q() * 46) if (r !== mr || x < -14 || x > 34) wood.push([x, 0, z0 + (r + 0.5) * PITCH, 0.6 + q() * 0.5]);
  many(t.build().children[0].geometry, new THREE.MeshLambertMaterial({ vertexColors: true }), wood); yield;
  // the first truck keeps to the middle; every other truck has a place on one of 30 lanes
  const places = []; for (let r = 0; r < ROADS; r++) for (const s of [-2, 2]) for (let c = 0; c < COLS; c++) { const lead = r === mr && s === 2 && c === 10; places.push({ x: lead ? 0 : (c - 10) * STEP + (s < 0 ? 8 : 0) + (q() - 0.5) * 7, z: z0 + r * PITCH + s, lead }); }
  places.sort((a, b) => (b.lead ? 1 : 0) - (a.lead ? 1 : 0) || Math.hypot(a.x, a.z * 1.25) - Math.hypot(b.x, b.z * 1.25));
  const KIND = ["box", "cont", "tarp"], near = 7, fleet = [], real = [];
  const flat = new THREE.MeshBasicMaterial({ color: 0x2a2620, transparent: true, opacity: 0.26, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  for (const n of KIND) { get(n); yield; }
  places.forEach((a, i) => { a.kind = i === 0 ? "box" : KIND[[0, 1, 1, 2, 0, 1][Math.floor(q() * 6)]]; a.born = i < 1 ? -1 : 0.05 + 0.81 * unease(Math.log(i + 0.5) / Math.log(N)); });
  for (const a of places.slice(0, near)) { const v = take(a.kind); v.children[v.children.length - 1].visible = false; scene.add(v); real.push([a, v]); yield; }
  const all = new THREE.Group(); scene.add(all); const cone = {}; for (const n of KIND) {
    const s = simple(n), mine = places.filter((a) => a.kind === n), rest = mine.filter((a) => !places.slice(0, near).includes(a));
    const body = new THREE.InstancedMesh(s.geo, new THREE.MeshLambertMaterial({ vertexColors: true }), rest.length), under = new THREE.InstancedMesh(shadeShape(s.back, s.nose + 2.2, 3.2), flat, mine.length), logo = plate(5.4, 0, 0, 0), panel = n === "tarp" ? null : new THREE.InstancedMesh(new THREE.PlaneGeometry(5.4, 2.2).translate(s.mid, 2.45, 1.26), logo.material, rest.length);
    for (const m of [body, under, panel]) if (m) { m.frustumCulled = false; all.add(m); } cone[n] = { body, under, panel, rest, mine }; yield;
  }
  // roadside: the route board and a milestone with the year
  const post = new Kit(); for (const x of [-3.4, 3.4]) post.box(0.22, 5.4, 0.22, x, 0, -0.32, C.steelD); post.box(8.4, 2.5, 0.12, 0, 3.3, -0.1, C.white); const board = post.build(false), text = sign("DELHI – MUMBAI", 8, 2.1, "#fbfaf6", "#111114"); text.position.set(0, 4.55, 0.02); board.add(text); board.position.set(13, 0, z0 + mr * PITCH - 6); scene.add(board);
  const st = new Kit().box(1.7, 1.3, 0.55, 0, 0, 0, C.white).cyl(0.85, 0.85, 0.55, 0, 1.3, 0, C.yellow, "z", 24), stone = st.build(false), year = sign("1999", 1.5, 0.7, "#f4f1ea", "#111114"); year.position.set(0, 0.75, 0.26); stone.add(year); stone.scale.setScalar(1.5); stone.position.set(12.5, 0, z0 + mr * PITCH + 6); scene.add(stone);
  const opens = Array.from({ length: ROADS }, (_, r) => Math.min(...places.filter((a) => Math.abs(a.z - (z0 + r * PITCH)) < 3).map((a) => a.born))), tgt = new THREE.Vector3(), rad = THREE.MathUtils.degToRad;
  return { scene, update(p, cam, asp) {
    const e = ease(part(p, 0.05, 0.9)), dist = 96 * Math.pow(1040 / 96, e) * (asp < 1.45 ? 1.45 / asp : 1), drive = p * 46;
    const put = (m, i, a, s) => { if (s <= 0) M.makeScale(0, 0, 0); else M.makeScale(s, s, s).setPosition(a.x - (1 - a.k) * 34, 0.1, a.z); m.setMatrixAt(i, M); };
    opens.forEach((b, r) => { const f = r === mr ? 0 : ease(part(p, b - 0.045, b + 0.02)); M.makeScale(f || 1e-4, f ? 1 : 1e-4, f || 1e-4).setPosition(0, f ? 0 : -1, z0 + r * PITCH); more.setMatrixAt(r, M); }); more.instanceMatrix.needsUpdate = true;
    for (const a of places) { const f = a.born < 0 ? 1 : part(p, a.born, a.born + 0.05); a.moved = f !== a.f; a.f = f; a.k = 1 - (1 - f) * (1 - f) * (1 - f); a.s = Math.min(1, f * 5); }
    all.position.x = drive;
    // only trucks that are still arriving are touched
    for (const c of Object.values(cone)) { let any = false; c.rest.forEach((a, i) => { if (!a.moved) return; any = true; put(c.body, i, a, a.s); if (c.panel) put(c.panel, i, a, a.s); }); c.mine.forEach((a, i) => { if (!a.moved) return; any = true; put(c.under, i, a, a.s); }); if (any) for (const m of [c.body, c.under, c.panel]) if (m) m.instanceMatrix.needsUpdate = true; }
    for (const [a, v] of real) { v.visible = a.s > 0; const x = a.x + drive - (1 - a.k) * 34; v.position.set(x, 0.1, a.z); v.userData.wheels.forEach((w) => (w.rotation.z = -x / v.userData.r)); }
    const pi = rad(17 + 25 * e), ya = rad(38 + 14 * e); tgt.set(drive + 1 + 3 * e, 2.4 * (1 - e), z0 + mr * PITCH - 6 * e);
    cam.position.set(tgt.x + Math.sin(ya) * Math.cos(pi) * dist, tgt.y + Math.sin(pi) * dist, tgt.z + Math.cos(ya) * Math.cos(pi) * dist); cam.lookAt(tgt); cam.near = dist * 0.2; cam.far = dist * 4; cam.updateProjectionMatrix();
    scene.fog.near = dist * (1.2 - 0.06 * e); scene.fog.far = dist * (2.2 - 0.55 * e);
  } };
}
/* inverse of ease(), so that a truck appears when the counter reaches it */
function unease(y) { let a = 0, b = 1; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; ease(m) < y ? (a = m) : (b = m); } return (a + b) / 2; }
