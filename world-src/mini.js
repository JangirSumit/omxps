import * as THREE from "three";
import { LOGO } from "virtual:site";
import { initPlate } from "./kit.js";
import { renderer, reflections } from "./draw.js";
import { containerYard, heavyLift } from "./heroes.js";

/* The moving miniature at the top of an inner page: <canvas data-hero="yard|heavy">.
   The still picture under it stays if anything here is not possible. */
const MAKE = { yard: containerYard, heavy: heavyLift }, root = document.documentElement, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
async function start(el) {
  const logo = new Image(); logo.src = LOGO; await logo.decode().catch(() => {}); initPlate(logo);
  const r = renderer(el, true), gl = r.getContext(), dbg = gl.getExtension("WEBGL_debug_renderer_info"), basic = innerWidth < 800 || /intel|uhd|iris|mali|adreno|swiftshader/i.test(dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : "");
  const d = MAKE[el.dataset.hero](), cam = new THREE.PerspectiveCamera(20, 1, 5, 500); reflections(r)(d.scene); r.shadowMap.autoUpdate = false;
  if (basic) d.scene.traverse((o) => o.isDirectionalLight && o.shadow.mapSize.set(1280, 1280));
  let W = 0, H = 0, q = 1, set = 0, last = performance.now(), time = 0, slow = 16, seen = 0, n = 0, dead = false, look = 0, aim = 0, forced = null;
  el.addEventListener("webglcontextlost", () => { dead = true; el.classList.remove("live"); });
  if (matchMedia("(hover: hover)").matches) addEventListener("pointermove", (e) => (aim = (e.clientX / innerWidth - 0.5) * 0.3), { passive: true });
  (function frame(now) {
    if (dead) return; requestAnimationFrame(frame);
    const b = el.getBoundingClientRect(), dt = Math.min(0.1, (now - last) / 1000 || 0); last = now;
    if (document.hidden || b.bottom < 0 || b.top > innerHeight || root.classList.contains("menu-open") || root.classList.contains("lb-open")) return;
    if (b.width !== W || b.height !== H || q !== set) { W = b.width; H = b.height; set = q; r.setPixelRatio(Math.min(devicePixelRatio, basic ? 1.5 : 2) * q); r.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); }
    time = forced ?? time + dt; look += (aim - look) * (1 - Math.exp(-dt * 4));
    // turns with the scroll and, gently, with the pointer
    d.update(time, look - clamp(scrollY / innerHeight, 0, 1) * 0.35, cam, cam.aspect); r.shadowMap.needsUpdate = !basic || n % 3 === 0; n++; r.render(d.scene, cam);
    if (n === 2) el.classList.add("live");
    if (++seen > 30) { slow = slow * 0.95 + dt * 50; if (slow > 24 && q > 0.7) { q -= 0.13; slow = 16; seen = 0; } }
  })(last);
  window.OmkaraMini = { set: (t) => (forced = t), info: () => ({ frames: n, q, basic, tris: r.info.render.triangles, calls: r.info.render.calls }) };
}
const el = document.querySelector("canvas[data-hero]");
if (el && !matchMedia("(prefers-reduced-motion: reduce)").matches) start(el).catch((e) => { console.error(e); el.classList.remove("live"); });
