import * as THREE from "three";
import { Kit, C, plate, contact } from "./kit.js";

/* Vehicles point along +x and stand on y = 0. Colours follow the real fleet photos:
   white flat-front cabs with a yellow line, rust-orange OMKARA bodies. */

const axleCache = {};
function axleGeo(r, twin) {
  const key = r + "-" + twin;
  if (axleCache[key]) return axleCache[key];
  const k = new Kit(), w = 0.3;
  for (const s of [-1, 1]) {
    const zs = twin ? [1.07, 0.72] : [1.05];
    for (const z of zs) k.cyl(r, r, w, 0, 0, s * z, C.tyre, "z", 28);
    const o = s * (zs[0] + w / 2);
    k.cyl(r * 0.58, r * 0.58, 0.03, 0, 0, o, twin ? 0x55575c : 0xc8c9c6, "z", 24);
    k.cyl(r * 0.24, r * 0.24, 0.12, 0, 0, o + s * 0.03, 0x8d9094, "z", 14);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      k.box(0.07, 0.07, 0.05, Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42 - 0.035, o + s * 0.02, 0x3a3b40);
    }
  }
  k.cyl(0.09, 0.09, 1.9, 0, 0, 0, C.dark, "z", 8);
  return (axleCache[key] = k.build());
}
function finish(k, axles, r, len, extra = []) {
  const o = new THREE.Group(), body = k.build();
  o.add(body); o.userData = { wheels: [], r, body };
  for (const a of axles) {
    const w = axleGeo(r, a[1]).clone(); w.position.set(a[0], r, 0); o.add(w); o.userData.wheels.push(w);
  }
  extra.forEach((e) => body.add(e));
  const c = contact(len + 1.4, 3.9, 0.55); c.position.y = 0.03; o.add(c);
  o.userData.front = Math.max(...axles.map((a) => a[0])); o.userData.rear = Math.min(...axles.map((a) => a[0]));
  return o;
}

/** Flat-front Indian cab; back wall at x, about 2.2 long. */
export function cab(k, x, trim = C.teal) {
  const W = 2.42;
  k.profile([[0, 0.92], [2.1, 0.92], [2.2, 1.1], [2.2, 1.88], [2.0, 2.98], [1.9, 3.06], [0, 3.06]], W, x, 0, 0, C.white, 0.07);
  k.pane(0.05, 0.92, 2.1, x + 2.16, 1.96, 0, [0, 0, 0.18]);                      // windscreen
  k.box(0.06, 0.92, 0.05, x + 2.18, 1.96, 0, C.white, [0, 0, 0.18]);
  k.rbox(0.42, 0.3, 2.3, x + 2.03, 2.92, 0, trim, 0.06);                          // painted visor
  for (let i = -3; i <= 3; i++) k.box(0.03, 0.11, 0.16, x + 2.25, 3.01, i * 0.3, i % 2 ? C.yellow : C.red);
  for (const s of [-1, 1]) {
    k.pane(0.82, 0.66, 0.04, x + 1.32, 2.02, s * 1.215);
    k.pane(0.42, 0.5, 0.04, x + 0.42, 2.12, s * 1.215);
    k.box(2.05, 0.09, 0.03, x + 1.06, 1.74, s * 1.215, C.yellow);                 // the yellow line
    k.box(0.02, 1.7, 0.02, x + 0.8, 1.05, s * 1.215, 0xb9b5ab).box(0.02, 1.7, 0.02, x + 1.82, 1.05, s * 1.215, 0xb9b5ab);
    k.box(0.18, 0.05, 0.04, x + 0.98, 1.58, s * 1.23, C.dark);
    k.rbox(0.1, 0.52, 0.24, x + 2.12, 2.05, s * 1.43, C.dark, 0.04).bar([x + 2.0, 2.6, s * 1.2], [x + 2.12, 2.55, s * 1.43], 0.04, C.dark);
    k.cyl(0.15, 0.15, 0.06, x + 2.27, 1.16, s * 0.9, 0xfff3cf, "x", 18).cyl(0.19, 0.19, 0.04, x + 2.255, 1.16, s * 0.9, 0x8a8c90, "x", 18);
    k.box(0.05, 0.12, 0.2, x + 2.25, 1.42, s * 1.02, 0xf08a24);
    k.box(0.5, 0.06, 0.2, x + 1.35, 0.62, s * 1.12, C.dark);
  }
  for (let i = 0; i < 4; i++) k.box(0.05, 0.06, 1.35, x + 2.25, 1.12 + i * 0.13, 0, C.dark);
  k.box(0.04, 0.12, 0.44, x + 2.27, 1.68, 0, C.red);
  k.rbox(0.34, 0.36, 2.5, x + 2.28, 0.52, 0, C.dark, 0.06);
  k.box(0.03, 0.16, 0.56, x + 2.46, 0.62, 0, C.yellow);
  k.box(2, 0.3, 1.1, x + 1.0, 0.68, 0, C.dark);
}
function chassis(k, x0, x1, y = 0.82) {
  for (const s of [-1, 1]) k.box(x1 - x0, 0.22, 0.12, (x0 + x1) / 2, y, s * 0.45, C.dark);
  k.rbox(1.1, 0.5, 0.45, x1 - 3.4, 0.5, 0.92, 0x85888c, 0.1).box(0.8, 0.45, 0.4, x1 - 3.4, 0.5, -0.92, C.dark);
  k.box(0.1, 0.12, 2.3, x0 + 0.1, 0.62, 0, C.white).box(0.04, 0.12, 0.3, x0, 0.9, 0.95, C.red).box(0.04, 0.12, 0.3, x0, 0.9, -0.95, C.red);
}

/** The lead truck: white cab and the rust-orange OMKARA body from the yard photo. */
export function boxTruck(color = C.rust, trim) {
  const k = new Kit(), L = 8.6, x0 = -5.6;
  chassis(k, x0, 3.2);
  k.corrugated(L, 2.72, 2.5, x0 + L / 2, 1.34, 0, color, color === C.rust ? C.rustD : undefined);
  k.box(L, 0.26, 2.54, x0 + L / 2, 1.1, 0, C.white);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 22; i++) k.box(0.05, 0.2, 0.03, x0 + 0.25 + i * 0.385, 1.13, s * 1.275, 0xd6d0c2);
    k.box(3.1, 0.05, 0.05, -2.0, 0.62, s * 1.18, C.dark).box(0.05, 0.5, 0.05, -3.4, 0.62, s * 1.18, C.dark).box(0.05, 0.5, 0.05, -0.6, 0.62, s * 1.18, C.dark);
  }
  cab(k, 3.25, trim);
  return finish(k, [[4.55, false], [-2.9, true], [-4.05, true]], 0.52, 11.4, [
    plate(4.4, x0 + L / 2, 2.75, 1.27), plate(4.4, x0 + L / 2, 2.75, -1.27, Math.PI),
  ]);
}
/** Tractor with a 40-foot box on a container trailer. */
export function containerTruck(color = C.green) {
  const k = new Kit();
  chassis(k, -8.2, 5.4); k.box(12.3, 0.2, 2.3, -1.9, 1.04, 0, C.dark);
  if (color) k.corrugated(12.2, 2.6, 2.44, -1.9, 1.24, 0, color);
  cab(k, 5.35, C.red);
  const t = color === C.rust ? [plate(4.4, -1.9, 2.6, 1.24), plate(4.4, -1.9, 2.6, -1.24, Math.PI)] : [];
  return finish(k, [[6.7, false], [3.1, true], [-4.2, true], [-5.4, true], [-6.6, true]], 0.52, 16, t);
}
/** Open-body truck with an orange plank body; load: "tarp", "drums" or null. */
export function openTruck(load = "tarp", trim = C.blue) {
  const k = new Kit(), L = 7.6, x0 = -4.9, cx = x0 + L / 2;
  chassis(k, x0, 2.8);
  k.box(L, 0.14, 2.5, cx, 1.06, 0, C.woodD);
  const H = load ? 1.0 : 0.62;
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) k.box(L, H / 3 - 0.04, 0.07, cx, 1.2 + (i * H) / 3, s * 1.23, [0xd9622b, 0xe07b35, 0xd9622b][i]);
    for (let i = 0; i <= 6; i++) k.box(0.09, H + 0.08, 0.06, x0 + 0.05 + (i * (L - 0.1)) / 6, 1.18, s * 1.285, C.yellow);
    k.box(0.07, H, 2.5, cx + s * (L / 2), 1.2, 0, 0xd9622b);
  }
  if (load === "tarp") {
    k.rbox(L - 0.2, 1.5, 2.35, cx, 1.7, 0, C.tarp, 0.42);
    for (let i = 0; i < 5; i++) k.box(0.05, 1.42, 2.42, x0 + 0.9 + i * 1.45, 1.78, 0, 0xd8cda8);
  } else if (load === "drums") {
    for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) k.cyl(0.34, 0.34, 1.0, x0 + 0.6 + i * 0.79, 1.7, -0.76 + j * 0.76, C.blue, "y", 14);
  }
  cab(k, 2.85, trim);
  return finish(k, [[4.15, false], [-2.3, true], [-3.45, true]], 0.52, 10.4);
}
/** Finned process vessel (heat exchanger) as in the ODC photos. */
export function vessel(k, x, y, z, L, r) {
  k.cyl(r, r, L, x, y, z, C.vessel, "x", 36);
  for (const s of [-1, 1]) {
    k.cyl(r * 1.2, r * 1.2, 0.16, x + s * L * 0.36, y, z, C.vessel, "x", 36).cyl(r * 1.2, r * 1.2, 0.16, x + s * (L * 0.36 + 0.2), y, z, 0x6b8b98, "x", 36);
    k.cyl(r * 0.72, r * 1.0, 0.45, x + s * (L / 2 + 0.2), y, z, C.vessel, "x", 36);
    if (s < 0) k.cyl(r * 1.0, r * 0.72, 0.45, x + s * (L / 2 + 0.2), y, z, C.vessel, "x", 36);
    k.cyl(r * 0.28, r * 0.28, 0.7, x + s * L * 0.2, y + r + 0.2, z, 0x6b8b98).cyl(r * 0.42, r * 0.42, 0.1, x + s * L * 0.2, y + r + 0.55, z, C.vessel);
    k.box(0.5, r * 1.1, r * 1.7, x + s * L * 0.24, y - r * 1.25, z, C.woodD);
    k.add(new THREE.TorusGeometry(r + 0.03, 0.045, 6, 36), C.red, x + s * L * 0.1, y, z, [0, Math.PI / 2, 0]);
  }
}
/** Low-bed trailer carrying an over-dimension vessel. */
export function lowbed(loaded = true) {
  const k = new Kit();
  chassis(k, 4.4, 10.6);
  k.box(3.6, 0.35, 2.3, 5.6, 1.25, 0, C.yellow);                                   // gooseneck
  k.profile([[0, 0], [1.3, 0.85], [1.3, 1.2], [0, 0.36]], 2.3, 2.75, 0.42, 0, C.yellow, 0.03);
  k.box(10.6, 0.34, 3.0, -2.4, 0.44, 0, C.yellow).box(10.6, 0.05, 2.8, -2.4, 0.78, 0, C.woodD);
  k.box(4.9, 0.3, 3.0, -9.0, 0.98, 0, C.yellow);
  k.profile([[0, 0], [0.9, 0.52], [0.9, 0.84], [0, 0.34]].map((p) => [-p[0], p[1]]).reverse(), 3.0, -6.0, 0.44, 0, C.yellow, 0.02);
  for (const s of [-1, 1]) for (let i = 0; i < 16; i++) k.box(0.34, 0.16, 0.03, -7.3 + i * 0.68, 0.53, s * 1.515, i % 2 ? C.dark : C.white);
  for (let i = 0; i < 6; i++) k.box(0.04, 0.26, 0.5, -11.47, 1.0, -1.25 + i * 0.5, i % 2 ? C.red : C.white);
  if (loaded) vessel(k, -2.3, 2.62, 0, 8.6, 1.36);
  if (loaded) for (const s of [-1, 1]) k.bar([-11.2, 1.28, s * 1.4], [-11.2, 2.5, s * 1.4], 0.05, C.dark).box(0.5, 0.36, 0.04, -11.46, 2.14, s * 1.4, C.red);
  cab(k, 8.6, C.red);
  return finish(k, [[9.95, false], [6.6, true], [5.4, true], [-7.4, true], [-8.55, true], [-9.7, true], [-10.85, true]], 0.5, 23);
}
export function lcv() {
  const k = new Kit();
  k.profile([[0, 0.55], [1.55, 0.55], [1.72, 0.75], [1.7, 1.25], [1.3, 2.1], [0, 2.14]], 1.8, 0.95, 0, 0, C.white, 0.06);
  k.pane(0.05, 0.78, 1.5, 2.545, 1.27, 0, [0, 0, 0.44]);
  for (const s of [-1, 1]) k.pane(0.72, 0.5, 0.04, 1.62, 1.42, s * 0.905).cyl(0.11, 0.11, 0.05, 2.68, 0.92, s * 0.62, 0xfff3cf, "x", 14).box(1.5, 0.07, 0.03, 1.7, 1.18, s * 0.905, C.yellow);
  k.rbox(0.16, 0.22, 1.8, 2.68, 0.42, 0, C.dark, 0.05).box(4.4, 0.16, 0.9, 0.1, 0.5, 0, C.dark);
  k.corrugated(3.3, 1.7, 1.85, -0.85, 0.78, 0, C.rust, C.rustD);
  return finish(k, [[1.9, false], [-1.6, false]], 0.36, 5, [plate(2.3, -0.85, 1.65, 0.94), plate(2.3, -0.85, 1.65, -0.94, Math.PI)]);
}
export function car(color = 0xdadfe2) {
  const k = new Kit();
  k.rbox(3.9, 0.62, 1.66, 0, 0.32, 0, color, 0.2);
  k.profile([[-1.5, 0], [1.05, 0], [0.45, 0.58], [-1.15, 0.6]], 1.46, 0, 0.9, 0, color, 0.05);
  k.pane(1.75, 0.38, 1.5, -0.3, 0.98, 0).pane(0.05, 0.62, 1.3, 0.8, 0.9, 0, [0, 0, 0.8]);
  return finish(k, [[1.22, false], [-1.22, false]], 0.32, 3.8).rotateY(0);
}
export function forklift() {
  const k = new Kit();
  k.rbox(1.5, 0.7, 1.1, -0.2, 0.3, 0, C.yellow, 0.12).rbox(0.5, 0.75, 1.05, -0.85, 0.35, 0, C.dark, 0.12);
  for (const s of [-1, 1]) {
    k.bar([0.45, 0.95, s * 0.48], [0.2, 2.1, s * 0.48], 0.07, C.dark).bar([-0.75, 1.05, s * 0.48], [-0.6, 2.1, s * 0.48], 0.07, C.dark);
    k.box(0.1, 2.3, 0.1, 0.72, 0.1, s * 0.34, C.dark);
    k.cyl(0.3, 0.3, 0.24, 0.35, 0.3, s * 0.5, C.tyre, "z", 18).cyl(0.24, 0.24, 0.22, -0.75, 0.24, s * 0.48, C.tyre, "z", 18);
  }
  k.box(1.0, 0.06, 1.1, -0.2, 2.1, 0, C.dark).rbox(0.45, 0.5, 0.5, -0.35, 0.98, 0, C.dark, 0.1);
  worker(k, -0.3, 0.75, 0, 0x2f62ae, 0.8);
  const o = k.build(), f = new Kit();
  for (const s of [-1, 1]) f.box(1.1, 0.05, 0.12, 1.32, 0, s * 0.3, C.steelD);
  f.box(0.06, 0.5, 0.9, 0.8, 0, 0, C.steelD);
  pallet(f, 1.45, 0.05, 0, 0);
  const lift = f.build(); lift.position.y = 0.3; o.add(lift); o.userData.lift = lift;
  const c = contact(3, 1.9, 0.45); c.position.y = 0.03; o.add(c);
  return o;
}
export function pallet(k, x, y, z, kind) {
  k.box(1.15, 0.05, 1.1, x, y + 0.1, z, C.wood);
  for (const s of [-1, 0, 1]) k.box(1.1, 0.1, 0.1, x, y, z + s * 0.45, C.woodD);
  if (kind === 0) for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let h = 0; h < 2; h++) k.rbox(0.52, 0.42, 0.5, x - 0.27 + i * 0.54, y + 0.15 + h * 0.43, z - 0.26 + j * 0.52, (i + j + h) % 2 ? 0xcfa36c : 0xc4955c, 0.03);
  if (kind === 1) for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) k.cyl(0.26, 0.26, 0.85, x - 0.27 + i * 0.54, y + 0.58, z - 0.27 + j * 0.54, C.blue, "y", 12);
  if (kind === 2) for (let h = 0; h < 4; h++) k.rbox(1.08, 0.24, 1.0, x, y + 0.15 + h * 0.23, z, h % 2 ? 0xe4d8c0 : 0xd8c9ab, 0.11);
}
/** Simple faceless model figure, as on an architect's model. */
export function worker(k, x, y, z, color = 0xf08a24, s = 1) {
  k.cyl(0.13 * s, 0.11 * s, 0.8 * s, x, y + 0.4 * s, z, 0x3b4048, "y", 10);
  k.rbox(0.3 * s, 0.62 * s, 0.42 * s, x, y + 0.76 * s, z, color, 0.12);
  k.add(new THREE.SphereGeometry(0.125 * s, 14, 10), C.skin, x, y + 1.54 * s, z);
  k.add(new THREE.SphereGeometry(0.15 * s, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), C.yellow, x, y + 1.58 * s, z);
}

/** A second copy of a vehicle that shares its shapes. */
export function twin(v) {
  const o = new THREE.Group(), u = v.userData; o.userData = { ...u, wheels: [] };
  for (const c of v.children) { const n = c.clone(); o.add(n); if (c === u.body) o.userData.body = n; if (u.wheels.includes(c)) o.userData.wheels.push(n); }
  return o;
}
/** Heavy tractor that pulls or pushes the machine; ballast box behind the cab. */
export function heavyTractor(trim = C.red) {
  const k = new Kit(); chassis(k, -4.6, 2.2); k.rbox(4.2, 1.5, 2.5, -1.9, 1.25, 0, C.yellow, 0.1).box(4.25, 0.24, 2.55, -1.9, 1.9, 0, C.dark).rbox(0.7, 1.2, 2.2, 1.0, 1.3, 0, C.steelD, 0.1).cyl(0.13, 0.13, 2.6, 1.0, 2.6, 1.05, C.steel);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) k.box(0.35, 0.22, 0.03, -3.6 + i * 0.7, 1.35, s * 1.27, i % 2 ? C.dark : C.white);
  k.box(1.8, 0.3, 0.5, -5.2, 0.8, 0, C.dark).box(0.8, 0.3, 0.5, 5.0, 0.55, 0, C.dark); cab(k, 2.2, trim);
  k.box(0.4, 0.2, 1.6, 3.4, 3.1, 0, 0xff8a1f).box(0.06, 0.34, 2.0, 4.72, 0.95, 0, C.yellow);
  return finish(k, [[3.6, false], [1.7, false], [-2.2, true], [-3.4, true]], 0.54, 9.6);
}
/** Ten-axle modular trailer carrying a large turbine with its blade wheel exposed. */
export function machineTrailer() {
  const k = new Kit(), L = 18.4, W = 4.2, M1 = 0x4f8d86, M2 = 0x3d726d, ST = 0xc3c9cc, y = 4.42, R = 2.55;
  k.rbox(L, 0.5, W, 0, 1.1, 0, C.yellow, 0.06).box(L, 0.08, W - 0.3, 0, 1.6, 0, C.woodD).rbox(1.9, 1.3, 3.2, L / 2 + 1.1, 1.0, 0, C.dark, 0.12).pane(0.05, 0.4, 2, L / 2 + 2.06, 1.6, 0);
  for (const s of [-1, 1]) { for (let i = 0; i < 26; i++) k.box(0.36, 0.26, 0.03, -L / 2 + 0.4 + i * 0.704, 1.22, s * (W / 2 + 0.01), i % 2 ? C.dark : C.white); for (const x of [-1, 1]) k.bar([x * 9, 1.6, s * 2], [x * 9, 3.1, s * 2], 0.06, C.dark).box(0.6, 0.42, 0.04, x * 9 - 0.3, 2.7, s * 2, C.red); }
  for (let i = 0; i < 7; i++) k.box(0.04, 0.4, 0.6, -L / 2 - 0.02, 1.15, -1.8 + i * 0.6, i % 2 ? C.red : C.white);
  // cradle and casing
  k.rbox(13.2, 0.5, 3.7, -0.6, 1.66, 0, C.steelD, 0.05); for (const x of [-5.6, -2.2, 1.2, 4.6]) k.profile([[-1.9, 0], [1.9, 0], [1.9, 1.5], [1.2, 0.55], [-1.2, 0.55], [-1.9, 1.5]], 0.6, x, 2.1, 0, C.steelD, 0.02, [0, Math.PI / 2, 0]);
  k.cyl(R, R, 7.2, -2.3, y, 0, M1, "x", 48).cyl(R * 0.78, R, 1.5, 2.05, y, 0, M1, "x", 48).cyl(R * 0.78, R * 0.78, 1.6, 3.5, y, 0, M2, "x", 48);
  for (const x of [-5.9, -4.4, -2.9, -1.4, 0.1, 1.28]) k.cyl(R + 0.2, R + 0.2, 0.22, x, y, 0, M2, "x", 48);
  for (const x of [-5.9, 1.28]) for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2; k.cyl(0.09, 0.09, 0.42, x, y + Math.cos(a) * (R + 0.08), Math.sin(a) * (R + 0.08), ST, "x", 6); }
  k.cyl(R * 0.7, R * 0.9, 0.7, -6.3, y, 0, M2, "x", 40).cyl(0.5, 0.5, 2, -7, y, 0, ST, "x", 24);
  // blade wheel at the front
  k.cyl(R * 0.97, R * 0.97, 0.2, 4.35, y, 0, M2, "x", 48).cyl(0.95, 0.95, 1.5, 5, y, 0, ST, "x", 32).cyl(0.3, 0.9, 0.7, 6.05, y, 0, ST, "x", 32);
  for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2, g = new THREE.BoxGeometry(0.5, 1.5, 0.07); g.rotateY(0.6); g.translate(0, 1.65, 0); g.rotateX(a); k.add(g, i % 2 ? ST : 0xaab2b7, 4.85, y, 0); }
  k.add(new THREE.TorusGeometry(R * 0.96, 0.1, 10, 56), C.rust, 4.85, y, 0, [0, Math.PI / 2, 0]);
  // pipes, top box, ladder, lashings
  k.cyl(0.42, 0.42, 5, -2.2, y + 1.55, 2.25, C.steel, "x", 20).cyl(0.62, 0.62, 0.16, -4.7, y + 1.55, 2.25, M2, "x", 20).cyl(0.62, 0.62, 0.16, 0.3, y + 1.55, 2.25, M2, "x", 20).rbox(2.6, 0.7, 1.8, -3.4, y + R - 0.1, 0, M2, 0.1).cyl(0.55, 0.55, 0.9, -0.6, y + R + 0.35, 0, M1).cyl(0.75, 0.75, 0.14, -0.6, y + R + 0.8, 0, ST);
  for (const s of [-1, 1]) for (const x of [-5.1, -0.65]) k.bar([x - 1, 1.7, s * 2.02], [x, y + 0.9, s * 2.62], 0.07, C.red).bar([x + 1, 1.7, s * 2.02], [x, y + 0.9, s * 2.62], 0.07, C.red);
  const ax = new Kit(), r = 0.44; for (const z of [-1.75, -1.35, -0.75, 0.75, 1.35, 1.75]) ax.cyl(r, r, 0.3, 0, 0, z, C.tyre, "z", 20); for (const s of [-1, 1]) { ax.cyl(0.25, 0.25, 0.04, 0, 0, s * 1.91, 0xc8c9c6, "z", 16); for (let i = 0; i < 5; i++) ax.box(0.07, 0.07, 0.03, Math.cos(i * 1.257) * 0.17, Math.sin(i * 1.257) * 0.17 - 0.03, s * 1.94, C.dark); }
  const geo = ax.build(), o = new THREE.Group(), body = k.build(); o.add(body); o.userData = { wheels: [], r, body, front: 7.5, rear: -7.5 };
  for (let i = 0; i < 11; i++) { const w = geo.clone(); w.position.set(-8 + i * 1.6, r, 0); o.add(w); o.userData.wheels.push(w); }
  const c = contact(L + 3, 6, 0.6); c.position.y = 0.03; o.add(c); return o;
}
