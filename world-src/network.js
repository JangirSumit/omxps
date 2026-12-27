import * as THREE from "three";
import { Kit, C, rng } from "./kit.js";
import { get } from "./fleet.js";
import { OUTLINE, RIVERS } from "./india.js";
import { OFFICES } from "virtual:site";
import { ease, part, clamp } from "./run.js";

/* Offices: India as a relief model. pick(name) sends a truck from the Delhi head office to that branch and brings the
   camera to it. Branch positions are read from offices.html when the scripts are built. Nothing moves until a branch is picked. */
const S = 10.4, LAT = 22.6, LON = 82.2, TOP = 5.95, SEA = 0xc9dbdd;
const pj = (lon, lat) => [(lon - LON) * S, -(lat - LAT) * S * 1.05];
const HQ = pj(OFFICES[0].lon, OFFICES[0].lat);
/* Branches in and around Delhi are moved a little apart, so that they do not sit on top of the head office. */
export const PINS = OFFICES.slice(1).map((o) => { let [x, z] = pj(o.lon, o.lat); const dx = x - HQ[0], dz = z - HQ[1], d = Math.hypot(dx, dz) || 1, m = Math.max(d, 5.4) / d; return { name: o.name, x: HQ[0] + dx * m, z: HQ[1] + dz * m }; });
/* The road to a branch: one gentle bend. */
const bend = (a) => [(HQ[0] + a.x) / 2 - (a.z - HQ[1]) * 0.12, (HQ[1] + a.z) / 2 + (a.x - HQ[0]) * 0.12];
const V3 = (x, z, y = 0) => new THREE.Vector3(x, y, z);
function ribbon(points, w, y) {
  const c = new THREE.CatmullRomCurve3(points), n = Math.ceil(c.getLength() / 2), pos = [], P = [];
  for (let i = 0; i <= n; i++) { const a = c.getPoint(i / n), t = c.getTangent(i / n), l = Math.hypot(t.x, t.z), W = w * (0.45 + 0.55 * (i / n)); P.push([a.x + (t.z / l) * W, a.z - (t.x / l) * W, a.x - (t.z / l) * W, a.z + (t.x / l) * W]); }
  for (let i = 0; i < n; i++) { const a = P[i], b = P[i + 1]; for (const [x, z] of [[a[0], a[1]], [a[2], a[3]], [b[0], b[1]], [a[2], a[3]], [b[2], b[3]], [b[0], b[1]]]) pos.push(x, y, z); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
}

export function* officesScene() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(SEA);
  const sun = new THREE.DirectionalLight(0xffeccf, 2.1), E = 178; sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 2.4; sun.shadow.normalBias = 0.3; sun.shadow.intensity = 0.7; Object.assign(sun.shadow.camera, { left: -E, right: E, top: E, bottom: -E, near: 1, far: 640 });
  sun.position.set(-150, 260, 120); scene.add(new THREE.HemisphereLight(0xe9f0fa, 0xd6cdbd, 2.2), sun);
  const line = new THREE.CatmullRomCurve3(OUTLINE.map((p) => { const q = pj(p[0], p[1]); return new THREE.Vector3(q[0], q[1], 0); }), true, "centripetal").getPoints(620).map((p) => new THREE.Vector2(p.x, -p.y)); yield;
  const k = new Kit(), land = new THREE.ExtrudeGeometry(new THREE.Shape(line), { depth: 5, bevelEnabled: true, bevelSize: 0.4, bevelThickness: 0.5, bevelSegments: 2 }); land.rotateX(-Math.PI / 2); k.add(land, 0xe3dccb, 0, 0.4, 0); yield;
  const inside = (x, z) => { let c = false; for (let i = 0, j = line.length - 1; i < line.length; j = i++) { const a = line[i], b = line[j]; if (a.y > -z !== b.y > -z && x < ((b.x - a.x) * (-z - a.y)) / (b.y - a.y) + a.x) c = !c; } return c; };
  // hills: Himalaya, Aravalli, Western and Eastern Ghats, central highlands, north-east
  const hills = [], roads = PINS.flatMap((o) => new THREE.QuadraticBezierCurve3(V3(HQ[0], HQ[1]), V3(...bend(o)), V3(o.x, o.z)).getPoints(30).map((v) => [v.x, v.z])), ridge = function* (list, size, n, h) { for (const [i, [lon, lat, own]] of list.entries()) { const [x, z] = pj(lon, lat), r = Math.min(own || size, ...roads.map((a) => Math.hypot(a[0] - x, a[1] - z) - 3.5)); if (r < 3.2) continue; hills.push([x, z, r + 1.5]);
    for (let j = 0; j < n; j++) { const R = r * (1 - j / (n + 0.6)), p = []; let ok = true;
      for (let a = 0; a < 36; a++) { const t = (a / 36) * Math.PI * 2, w = R * (1 + 0.12 * Math.sin(2 * t + i) + 0.08 * Math.sin(3 * t + i * 2)), X = x + Math.cos(t) * w, Z = z + Math.sin(t) * w * 0.8; if (!inside(X * 1.01, Z * 1.01)) ok = false; p.push(new THREE.Vector2(X, -Z)); }
      if (!ok) continue; const e = new THREE.ExtrudeGeometry(new THREE.Shape(p.reverse()), { depth: h, bevelEnabled: false }); e.rotateX(-Math.PI / 2); k.add(e, new THREE.Color(0xbcc6a0).lerp(new THREE.Color(0xf6f3ea), j / n).getHex(), 0, 5.8 + j * h, 0); } yield; } };
  yield* ridge([[74.7, 35.8], [76.4, 34.9], [78.2, 34.6], [76.4, 33], [77.9, 32.9], [77.7, 31.7], [79.2, 30.5]], 12, 6, 1.7); yield* ridge([[72.4, 25.9], [73.2, 24.7], [74.2, 23.6], [78.6, 22.3], [81.2, 22.9], [83.6, 20.3], [85.2, 23.4], [94.4, 27.9], [93.6, 25.3]], 9, 3, 1.1); yield* ridge([[74.3, 16.6], [75.4, 14], [76.8, 11.2], [77.2, 9.7], [79, 15.2]], 6.5, 3, 1.1);
  RIVERS.forEach((r) => k.add(ribbon(r.map((p) => { const q = pj(p[0], p[1]); return V3(q[0], q[1]); }), 0.75, TOP + 0.03), 0xa9c8d0)); yield;
  // small trees, away from the branches, hills and rivers
  const q = rng(23), wet = RIVERS.flatMap((r) => new THREE.CatmullRomCurve3(r.map((p) => V3(...pj(p[0], p[1])))).getPoints(60)), crown = new Kit().cyl(0.09, 0.13, 0.7, 0, 0.35, 0, 0x9a7a5c, "y", 5).add(new THREE.SphereGeometry(0.72, 11, 8), 0x8fa172, 0, 1.15, 0).add(new THREE.SphereGeometry(0.48, 8, 6), 0x7d9266, 0.3, 1.6, 0.1).build().children[0];
  const trees = new THREE.InstancedMesh(crown.geometry, crown.material, 420), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), U = new THREE.Vector3(0, 1, 0); let n = 0;
  for (let i = 0; n < 420 && i < 5000; i++) { const x = (q() - 0.5) * 300, z = (q() - 0.5) * 320; if (!inside(x, z) || !inside(x + 2, z) || !inside(x - 2, z) || !inside(x, z + 2) || !inside(x, z - 2) || PINS.some((o) => Math.hypot(o.x - x, o.z - z) < 2.6) || Math.hypot(HQ[0] - x, HQ[1] - z) < 7 || hills.some((h) => Math.hypot(h[0] - x, h[1] - z) < h[2]) || wet.some((w) => Math.hypot(w.x - x, w.z - z) < 1.8)) continue; const s = (0.8 + q() * 0.9) * (Math.hypot(HQ[0] - x, HQ[1] - z) < 30 ? 0.42 : 1); trees.setMatrixAt(n++, M.compose(V3(x, z, TOP), Q.setFromAxisAngle(U, q() * 6), new THREE.Vector3(s, s, s))); if (i % 60 === 0) yield; }
  trees.count = n; trees.castShadow = true; trees.frustumCulled = false; scene.add(trees);
  const still = k.build(); scene.add(still); yield;
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(3600, 3600), new THREE.MeshLambertMaterial({ color: SEA })); sea.rotation.x = -Math.PI / 2; sea.receiveShadow = true; scene.add(sea);

  // pins, head office and truck keep the same size on the screen, however close the camera is
  const pin = (red) => new Kit().cyl(1.7, 1.7, 0.5, 0, 0.25, 0, C.white, "y", 22).cyl(0.36, 0.36, 5.2, 0, 3, 0, C.dark, "y", 10).add(new THREE.SphereGeometry(red ? 2.5 : 1.75, 20, 14), red ? C.red : 0xc2402a, 0, red ? 7 : 6.2, 0).build();
  const small = pin(false), big = pin(true), pins = PINS.map((o) => { const g = small.clone(); g.position.set(o.x, TOP, o.z); scene.add(g); return { ...o, g, on: 0 }; }); big.visible = false; scene.add(big); yield;
  const h = new Kit(); h.rbox(11, 0.7, 10, 0, 0, 0, C.white, 0.2).rbox(7, 5, 5.4, 0, 0.7, 0, C.white, 0.2).box(7.2, 0.9, 5.6, 0, 5.7, 0, C.red).cyl(0.22, 0.22, 7, 0, 9.4, 0, C.dark).box(4.4, 2.6, 0.24, 2.2, 10.4, 0, C.red); for (const y of [1.8, 3.8]) h.pane(5.8, 1, 5.5, 0, y, 0).pane(7.1, 1, 4.4, 0, y, 0);
  const hq = h.build(); hq.position.set(HQ[0], TOP, HQ[1]); scene.add(hq);
  const truck = get("cont"); truck.visible = false; scene.add(truck); yield;

  const road = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshLambertMaterial({ color: 0x62646a, side: THREE.DoubleSide })), dash = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshLambertMaterial({ color: 0xf6f3ea, side: THREE.DoubleSide })); road.visible = dash.visible = false; road.receiveShadow = true; road.frustumCulled = dash.frustumCulled = false; scene.add(road, dash);
  function strip(mesh, c, w, y, n, gap) { const pos = []; for (let i = 0; i < n; i++) { if (gap && i % 2) continue; const a = c.getPointAt(i / n), b = c.getPointAt((i + 1) / n), s = c.getTangentAt(i / n), t = c.getTangentAt((i + 1) / n), A = [a.x + s.z * w, a.z - s.x * w], B = [a.x - s.z * w, a.z + s.x * w], D = [b.x + t.z * w, b.z - t.x * w], F = [b.x - t.z * w, b.z + t.x * w]; for (const v of [A, B, D, B, F, D]) pos.push(v[0], y, v[1]); } mesh.geometry.dispose(); mesh.geometry = new THREE.BufferGeometry(); mesh.geometry.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); mesh.geometry.setAttribute("normal", new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); mesh.geometry.setDrawRange(0, 0); mesh.userData.n = pos.length / 3; }

  // names: Delhi always, some cities in the full view (most important first), and the branch that is picked or pointed at
  const HEAD = "Delhi head office", MAIN = ["Mumbai", "Bangalore", "Chennai", "Hyderabad", "Ahmedabad", "Jaipur", "Chandigarh", "Jharkhand", "Pune", "Gandhidham"], SHOWN = { Jharkhand: "Jamshedpur", Delhi: "Transport Nagar" }, tags = {};
  const tag = (name, x, z, red) => (tags[name] ??= (() => {
    const c = document.createElement("canvas"), g = c.getContext("2d"), f = "600 30px Inter, Arial, sans-serif"; g.font = f; const text = SHOWN[name] || name, w = Math.ceil(g.measureText(text).width) + 32; c.width = w; c.height = 52; g.font = f; g.fillStyle = red ? "#e10a0a" : "#fff"; g.beginPath(); g.roundRect(0, 0, w, 52, 26); g.fill(); g.fillStyle = red ? "#fff" : "#111114"; g.textBaseline = "middle"; g.fillText(text, 16, 28);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true })); s.userData = { w: (w * 27) / 52, x, z, up: red ? 6 : 4, side: 0 }; s.renderOrder = red ? 6 : 5; scene.add(s); return s; })());
  tag(HEAD, HQ[0], HQ[1], true); for (const o of PINS) if (MAIN.includes(o.name)) tag(o.name, o.x, o.z); yield;

  const all = { x: -8, z: 2, d: 1010 }, view = { ...all }, from = { ...all }, to = { ...all }; let t = 9, sel = null, curve = null, over = null, first = true, cam0 = null, H0 = 900, room = null;
  const RUN = 2.5, F = new THREE.Vector3(), D = new THREE.Vector3(), eye = new THREE.PerspectiveCamera(20, 1, 5, 1600);

  /* Making room. The page tells how large the map is, which part of it is free, and where the address card lies on it
     (room: w, h, left, top, right, bottom, card: [left, top, right, bottom], all in pixels). The camera then moves back
     only as far as needed for everything important to be on the free part, and every name looks for a place of its own. */
  const aim = (c, v) => { c.position.set(v.x + v.d * 0.06, v.d * 0.86, v.z + v.d * 0.5); c.lookAt(v.x, 0, v.z); c.updateMatrixWorld(); };
  const px = (c, x, y, z) => { F.set(x, y, z).project(c); return [((F.x + 1) / 2) * room.w, ((1 - F.y) / 2) * room.h]; };
  const SIDES = [[1, 0], [-1, 0], [0, -1], [0, 1], [1, -1], [-1, -1], [1, 1], [-1, 1]], GAP = 11; let LH = 27; // right, left, above, below, right above, left above, right below, left below; height of a name
  // in the full view every name has its usual side, and one or two others if that one is taken
  const USUAL = { [HEAD]: [6, 0, 4], Mumbai: [1, 7], Bangalore: [1, 7], Chennai: [0, 6, 3, 2], Hyderabad: [0, 2, 3], Ahmedabad: [0, 5], Jaipur: [7, 1, 6], Chandigarh: [1, 5, 2], Jharkhand: [0, 2, 3, 1], Pune: [0, 6], Gandhidham: [2, 5, 1] };
  const wide = (s) => (s.userData.w * LH) / 27, place = (at, w, [a, b]) => { const l = at[0] + (a ? (a > 0 ? GAP : -GAP - w) : -w / 2) * (a && b ? 0.5 : 1) - (a < 0 && b ? w * 0.5 : 0), y = at[1] + (b ? (b > 0 ? GAP + 8 : -GAP - 6 - LH) : -LH / 2); return [l, y, l + w, y + LH]; };
  const hit = (a, b, g = 0) => a[0] < b[2] + g && a[2] > b[0] - g && a[1] < b[3] + g && a[3] > b[1] - g;
  const COAST = line.filter((_, i) => i % 10 === 0).map((p) => [p.x, p.y > 100 ? 17 : 5, -p.y, 5, 5, 5, 5]); // the northern mountains stand higher
  /* the camera place from which all things [x, y, z, and pixels to the left, top, right, bottom] are on the free part */
  function fit(start, things) {
    const v = { ...start }; eye.aspect = room.w / room.h; eye.updateProjectionMatrix();
    for (let turn = 0; turn < 6; turn++) {
      aim(eye, v); const cx = room.w / 2, cy = room.h / 2, P = things.map((a) => { const q = px(eye, a[0], a[1], a[2]); return [q[0] - cx, q[1] - cy, a[3], a[4], a[5], a[6]]; }); let best = null;
      for (let s = Math.min(1.12, v.d / start.d); s > 0.2 && !best; s *= 0.965) {
        let l = 1e9, r = -1e9, u = 1e9, b = -1e9; for (const a of P) { l = Math.min(l, a[0] * s - a[2]); r = Math.max(r, a[0] * s + a[4]); u = Math.min(u, a[1] * s - a[3]); b = Math.max(b, a[1] * s + a[5]); }
        const x0 = room.left - cx - l, x1 = room.right - cx - r, y0 = room.top - cy - u, y1 = room.bottom - cy - b; if (x1 < x0 || y1 < y0) continue;
        for (let i = 0; i <= 12; i++) for (let j = 0; j <= 12; j++) {
          const X = x0 + ((x1 - x0) * i) / 12, Y = y0 + ((y1 - y0) * j) / 12; let clear = Math.min(X - x0, x1 - X, Y - y0, y1 - Y, 90);
          if (room.card) for (const a of P) { const x = a[0] * s + X + cx, y = a[1] * s + Y + cy, g = Math.max(room.card[0] - x - a[4], room.card[1] - y - a[5], x - a[2] - room.card[2], y - a[3] - room.card[3]); if (g < 12) { clear = -1; break; } clear = Math.min(clear, g - 12); }
          if (clear < 0) continue; const score = clear - 0.03 * Math.hypot(X, Y); if (!best || score > best.score) best = { s, X, Y, score };
        }
      }
      if (!best) return v; v.d /= best.s; const one = (2 * v.d * 0.997 * Math.tan(Math.PI / 18)) / room.h; v.x -= best.X * one; v.z -= (best.Y * one) / 0.863;
      if (Math.abs(best.s - 1) < 0.02 && Math.hypot(best.X, best.Y) < 3) break;
    }
    return v;
  }
  /* names: the first free side of the pin; in the full view a name without a free side is left out */
  function names(v) {
    aim(eye, v); const u = v.d / 985, taken = [], pin = (s) => px(eye, s.userData.x, TOP + s.userData.up * u, s.userData.z), dots = PINS.map((o) => px(eye, o.x, TOP + 4 * u, o.z)).map((q) => [q[0] - 5, q[1] - 6, q[0] + 5, q[1] + 8]); const q0 = px(eye, HQ[0], TOP, HQ[1]); dots.push([q0[0] - 11, q0[1] - 16, q0[0] + 11, q0[1] + 8]);
    if (sel) for (let i = 1; i <= 24; i++) { const p = curve.getPoint(i / 24), q = px(eye, p.x, TOP, p.z), g = i > 21 ? 11 : 7; dots.push([q[0] - g, q[1] - g, q[0] + g, q[1] + g]); }
    const free = (b) => b[0] >= room.left - 4 && b[2] <= room.right && b[1] >= room.top - 6 && b[3] <= room.bottom && !(room.card && hit(b, room.card, 6)) && !taken.some((a) => hit(a, b, 4));
    for (const n of [HEAD, ...(sel ? [sel.name] : MAIN)]) { const s = tags[n], at = pin(s), all = SIDES.map((d) => place(at, wide(s), d)), over = (b) => dots.filter((a) => hit(a, b)).length, may = (sel ? [0, 1, 2, 3, 4, 5, 6, 7] : USUAL[n]).filter((i) => free(all[i])); if (sel) may.sort((a, b) => over(all[a]) - over(all[b]) || a - b);
      s.userData.off = !may.length && !sel && n !== HEAD; s.userData.side = may.length ? may[0] : 0; if (!s.userData.off) taken.push(all[s.userData.side]); }
  }
  const settle = () => { if (!room) return; LH = room.bottom - room.top < 620 ? 24 : 27; const head = [HQ[0], TOP + 5, HQ[1], 14, 18, 14 + wide(tags[HEAD]), 16];
    if (sel) { const o = sel, d = clamp(Math.hypot(o.x - HQ[0], o.z - HQ[1]) * 4.6, 105, 760), w = wide(tags[o.name]); Object.assign(to, fit({ x: (HQ[0] + o.x) / 2, z: (HQ[1] + o.z) / 2, d }, [head, [o.x, TOP + 3, o.z, 14, 40, 14, 14], [o.x, TOP + 3, o.z, w / 2, 44, w / 2, 10], ...[0.25, 0.5, 0.75].map((k) => { const p = curve.getPoint(k); return [p.x, TOP, p.z, 14, 14, 14, 14]; })])); }
    else Object.assign(to, fit({ ...all, d: 700 }, [...COAST, ...PINS.map((o) => { const s = tags[o.name], w = s ? wide(s) + GAP + 3 : 8; return [o.x, TOP + 4, o.z, ["Mumbai", "Bangalore"].includes(o.name) ? w : 8, 14, ["Chennai", "Hyderabad", "Jharkhand"].includes(o.name) ? w : 8, 14]; }), head]));
    names(to); };
  return {
    scene, sun, tags,
    /** the free part of the map, whenever the window or the card has changed; now: without moving there */
    frame(r, now) { room = r; settle(); if (now) Object.assign(view, to), Object.assign(from, to); },
    /** what is where, in pixels: for checks */
    report: () => ({ room, sel: sel?.name, resting: t > 1.25, pins: Object.fromEntries([...PINS, { name: "hq", x: HQ[0], z: HQ[1] }].map((o) => [o.name, px(cam0, o.x, TOP + 3, o.z)])), names: Object.fromEntries(Object.entries(tags).filter(([, s]) => s.visible).map(([n, s]) => [n, place(px(cam0, s.position.x, s.position.y, s.position.z), wide(s), SIDES[s.userData.side])])) }),
    spots: (at) => Object.fromEntries([["hq", at(...HQ)], ...PINS.map((o) => [o.name, [...at(o.x, o.z), ...at(...bend(o))]])]),
    /** name of a branch, or null for the whole country */
    pick(name) {
      const o = pins.find((x) => x.name === name) || null; if (o === sel && !first) return; sel = o; Object.assign(from, view); t = 0; curve = null; road.visible = dash.visible = truck.visible = big.visible = false;
      if (!o) return void Object.assign(to, all);
      const span = Math.hypot(o.x - HQ[0], o.z - HQ[1]), d = clamp(span * 4.6, 105, 760), u = d / 985, b = bend(o); Object.assign(to, { x: (HQ[0] + o.x) / 2, z: (HQ[1] + o.z) / 2, d });
      curve = new THREE.QuadraticBezierCurve3(V3(HQ[0], HQ[1]), V3(b[0], b[1]), V3(o.x, o.z)); strip(road, curve, 2.3 * u, TOP + 0.12, 90); strip(dash, curve, 0.26 * u, TOP + 0.16, 2 * Math.round(span / (5.5 * u)) + 1, true); road.visible = dash.visible = truck.visible = big.visible = true; big.position.set(o.x, TOP, o.z); tag(o.name, o.x, o.z);
    },
    point(name) { if (over === name) return false; over = name; const o = pins.find((x) => x.name === name); if (o && !tags[o.name]) tag(o.name, o.x, o.z); return true; },
    /** the branch under the pointer, if any */
    near(x, y, w, h) { let best = null, m = 24; for (const o of [...pins].map((p) => ({ name: p.name, v: F.set(p.x, TOP + 4 * p.g.scale.y, p.z).clone() })).concat({ name: "hq", v: V3(HQ[0], HQ[1], TOP + 4) })) { const v = o.v.project(cam0), d = Math.hypot(((v.x + 1) / 2) * w - x, ((1 - v.y) / 2) * h - y); if (d < m) { m = d; best = o.name; } } return best; },
    update(p, cam, asp, dt) {
      first = false; cam0 = cam; if (cam.view?.enabled) H0 = cam.view.fullHeight; t += dt; const k = ease(part(t, 0, 1.25)), back = room ? 1 : Math.max(1, 0.98 / asp);
      view.x = from.x + (to.x - from.x) * k; view.z = from.z + (to.z - from.z) * k; view.d = Math.exp(Math.log(from.d) + (Math.log(to.d) - Math.log(from.d)) * k);
      const d = view.d * back, u = view.d / 985; if (room) { cam.near = d * 0.3; cam.far = d * 3; cam.updateProjectionMatrix(); } aim(cam, { x: view.x, z: view.z, d });
      for (const o of pins) o.g.scale.setScalar((o === sel ? 0.01 : 1) * u), (o.g.visible = o !== sel);
      hq.scale.setScalar(u * 1.05 + 0.02);
      if (curve) {
        const g = ease(part(t, 0.15, RUN)), e = part(t, RUN - 0.25, RUN + 0.35); road.geometry.setDrawRange(0, Math.ceil((road.userData.n / 6) * Math.min(1, g * 1.05 + 0.04)) * 6); dash.geometry.setDrawRange(0, Math.ceil((dash.userData.n / 6) * g) * 6);
        const at = 0.06 + 0.86 * g; curve.getPointAt(at, F); curve.getTangentAt(at, D); truck.position.set(F.x, TOP + 0.2, F.z); truck.rotation.y = Math.atan2(-D.z, D.x); truck.scale.setScalar(u * 1.42); (truck.userData.wheels || []).forEach((w) => (w.rotation.z = -t * 9 * (g < 1 ? 1 : 0)));
        big.scale.setScalar(u * (0.72 + 0.4 * ease(e) + 0.25 * Math.sin(Math.PI * e)));
      }
      for (const [name, s] of Object.entries(tags)) { const m = s.userData, on = name === HEAD || name === sel?.name || name === over || (!sel && MAIN.includes(name) && !m.off); s.visible = on; if (!on) continue; const one = (2 * d * 0.995 * Math.tan(Math.PI / 18)) / H0, W = wide(s), b = place([0, 0], W, SIDES[m.side]); s.scale.set(W * one, LH * one, 1); s.center.set(-b[0] / W, b[3] / LH); s.position.set(m.x, TOP + m.up * u, m.z); }
      return t < Math.max(1.3, curve ? RUN + 0.4 : 0);
    },
  };
}
