import * as THREE from "three";
import { LOGO } from "virtual:site";
import { initPlate } from "./kit.js";
import { renderer, reflections } from "./draw.js";
import { officesScene } from "./network.js";
import * as H from "./heroes.js";
import { drain } from "./run.js";
import { plainGlass } from "./draw.js";
import { growthScene } from "./growth.js";
import { liftScene } from "./lift.js";
import { crewScene } from "./crew.js";
import { road, side, way, signs } from "./journey.js";

/* Draws the still pictures for the inner pages: await Still("fleet", 1400, 1050) returns a PNG data URL. */
const MAKE = { services: H.loadingBay, truckload: H.highway, container: H.containerYard, heavy: H.heavyLift, fleet: H.lineup, track: H.route, supply: H.supplyChain, others: H.everyLoad, "v-container": () => H.single("cont", 16), "v-closed": () => H.single("box", 11.4), "v-lcv": () => H.single("lcv", 5.4), "v-open": () => H.single("tarp", 10.4) };
/* First and last pictures of the scrolling scenes: await Moment("growth", 1800, 1013, 0, -0.17, 0) */
/* The map without names, for phones: the page draws the road, the truck and the name over it (js/init.js). */
function* map() { const d = yield* officesScene(); Object.values(d.tags).forEach((t) => d.scene.remove(t)); return d; }
const MOMENT = { growth: growthScene, lift: liftScene, offices: officesScene, map, crew: crewScene };
/* Where the branches are in the picture, in percent: written into offices.html as data-map. */
window.Places = (w, h, sx = 0, sy = 0) => { const d = drain(map()), cam = new THREE.PerspectiveCamera(20, w / h, 5, 1600); cam.setViewOffset(w, h, w * sx, h * sy, w, h); d.update(0, cam, w / h, 0); const at = (x, z) => { const v = new THREE.Vector3(x, 5.95, z).project(cam); return [+((v.x + 1) * 50).toFixed(2), +((1 - v.y) * 50).toFixed(2)]; }; return d.spots(at); };
window.Moment = async (name, w, h, p, sx = 0, sy = 0, alpha = false) => {
  await prepare(); const r = renderer(document.createElement("canvas"), alpha); r.setSize(w, h, false); const d = drain(MOMENT[name]()), cam = new THREE.PerspectiveCamera(20, w / h, 5, 1600); plainGlass(d.scene); r.shadowMap.enabled = !!d.sun;
  cam.setViewOffset(w, h, w * sx, h * sy, w, h); d.update(p, cam, w / h, 0); r.render(d.scene, cam); const u = r.domElement.toDataURL("image/png"); r.dispose(); r.forceContextLoss(); return u;
};
/* Track: await Road("wide") or Road("tall"), the 36 sides of the truck on one sheet, and Way("wide") for data-way in track.html. */
window.Way = way;
window.Road = async (kind) => { await prepare(); const d = kind.startsWith("signs-") ? signs(kind.slice(6)) : road(kind), r = renderer(document.createElement("canvas"), true); r.setSize(d.w, d.h, false); plainGlass(d.scene); r.render(d.scene, d.cam); const u = r.domElement.toDataURL("image/png"); r.dispose(); r.forceContextLoss(); return u; };
window.Sides = async (px = 264) => { await prepare(); const r = renderer(document.createElement("canvas"), true), c = document.createElement("canvas"), g = c.getContext("2d"); r.setSize(px, px, false); c.width = c.height = px * 6; for (let i = 0; i < 36; i++) { const d = side(i); plainGlass(d.scene); r.render(d.scene, d.cam); g.drawImage(r.domElement, (i % 6) * px, Math.floor(i / 6) * px); } r.dispose(); r.forceContextLoss(); return c.toDataURL("image/png"); };
let ready;
const prepare = () => (ready ??= (async () => { const l = new Image(); l.src = LOGO; await l.decode(); initPlate(l); await Promise.all([document.fonts.load("800 40px Archivo"), document.fonts.load("600 44px Inter")]); })());
window.Still = async (name, w, h, t = 3) => {
  await prepare();
  const r = renderer(document.createElement("canvas"), true); r.setSize(w, h, false); const d = MAKE[name](), cam = new THREE.PerspectiveCamera(20, w / h, 5, 500); reflections(r)(d.scene);
  d.update(t, 0, cam, w / h); r.render(d.scene, cam); const u = r.domElement.toDataURL("image/png"); r.dispose(); r.forceContextLoss(); return u;
};
