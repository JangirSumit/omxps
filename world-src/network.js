import * as THREE from "three";
import { Kit, C, contact } from "./kit.js";
import { OFFICES, OUTLINE } from "virtual:site";

/* India as a relief model. Outline and branch positions are read from the website at build time. */
const HI = document.documentElement.lang === "hi" ? { Mumbai: "मुंबई", Gandhidham: "गांधीधाम", Ahmedabad: "अहमदाबाद", Jaipur: "जयपुर", Chandigarh: "चंडीगढ़", Pune: "पुणे", Bangalore: "बैंगलोर", Chennai: "चेन्नई", Hyderabad: "हैदराबाद", Jharkhand: "झारखंड", Vapi: "वापी", "Delhi head office": "दिल्ली प्रधान कार्यालय" } : {};
const S = 10.4, LAT = 22.6, LON = 82.2;
const pj = (lon, lat) => [(lon - LON) * S, -(lat - LAT) * S * 1.05];
export function createNetwork(oz) {
  const g = new THREE.Group(); g.position.z = oz;
  const curve = new THREE.CatmullRomCurve3(OUTLINE.map((p) => { const q = pj(p[0], p[1]); return new THREE.Vector3(q[0], q[1], 0); }), true, "centripetal");
  const pts = curve.getPoints(420).map((p) => new THREE.Vector2(p.x, -p.y));
  const k = new Kit(), land = (grow, d, y, col) => { const e = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map((p) => new THREE.Vector2(p.x * grow, p.y * grow))), { depth: d, bevelEnabled: true, bevelSize: 0.5, bevelThickness: 0.5, bevelSegments: 2 }); e.rotateX(-Math.PI / 2); k.add(e, col, 0, y, 0); };
  land(1, 5, 0.4, 0xdcd7ca);
  // layered hills: Himalaya, Aravalli, Western and Eastern Ghats, central highlands
  const inside = (x, z) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], b = pts[j]; if (a.y > -z !== b.y > -z && x < ((b.x - a.x) * (-z - a.y)) / (b.y - a.y) + a.x) c = !c; } return c; };
  const ridge = (list, r, n, h) => list.forEach(([lon, lat], i) => { const [x, z] = pj(lon, lat);
    for (let j = 0; j < n; j++) { const R = r * (1 - j / (n + 0.6)), p = []; let ok = true;
      for (let a = 0; a < 40; a++) { const t = (a / 40) * Math.PI * 2, w = R * (1 + 0.12 * Math.sin(2 * t + i) + 0.08 * Math.sin(3 * t + i * 2)), X = x + Math.cos(t) * w, Z = z + Math.sin(t) * w * 0.8; if (!inside(X * 1.02, Z * 1.02)) ok = false; p.push(new THREE.Vector2(X, -Z)); }
      if (!ok) continue;
      const e = new THREE.ExtrudeGeometry(new THREE.Shape(p.reverse()), { depth: h, bevelEnabled: false }); e.rotateX(-Math.PI / 2);
      k.add(e, new THREE.Color(0xbcc6a0).lerp(new THREE.Color(0xf4f0e4), j / n).getHex(), 0, 5.8 + j * h, 0); } });
  ridge([[75.6, 34.6], [76.9, 33.4], [78, 32.2], [79.4, 30.7]], 15, 6, 1.7);
  ridge([[73.4, 25.2], [74.4, 26.2], [78.6, 22.4], [80.8, 22.6], [83.6, 20.6], [85.2, 23.3], [94, 27.4]], 10, 3, 1.1);
  ridge([[74.2, 16.4], [75.2, 14], [76.6, 11.2], [77.2, 9.8], [79, 15.4]], 7, 3, 1.1);
  g.add(k.build());
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(3600, 3600), new THREE.MeshLambertMaterial({ color: 0xc9dbdd })); sea.rotation.x = -Math.PI / 2; sea.receiveShadow = true; g.add(sea);

  const TOP = 5.95, hq = pj(OFFICES[0].lon, OFFICES[0].lat), pins = OFFICES.slice(1).map((o) => ({ ...o, p: pj(o.lon, o.lat) }));
  const p = new Kit(), lanes = [];
  for (const o of pins) {
    const [x, z] = o.p, far = Math.hypot(x - hq[0], z - hq[1]) > 9;
    p.cyl(1.5, 1.5, 0.5, x, TOP + 0.3, z, C.white, "y", 24).cyl(0.34, 0.34, 5.4, x, TOP + 3, z, C.dark, "y", 10).add(new THREE.SphereGeometry(1.35, 20, 14), C.red, x, TOP + 6.4, z);
    if (!far) continue;
    const mx = (hq[0] + x) / 2, mz = (hq[1] + z) / 2, dx = x - hq[0], dz = z - hq[1];
    const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(hq[0], 0, hq[1]), new THREE.Vector3(mx - dz * 0.14, 0, mz + dx * 0.14), new THREE.Vector3(x, 0, z)), n = Math.ceil(c.getLength() / 2.2), pos = [];
    for (let i = 0; i < n; i++) { const a = c.getPoint(i / n), b = c.getPoint((i + 1) / n), ta = c.getTangent(i / n), tb = c.getTangent((i + 1) / n), w = 0.95;
      const A = [a.x + ta.z * w, a.z - ta.x * w], B = [a.x - ta.z * w, a.z + ta.x * w], D = [b.x + tb.z * w, b.z - tb.x * w], E = [b.x - tb.z * w, b.z + tb.x * w]; for (const q of [A, B, D, B, E, D]) pos.push(q[0], 0, q[1]); }
    const e = new THREE.BufferGeometry(); e.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); e.computeVertexNormals(); p.add(e, 0x77787c, 0, 9.0 + lanes.length * 0.012, 0); lanes.push({ c, len: c.getLength() });
  }
  // head office
  p.rbox(10, 0.7, 9, hq[0], TOP, hq[1], C.white, 0.2).rbox(6.4, 5, 5, hq[0], TOP + 0.7, hq[1], C.white, 0.2).box(6.6, 0.7, 5.2, hq[0], TOP + 5.6, hq[1], C.red).cyl(0.2, 0.2, 7, hq[0], TOP + 9, hq[1], C.dark); for (const y of [1.8, 3.8]) p.pane(5.2, 1.0, 5.1, hq[0], TOP + y, hq[1]).pane(6.5, 1.0, 4, hq[0], TOP + y, hq[1]);
  p.box(4, 2.4, 0.2, hq[0] + 2, TOP + 10.2, hq[1], C.red);
  g.add(p.build());

  // light trucks, one shape shared by every lane
  const t = new Kit(); t.rbox(2.1, 2.3, 2.3, 4.4, 0.7, 0, C.white, 0.2).box(2.0, 0.3, 2.35, 4.3, 2.8, 0, C.teal).pane(0.1, 0.9, 2, 5.45, 1.7, 0).corrugated(8, 2.7, 2.5, -0.9, 1.1, 0, C.rust, C.rustD).box(4.6, 1.2, 0.05, -0.9, 1.9, 1.28, C.white).box(4.6, 1.2, 0.05, -0.9, 1.9, -1.28, C.white); for (const x of [4.2, -2.6, -3.8]) t.cyl(0.6, 0.6, 2.5, x, 0.6, 0, C.tyre, "z", 14);
  const proto = t.build(), trucks = []; lanes.forEach((l, i) => { for (let j = 0; j < (l.len > 90 ? 2 : 1); j++) { const m = proto.clone(); m.scale.setScalar(1.15); g.add(m); trucks.push({ m, l, o: (i * 0.37 + j * 0.5) % 1 }); } });

  // names
  const show = { Mumbai: [-1, 0], Gandhidham: [-1, 0], Ahmedabad: [1, -0.2], Jaipur: [-1, 0], Chandigarh: [-1, 0], Pune: [1, 0.5], Bangalore: [-1, 0.3], Chennai: [1, 0], Hyderabad: [1, 0], Jharkhand: [1, 0], Vapi: [-1, 0] };
  const label = (name, x, z, dir, big) => {
    const txt = HI[name] || name;
    const c = document.createElement("canvas"), q = c.getContext("2d"), f = `600 44px Inter, "Noto Sans Devanagari", Arial, sans-serif`; q.font = f; const w = Math.ceil(q.measureText(txt).width) + 44; c.width = w; c.height = 70; q.font = f;
    q.fillStyle = big ? "#e10a0a" : "rgba(255,255,255,.94)"; q.beginPath(); q.roundRect(0, 0, w, 70, 35); q.fill(); q.fillStyle = big ? "#fff" : "#111114"; q.textBaseline = "middle"; q.fillText(txt, 22, 38);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, depthTest: false, transparent: true, fog: true })), h = big ? 10 : 8.4; s.scale.set((h * w) / 70, h, 1); s.center.set(dir[0] > 0 ? -0.06 : 1.06, 0.5 - dir[1] * -1); s.position.set(x + dir[0] * 1.6, TOP + (big ? 15 : 6.4), z); s.renderOrder = 5; g.add(s);
  };
  pins.forEach((o) => show[o.name] && label(o.name, o.p[0], o.p[1], show[o.name])); label("Delhi head office", hq[0], hq[1], [1, 0], true);
  const F = new THREE.Vector3(), T = new THREE.Vector3();
  return { group: g, branches: pins.length, update(time) {
    for (const { m, l, o } of trucks) { const u = (time * 9) / l.len / 2 + o, v = u % 1, back = v > 0.5, k = back ? 2 - v * 2 : v * 2; l.c.getPointAt(k, F); l.c.getTangentAt(k, T); if (back) T.negate(); m.position.set(F.x + T.z * 0.9, 9.15, F.z - T.x * 0.9); m.rotation.y = Math.atan2(-T.z, T.x); }
  } };
}
