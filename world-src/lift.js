import * as THREE from "three";
import { Kit, C, contact, rng } from "./kit.js";
import * as V from "./vehicles.js";
import { get, take } from "./fleet.js";
import { ease, part } from "./run.js";

/* ODC Projects: a vessel is lifted, set on the trailer, chained and marked, and driven away.
   Every movement follows the scroll, forwards and backwards. */
const DECK = -2.3, REST = 2.62, R = 1.36, BACK = -10.5;
/* one chain: up from the edge of the deck, over the vessel, down to the other edge */
function chain(x) {
  const k = new Kit(), pts = [[0.83, 1.5]]; for (let i = 0; i <= 10; i++) { const a = 0.42 + (i / 10) * (Math.PI - 0.84); pts.push([REST + Math.sin(a) * (R + 0.07), Math.cos(a) * (R + 0.07)]); } pts.push([0.83, -1.5]);
  for (let i = 1; i < pts.length; i++) k.bar([0, pts[i - 1][0], pts[i - 1][1]], [0, pts[i][0], pts[i][1]], 0.12, i % 2 ? 0x3a3b40 : 0x55575c); for (const s of [-1, 1]) k.box(0.3, 0.26, 0.2, 0, 0.8, s * 1.5, C.red);
  const g = k.build(); g.position.x = x; return g;
}
export function* liftScene() {
  const scene = new THREE.Scene(), PAPER = 0xf3f1ec; scene.background = new THREE.Color(PAPER); scene.fog = new THREE.Fog(PAPER, 150, 330);
  const sun = new THREE.DirectionalLight(0xffeccf, 2.1), E = 34; sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); sun.shadow.radius = 2.4; sun.shadow.normalBias = 0.05; sun.shadow.intensity = 0.82; Object.assign(sun.shadow.camera, { left: -E, right: E, top: E, bottom: -E, near: 1, far: 160 });
  scene.add(new THREE.HemisphereLight(0xe9f0fa, 0xd6cdbd, 2.2), sun, sun.target);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), new THREE.MeshLambertMaterial({ color: 0xe4dfd2 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  for (const n of ["lcv", "box"]) { get(n); yield; }
  // yard, road and the works behind it
  const k = new Kit(); k.rbox(52, 0.12, 34, -4, -0.02, -11, 0xd3ccbe, 0.05).box(560, 0.1, 10, 150, 0.03, 0.4, C.asphalt); for (const z of [-4.2, 5]) k.box(560, 0.02, 0.16, 150, 0.13, z, 0xf5f3ee); for (let x = 20; x < 420; x += 9) k.box(3.4, 0.02, 0.16, x, 0.13, 3.1, 0xf5f3ee);
  yield;
  const W = 0xf1ece0, Z = -23; k.rbox(46, 13, 12, -5, 0, Z - 6, W, 0.15).box(46.2, 0.7, 12.2, -5, 10.4, Z - 6, C.red).rbox(47, 0.4, 13, -5, 13, Z - 6, 0xd9d3c5, 0.1); for (let x = -27; x < 17.4; x += 0.95) k.box(0.12, 10.2, 0.1, x, 0.1, Z + 0.03, 0xdcd4c3); for (const x of [-19, -5, 9]) { k.rbox(9, 8, 0.3, x, 0.1, Z + 0.08, C.dark, 0.08); for (let j = 0; j < 5; j++) k.box(8.4, 0.34, 0.16, x, 6.3 + j * 0.38, Z + 0.24, C.steel); }
  yield;
  // stock waiting beside the works
  for (let i = 0; i < 3; i++) k.cyl(0.8, 0.8, 8, 13, 0.9, -17 + i * 1.7, C.steel, "x", 20); for (let i = 0; i < 2; i++) k.cyl(0.8, 0.8, 8, 13, 2.3, -16.1 + i * 1.7, C.steel, "x", 20); for (const [x, z, h] of [[-22, -12, 2.2], [-19.2, -12.6, 1.7], [-22.4, -9, 1.6]]) k.rbox(2.4, h, 2.2, x, 0.1, z, C.wood, 0.05).box(2.5, 0.12, 2.3, x, 0.1 + h * 0.5, z, C.woodD);
  // wooden blocks the vessel waits on
  for (const x of [DECK - 2.8, DECK + 2.8]) k.box(0.7, 0.72, 2.6, x, 0.1, BACK, C.woodD);
  for (const [x, z, c] of [[-10.5, -6.6], [5.6, -7.4, C.blue], [7.4, 6.6, C.white], [-13.6, 6.3, C.blue]]) V.worker(k, x, 0.1, z, c);
  // gantry crane over the road
  for (const x of [DECK - 9, DECK + 9]) for (const z of [-15, 6.6]) k.box(0.6, 12.4, 0.6, x, 0.1, z, C.yellow).box(1.8, 0.4, 1.2, x, 0.1, z, C.dark);
  for (const z of [-15, 6.6]) k.box(18.8, 0.9, 0.7, DECK, 12.3, z, C.yellow); for (const x of [DECK - 9, DECK + 9]) { k.box(0.8, 1, 22.6, x, 13.1, -4.2, C.yellow); for (const [a, b] of [[-15, -11], [6.6, 2.6]]) k.bar([x, 8.6, a], [x, 12.9, b], 0.26, C.yellow); }
  scene.add(k.build()); yield;
  const q = rng(23), t = new Kit().cyl(0.13, 0.2, 2, 0, 1, 0, 0x9a7a5c, "y", 6).add(new THREE.SphereGeometry(1.35, 12, 8), 0x93a575, 0, 2.7, 0).add(new THREE.SphereGeometry(0.9, 10, 7), 0x82976a, 0.7, 3.5, 0.3), at = [];
  for (let x = 30; x < 400; x += 7 + q() * 9) at.push([x, -9 - q() * 5, 0.9 + q() * 0.7]); for (let x = 30; x < 400; x += 16 + q() * 22) at.push([x, 10 + q() * 6, 0.7 + q() * 0.4]); for (let i = 0; i < 46; i++) at.push([-60 + q() * 460, -34 - q() * 60, 1.1 + q()]); for (const x of [-34, -38, -31]) at.push([x, -14 + q() * 8, 1.2]);
  const wood = new THREE.InstancedMesh(t.build().children[0].geometry, new THREE.MeshLambertMaterial({ vertexColors: true }), at.length), M = new THREE.Matrix4(); at.forEach((a, i) => { M.makeScale(a[2], a[2], a[2]).setPosition(a[0], 0, a[1]); wood.setMatrixAt(i, M); }); wood.castShadow = true; wood.frustumCulled = false; scene.add(wood); yield;
  // the trailer, empty at first
  const rig = V.lowbed(false); scene.add(rig); yield;
  const vk = new Kit(); V.vessel(vk, 0, 0, 0, 8.6, R); const load = vk.build(); scene.add(load); yield;
  const chains = [-5.4, -3.5, -1.1, 0.9].map(chain); chains.forEach((c) => rig.add(c));
  const mk = new Kit(); for (const s of [-1, 1]) mk.bar([-11.2, 1.28, s * 1.4], [-11.2, 3, s * 1.4], 0.06, C.dark).box(0.6, 0.42, 0.05, -11.5, 2.58, s * 1.4, C.red).box(0.05, 0.5, 0.6, -11.52, 1.34, s * 1.06, C.yellow).bar([3.05, 0.9, s * 1.5], [3.05, 2.3, s * 1.5], 0.06, C.dark).box(0.5, 0.36, 0.05, 2.8, 1.94, s * 1.5, C.red);
  mk.box(0.06, 0.34, 2.7, -11.54, 0.72, 0, C.red).cyl(0.16, 0.16, 0.24, 9.6, 3.28, 0.6, 0xffa62b, "y", 12); const marks = mk.build(); rig.add(marks); yield;
  const pilot = take("lcv"); scene.add(pilot);
  const sk = new Kit(); for (const s of [-1, 1]) for (const z of [-0.5, 0.5]) sk.bar([s * 2.5, 0.75, z], [0, 4.1, 0], 0.13, 0xd98b35); sk.rbox(0.6, 0.8, 0.5, 0, 4, 0, C.yellow, 0.1); const sling = sk.build(); scene.add(sling);
  const hook = new Kit().rbox(0.7, 0.9, 0.6, 0, 4, 0, C.yellow, 0.1).cyl(0.16, 0.16, 0.5, 0, 3.8, 0, C.dark, "y", 8).build(); scene.add(hook);
  const wire = new Kit().cyl(0.05, 0.05, 1, -0.16, 0.5, 0, C.dark, "y", 6).cyl(0.05, 0.05, 1, 0.16, 0.5, 0, C.dark, "y", 6).build(); scene.add(wire);
  const trolley = new Kit().box(18.6, 0.7, 1.1, 0, 14, 0, C.yellow).rbox(2.2, 1, 1.8, 0, 14.5, 0, C.red, 0.1).box(1.2, 0.5, 1, 0, 13.6, 0, C.dark).build(); scene.add(trolley); yield;
  const tgt = new THREE.Vector3(), rad = THREE.MathUtils.degToRad;
  return { scene, sun, update(p, cam, asp) {
    const up = ease(part(p, 0.02, 0.13)), over = ease(part(p, 0.12, 0.27)), down = ease(part(p, 0.26, 0.36)), off = ease(part(p, 0.37, 0.47)), go = part(p, 0.7, 1), run = 132 * go * go * (1.7 - 0.7 * go);
    const y = REST + 5.4 * (up - down), z = BACK * (1 - over), set = p >= 0.36;
    rig.position.set(run, 0.13, 0); rig.userData.wheels.forEach((w) => (w.rotation.z = -run / rig.userData.r));
    load.position.set(DECK + (set ? run : 0), y + (set ? 0.13 : 0.1 * (1 - up) + 0.13 * down), z); load.rotation.y = 0.05 * Math.sin(over * Math.PI);
    const hy = y + 0.13 + off * 5, held = off < 0.02; sling.visible = held; hook.visible = !held; sling.position.set(DECK, y + 0.13, z); sling.rotation.y = load.rotation.y; hook.position.set(DECK, hy - 0.2, z); trolley.position.set(DECK, 0, z); wire.position.set(DECK, hy + 4.6, z); wire.scale.y = 13.8 - (hy + 4.6);
    chains.forEach((c, i) => { const s = part(p, 0.44 + i * 0.035, 0.485 + i * 0.035); c.visible = s > 0; const b = s < 1 ? ease(s) * (1 + 0.16 * Math.sin(s * Math.PI)) : 1; c.scale.set(1, Math.max(0.01, b), 1); });
    const m = ease(part(p, 0.6, 0.67)); marks.visible = m > 0; marks.scale.setScalar(Math.max(0.01, 0.6 + 0.4 * m));
    const px = 23 + run + 7 * ease(part(p, 0.66, 0.74)); pilot.position.set(px, 0.13, 0); pilot.userData.wheels.forEach((w) => (w.rotation.z = -px / pilot.userData.r));
    // the camera steps closer for the chains, then follows the truck
    const near = ease(part(p, 0.34, 0.48)) * (1 - ease(part(p, 0.64, 0.76))), f = ease(part(p, 0.7, 0.86)), dist = (104 - 34 * near + 2 * f) * (asp < 1.45 ? 1.45 / asp : 1), pi = rad(24 - 5 * near - 3 * f), ya = rad(34 - 20 * near + 8 * f);
    tgt.set(DECK + 1 + run * 0.98 + 3 * f, 5.6 - 2.6 * near - 2.4 * f, -5 + 4.4 * near + 4 * f); cam.position.set(tgt.x + Math.sin(ya) * Math.cos(pi) * dist, tgt.y + Math.sin(pi) * dist, tgt.z + Math.cos(ya) * Math.cos(pi) * dist); cam.lookAt(tgt); cam.near = 10; cam.far = 700; cam.updateProjectionMatrix(); scene.fog.near = dist * 1.3; scene.fog.far = dist * 2.5;
    const s = Math.round(tgt.x); sun.target.position.set(s, 0, -4); sun.position.set(s - 32, 44, 28);
  } };
}
