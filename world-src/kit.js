import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export const C = {
  red: 0xe10a0a, rust: 0xb8512c, rustD: 0x9c4324, white: 0xf4f1ea, cream: 0xe9e2d2, concrete: 0xd3ccbe,
  asphalt: 0x6b6c70, dark: 0x25262b, tyre: 0x2b2b2e, steel: 0x9aa3ab, steelD: 0x6e767f, vessel: 0x7fa0ad,
  wood: 0xc79a62, woodD: 0xa67c48, blue: 0x2f62ae, green: 0x3f8a68, yellow: 0xf0b323, teal: 0x2c9c9a,
  sage: 0xb3bd95, sageD: 0x98a67c, field: 0xcfc58e, earth: 0xc9b190, tarp: 0x5d6460, skin: 0x9a6b4c,
};

export const matte = new THREE.MeshLambertMaterial({ vertexColors: true });
export const glass = new THREE.MeshStandardMaterial({ color: 0x26333f, roughness: 0.12, metalness: 0.35 });

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), EU = new THREE.Euler(), P = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1);

// Repeated shapes (planks, wheels, cartons) are prepared once and reused.
const shapes = new Map();
function shape(key, make) {
  let g = shapes.get(key);
  if (!g) { g = make(); if (g.index) g = g.toNonIndexed(); for (const n of Object.keys(g.attributes)) if (n !== "position" && n !== "normal") g.deleteAttribute(n); g.clearGroups(); shapes.set(key, g); }
  return g;
}

/** Collects coloured shapes and merges them into one mesh (plus one for glass). */
export class Kit {
  constructor() { this.m = []; this.g = []; }
  add(geo, color, x = 0, y = 0, z = 0, r = [0, 0, 0], isGlass = false) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal") g.deleteAttribute(k);
    g.clearGroups();
    g.applyMatrix4(M.compose(P.set(x, y, z), Q.setFromEuler(EU.set(r[0], r[1], r[2])), ONE));
    if (!isGlass) {
      const c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
      g.setAttribute("color", new THREE.BufferAttribute(a, 3));
    }
    (isGlass ? this.g : this.m).push(g);
    return this;
  }
  /** Box centred on x,z and standing on y. */
  box(w, h, d, x, y, z, color, r) { return this.add(shape(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d)), color, x, y + h / 2, z, r); }
  /** Same with softened edges. */
  rbox(w, h, d, x, y, z, color, rad = 0.08, r) {
    return this.add(shape(`r${w},${h},${d},${rad}`, () => new RoundedBoxGeometry(w, h, d, Math.max(w, h, d) > 2 ? 2 : 1, Math.min(rad, w / 2.01, h / 2.01, d / 2.01))), color, x, y + h / 2, z, r);
  }
  pane(w, h, d, x, y, z, r) { return this.add(shape(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d)), 0, x, y + h / 2, z, r, true); }
  /** Cylinder centred at x,y,z; axis "x", "y" or "z". */
  cyl(r0, r1, h, x, y, z, color, axis = "y", seg = 20) {
    return this.add(shape(`c${r0},${r1},${h},${seg}`, () => new THREE.CylinderGeometry(r0, r1, h, seg)), color, x, y, z, axis === "x" ? [0, 0, Math.PI / 2] : axis === "z" ? [Math.PI / 2, 0, 0] : [0, 0, 0]);
  }
  /** Straight bar between two points. */
  bar(a, b, t, color) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), g = new THREE.BoxGeometry(t, d.length(), t);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
    A.add(B).multiplyScalar(0.5);
    return this.add(g, color, A.x, A.y, A.z);
  }
  /** Side profile in x/y, extruded across z. */
  profile(pts, depth, x, y, z, color, bevel = 0.06, r) {
    const s = new THREE.Shape(pts.map((p) => new THREE.Vector2(p[0], p[1])));
    const g = new THREE.ExtrudeGeometry(s, { depth: depth - bevel * 2, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 4 });
    g.translate(0, 0, -(depth - bevel * 2) / 2);
    return this.add(g, color, x, y, z, r);
  }
  /** Box with real corrugated sides, standing on y. */
  corrugated(L, H, W, x, y, z, color, frame) {
    const p = 0.3, dep = 0.07, v = [], side = (len, at, rot) => {
      const n = Math.round(len / p), st = len / n, pos = [];
      const prof = [[0, 0], [0.3, 0], [0.45, -dep], [0.85, -dep], [1, 0]];
      for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) {
        const x0 = -len / 2 + (i + prof[j][0]) * st, x1 = -len / 2 + (i + prof[j + 1][0]) * st, z0 = prof[j][1], z1 = prof[j + 1][1];
        pos.push(x0, 0, z0, x1, 0, z1, x1, H, z1, x0, 0, z0, x1, H, z1, x0, H, z0);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.computeVertexNormals();
      g.translate(0, 0, at);
      this.add(g, color, x, y, z, [0, rot, 0]);
    };
    const f = 0.12, fc = frame ?? color;
    side(L - f, W / 2 - 0.02, 0); side(L - f, W / 2 - 0.02, Math.PI);
    side(W - f, L / 2 - 0.02, Math.PI / 2); side(W - f, L / 2 - 0.02, -Math.PI / 2);
    this.box(L - 0.05, 0.08, W - 0.05, x, y + H - 0.1, z, color);
    for (const s of [-1, 1]) {
      this.box(L, f, f, x, y, z + s * (W - f) / 2, fc).box(L, f, f, x, y + H - f, z + s * (W - f) / 2, fc);
      this.box(f, f, W, x + s * (L - f) / 2, y, z, fc).box(f, f, W, x + s * (L - f) / 2, y + H - f, z, fc);
      for (const t of [-1, 1]) this.box(f, H, f, x + s * (L - f) / 2, y, z + t * (W - f) / 2, fc);
    }
    return this;
  }
  /** cell > 0 splits the result into strips along x, so off-screen parts are skipped. */
  build(shadow, cell) { const g = this.pieces(shadow, cell); let r; do r = g.next(); while (!r.done); return r.value; }
  /** build() with a pause after each mesh, for scenes made while the page is in use */
  *pieces(shadow = true, cell = 0) {
    const o = new THREE.Group(), jobs = [];
    for (const [all, mat] of [[this.m, matte], [this.g, glass]]) {
      const bins = new Map(); let c = 0;
      for (const g of all) {
        if (++c % 400 === 0) yield;
        let b = 0;
        if (cell) { g.computeBoundingBox(); const { min, max } = g.boundingBox; b = max.x - min.x > cell * 2 ? "long" : Math.floor((min.x + max.x) / 2 / cell); }
        bins.has(b) ? bins.get(b).push(g) : bins.set(b, [g]);
      }
      for (const l of bins.values()) jobs.push([l, mat]);
    }
    for (const [list, mat] of jobs) {
      // long lists are joined in handfuls first, so that no single step takes long
      let some = list;
      if (list.length > 160) { some = []; for (let i = 0; i < list.length; i += 120) { some.push(mergeGeometries(list.slice(i, i + 120))); yield; } }
      const mesh = new THREE.Mesh(mergeGeometries(some), mat); if (some !== list) some.forEach((g) => g.dispose());
      mesh.castShadow = shadow; mesh.receiveShadow = true;
      o.add(mesh);
      list.forEach((g) => g.dispose());
      yield;
    }
    return o;
  }
}

/* ---------- Logo plate: the white OMKARA panel on the real containers ---------- */
let plateMat;
export function initPlate(img) {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 420;
  const x = c.getContext("2d");
  x.fillStyle = "#fbfaf6"; x.fillRect(0, 0, 1024, 420);
  // crop the logo's empty margins
  x.drawImage(img, 0, 40, 687, 265, 32, 22, 960, 376);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  plateMat = new THREE.MeshLambertMaterial({ map: t });
}
export function plate(w, x, y, z, ry = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, w * 0.41, 0.04), plateMat);
  m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true;
  return m;
}
export function sign(text, w, h, bg, fg) {
  const c = document.createElement("canvas"); c.width = 1024; c.height = Math.round((1024 * h) / w);
  const x = c.getContext("2d");
  x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = fg; x.textAlign = "center"; x.textBaseline = "middle";
  let s = c.height * 0.62; x.font = `800 ${s}px Archivo, Arial, sans-serif`;
  s *= Math.min(1, 940 / x.measureText(text).width); x.font = `800 ${s}px Archivo, Arial, sans-serif`;
  x.fillText(text, 512, c.height * 0.54);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.12), new THREE.MeshLambertMaterial({ map: t }));
}

/* ---------- Soft contact shadow under objects ---------- */
let blobMat;
export function contact(w, d, op = 0.5) {
  if (!blobMat) {
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const x = c.getContext("2d"), im = x.createImageData(128, 128);
    for (let j = 0; j < 128; j++) for (let i = 0; i < 128; i++) {
      const e = (v) => { const k = Math.min(1, Math.min(v, 127 - v) / 26); return k * k * (3 - 2 * k); };
      im.data.set([40, 32, 26, 255 * e(i) * e(j)], (j * 128 + i) * 4);
    }
    x.putImageData(im, 0, 0);
    blobMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  }
  const mat = blobMat.clone(); mat.opacity = op;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
  m.rotation.x = -Math.PI / 2; m.renderOrder = 1;
  return m;
}
export function rng(s) { return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; }
