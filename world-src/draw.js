import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export function renderer(canvas, alpha) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha, powerPreference: "high-performance" });
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NoToneMapping;
  r.debug.checkShaderErrors = false; // asking for errors makes the page wait for the graphics driver
  return r;
}
// only glass and water reflect the surroundings; everything else is matte and cheaper to draw
export function reflections(r) {
  const g = new THREE.PMREMGenerator(r), t = g.fromScene(new RoomEnvironment(), 0.04).texture, own = new Map(); g.dispose();
  return (scene) => scene.traverse((o) => {
    const m = o.material; if (!m?.isMeshStandardMaterial || m.envMap === t) return;
    if (!own.has(m)) { const c = m.clone(); c.envMap = t; c.envMapIntensity = 0.35; own.set(m, c); } o.material = own.get(m);
  });
}
// inner pages: the same dark glass with a simple shine, ready at once (no reflection picture to prepare)
const shine = new THREE.MeshPhongMaterial({ color: 0x2c3a47, specular: 0x8fa3b3, shininess: 60 });
export const plainGlass = (scene) => scene.traverse((o) => { if (o.material?.isMeshStandardMaterial) o.material = shine; });
