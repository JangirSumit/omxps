import * as THREE from "three";
import { Kit, C, plate, contact, rng } from "./kit.js";
import * as V from "./vehicles.js";

/* Closing scene: the fleet lined up outside the warehouse; the lead truck arrives and stops in front. */
export function* closingParts(oz, twin) {
  for (const n of ["lcv", "tarp", "box", "cont", "tractor", "low", "blue", "drums"]) { twin(n); yield; }
  const g = new THREE.Group(); g.position.z = oz;
  const base = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), new THREE.MeshLambertMaterial({ color: 0xdfdacd })); base.rotation.x = -Math.PI / 2; base.receiveShadow = true; g.add(base);
  const k = new Kit(), Z = -27, W = 0xf1ece0;
  k.rbox(150, 0.2, 66, 0, -0.05, -8, 0xd6d0c3, 0.08).box(900, 0.1, 13, 0, 0.02, 33, C.asphalt); for (let x = -300; x < 300; x += 9) k.box(3.6, 0.03, 0.16, x, 0.12, 33, 0xf5f3ee);
  for (const z of [26.9, 39.1]) k.box(900, 0.03, 0.16, 0, 0.12, z, 0xf5f3ee);
  yield;
  // warehouse front
  k.rbox(96, 11, 26, 0, 0, Z - 13, W, 0.15).box(96.3, 0.7, 26.3, 0, 8.7, Z - 13, C.red).rbox(97, 0.5, 27, 0, 11, Z - 13, 0xd9d3c5, 0.1);
  for (let x = -47.4; x < 47.6; x += 1.15) k.box(0.14, 8.6, 0.12, x, 0.1, Z + 0.04, 0xdcd4c3);
  for (let i = 0; i < 9; i++) { const x = -40 + i * 10; k.rbox(5, 5.4, 0.3, x, 0.1, Z + 0.1, C.dark, 0.08); for (let j = 0; j < 14; j++) k.box(4.4, 0.32, 0.16, x, 0.2 + j * 0.36, Z + 0.24, C.steel); k.rbox(5.6, 0.25, 2.2, x, 5.9, Z + 1, C.rust, 0.06); }
  for (let i = 0; i < 6; i++) k.rbox(9, 0.5, 10, -38 + i * 15.2, 11.5, Z - 13, 0x3d5673, 0.05);
  k.box(17, 7.6, 0.5, 0, 11.4, Z + 0.1, C.white);
  for (let x = -36; x <= 42; x += 6.5) k.box(0.18, 0.02, 15, x, 0.16, -10, 0xf8f6f0);
  yield;
  const people = [[-31, 3], [-29.6, 3.6], [-10, 3.2], [18.6, 4], [20, 3.4], [21.4, 4.2], [33, 3]]; people.forEach((p, i) => V.worker(k, p[0], 0.15, p[1], [C.blue, undefined, undefined, C.white, C.blue, undefined, C.blue][i]));
  yield; g.add(yield* k.pieces()); yield;
  const t = new Kit(), q = rng(12), tree = (x, z, s) => { t.cyl(0.14, 0.2, 2.4 * s, x, 1.2 * s, z, 0x9a7a5c, "y", 6); const a = new THREE.SphereGeometry(1.75 * s, 12, 8), b = new THREE.SphereGeometry(1.15 * s, 10, 7); t.add(a, 0x93a575, x, 3.4 * s, z).add(b, 0x82976a, x + 0.9 * s, 4.4 * s, z + 0.4 * s); };
  for (let i = 0; i < 46; i++) { const l = i % 2 ? 1 : -1; tree(l * (62 + q() * 80), -70 + q() * 84, 1.2 + q() * 0.9); if (i % 6 === 5) yield; } yield; for (let i = 0; i < 26; i++) tree(-70 + q() * 140, -66 - q() * 50, 1.6 + q() * 0.8);
  yield; g.add(yield* t.pieces()); yield; g.add(plate(15.6, 0, 15.2, Z + 0.42));
  const sh = contact(110, 40, 0.45); sh.position.set(0, 0.16, Z - 10); g.add(sh);
  for (const [i, [n, z]] of [["lcv", -5], ["tarp", -8], ["box", -9], ["cont", -12], ["tractor", -8.6], ["low", -15], ["blue", -12], ["drums", -8], ["lcv", -5]].entries()) { const v = twin(n); v.position.set(-32.8 + i * 8.2, 0.15, z + 4); v.rotation.y = -Math.PI / 2; g.add(v); yield; }
  const lead = twin("box"); g.add(lead);
  return { group: g, update(c) {
    const t = Math.min(1, Math.max(0, (c - 0.12) / 0.6)), x = -118 + 122 * (1 - Math.pow(1 - t, 2.4)); lead.position.set(x, 0.15, 17.5);
    lead.userData.wheels.forEach((w) => (w.rotation.z = -x / lead.userData.r));
  } };
}

/** The same scene on its own, for the inner pages. Light and camera match the end of the home page (world.js, p above 1). */
export function* closingScene(twin) {
  const scene = new THREE.Scene(), PAPER = 0xf3f1ec, v = (x, y, z) => new THREE.Vector3(x, y, z), rad = THREE.MathUtils.degToRad;
  scene.background = new THREE.Color(PAPER); scene.fog = new THREE.Fog(PAPER, 200, 500);
  const sun = new THREE.DirectionalLight(0xffe2b8, 2.1), box = sun.shadow.camera; sun.castShadow = true; sun.shadow.mapSize.set(innerWidth < 800 ? 1024 : 1536, innerWidth < 800 ? 1024 : 1536); sun.shadow.radius = 2.2; sun.shadow.normalBias = 0.05; sun.shadow.bias = -0.0003; sun.shadow.intensity = 0.82;
  scene.add(new THREE.HemisphereLight(0xe9f0fa, 0xd6cdbd, 2.15), sun, sun.target);
  const show = yield* closingParts(0, twin); scene.add(show.group);
  const dir = v(-0.62, 0.74, 0.5).normalize(), right = v(0, 1, 0).cross(dir).normalize(), up = dir.clone().cross(right), tgt = v(), d = v();
  return { scene, sun, update(c, camera, aspect) {
    show.update(c);
    const e = 1 - (1 - c) * (1 - c), dist = (240 - 106 * e) * (aspect < 0.9 ? 1.3 : aspect < 1.4 ? 1.15 : 1), pi = rad(25 - 10 * e), ya = rad(40 - 18 * e); tgt.set(2, 5, 2 * e);
    camera.position.copy(tgt).addScaledVector(d.set(Math.sin(ya) * Math.cos(pi), Math.sin(pi), Math.cos(ya) * Math.cos(pi)), dist); camera.lookAt(tgt);
    camera.near = dist * 0.12; camera.far = dist * 3 + 700; camera.updateProjectionMatrix(); scene.fog.near = dist * 1.12; scene.fog.far = dist * 1.87 + 95;
    const ext = Math.min(190, dist * 0.42 + 14); if (Math.abs(box.right - ext) > ext * 0.04) { box.left = box.bottom = -ext; box.right = box.top = ext; box.near = 10; box.far = 620; box.updateProjectionMatrix(); }
    const tx = (2 * box.right) / sun.shadow.mapSize.x, snap = (a) => Math.round(tgt.dot(a) / tx) * tx;
    sun.target.position.set(0, 0, 0).addScaledVector(right, snap(right)).addScaledVector(up, snap(up)).addScaledVector(dir, tgt.dot(dir)); sun.position.copy(sun.target.position).addScaledVector(dir, 300);
  } };
}
