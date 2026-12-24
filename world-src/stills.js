import * as THREE from "three";
import { LOGO } from "virtual:site";
import { initPlate } from "./kit.js";
import { renderer, reflections } from "./draw.js";
import { stage } from "./diorama.js";
import { createNetwork } from "./network.js";
import * as H from "./heroes.js";

/* Draws the still pictures for the inner pages: await Still("fleet", 1400, 1050) returns a PNG data URL. */
/** Offices: the relief map from the home page, on a base of its own. */
function map() {
  const S = stage(41, 41, 131, 0.2, 0.12, 0.82), { k, root } = S; k.rbox(40.2, 0.2, 40.2, 0, 0, 0, 0xc9dbdd, 0.05); root.add(k.build());
  const net = createNetwork(0), g = net.group; g.children.filter((o) => o.geometry?.parameters?.width === 3600).forEach((o) => g.remove(o)); g.scale.setScalar(0.121); g.position.y = 0.2; root.add(g);
  return { scene: S.scene, update(t, turn, cam, asp) { net.update(t); S.aim(turn, cam, asp); } };
}
const MAKE = { services: H.loadingBay, truckload: H.highway, container: H.containerYard, heavy: H.heavyLift, fleet: H.lineup, offices: map, track: H.route, supply: H.supplyChain, others: H.everyLoad, "v-container": () => H.single("cont", 16), "v-closed": () => H.single("box", 11.4), "v-lcv": () => H.single("lcv", 5.4), "v-open": () => H.single("tarp", 10.4) };
let ready;
window.Still = async (name, w, h, t = 3) => {
  await (ready ??= (async () => { const l = new Image(); l.src = LOGO; await l.decode(); initPlate(l); await Promise.all([document.fonts.load("800 40px Archivo"), document.fonts.load("600 44px Inter")]); })());
  const r = renderer(document.createElement("canvas"), true); r.setSize(w, h, false); const d = MAKE[name](), cam = new THREE.PerspectiveCamera(20, w / h, 5, 500); reflections(r)(d.scene);
  d.update(t, 0, cam, w / h); r.render(d.scene, cam); const u = r.domElement.toDataURL("image/png"); r.dispose(); r.forceContextLoss(); return u;
};
