import * as THREE from "three";
import { LOGO } from "virtual:site";
import { initPlate } from "./kit.js";
import { renderer, plainGlass } from "./draw.js";

/* Runs one scene on one canvas for the inner pages.
   - Scenes are generator functions: every `yield` is a place where the page may take a turn,
     so building never holds up scrolling.
   - A frame is drawn only while the canvas is on screen and something has changed.
   - Shadows are the costly part: while moving they are redrawn every third frame, then once more at rest.
   - If a device is slow the picture gets a little coarser instead of slower. */
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const ease = (t) => t * t * (3 - 2 * t);
export const part = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
export const drain = (g) => { let r; do r = g.next(); while (!r.done); return r.value; };
export const rest = () => new Promise((go) => (window.requestIdleCallback ? requestIdleCallback(go, { timeout: 90 }) : setTimeout(go, 12)));
export async function sliced(g, ms = 5, pause = rest) { for (;;) { const t = performance.now(); do { const r = g.next(); if (r.done) return r.value; } while (performance.now() - t < ms); await pause(); } }
/* Everything is sent to the graphics chip once, a few pieces at a time, before it is needed. */
export async function warm(r, scene, cam) {
  await r.compileAsync(scene, cam); await rest();
  const all = []; scene.traverse((m) => { if (m.isMesh && m.visible && m.frustumCulled) { all.push(m); m.visible = m.frustumCulled = false; } });
  for (let i = 0; i < all.length; i += 10) { const few = all.slice(i, i + 10); few.forEach((m) => (m.visible = true)); r.shadowMap.needsUpdate = true; r.render(scene, cam); few.forEach((m) => (m.visible = false)); await rest(); }
  all.forEach((m) => (m.visible = m.frustumCulled = true));
}
let ready;
export const prepare = () => (ready ??= (async () => { const l = new Image(); l.src = LOGO; await Promise.all([l.decode(), document.fonts.load("800 40px Archivo")]).catch(() => {}); initPlate(l); })());
const root = document.documentElement, held = () => document.hidden || root.classList.contains("menu-open") || root.classList.contains("lb-open");

/**
 * el       canvas
 * make     generator function returning { scene, sun?, update(p, camera, aspect, seconds) }; update returns true while it still moves by itself
 * o.near   how far ahead of the screen to start building
 * o.goal   () => place in the story, 0 to 1 (usually from the scroll)
 * o.view   (camera, w, h) => shift the picture beside the text
 * o.ease   how quickly the picture follows the scroll
 * o.first  called with the first finished frame; o.lost if the graphics context goes away
 */
export async function run(el, make, o) {
  await new Promise((go) => { const io = new IntersectionObserver((v) => { if (v.some((e) => e.isIntersecting)) { io.disconnect(); go(); } }, { rootMargin: o.near || "150% 0px" }); io.observe(o.watch || el); });
  await prepare(); await rest();
  const d = await sliced(make()); plainGlass(d.scene); await rest();
  const r = renderer(el, !!o.alpha), cam = new THREE.PerspectiveCamera(20, 1, 5, 1600); r.shadowMap.autoUpdate = false; if (!d.sun) r.shadowMap.enabled = false;
  let W = 0, H = 0, q = 1, set = 0, p = -1, last = 0, slow = 16, seen = 0, n = 0, dead = false, old = false, on = false, id = 0, kick = false;
  const size = () => { const w = el.clientWidth, h = el.clientHeight; if (!w || (w === W && h === H && q === set)) return false; W = w; H = h; set = q; r.setPixelRatio(Math.min(devicePixelRatio, o.dpr || 1.5) * q); r.setSize(W, H, false); cam.aspect = W / H; cam.clearViewOffset(); o.view?.(cam, W, H); cam.updateProjectionMatrix(); return true; };
  el.addEventListener("webglcontextlost", () => { dead = true; o.lost?.(); });
  size(); d.update(o.goal(), cam, cam.aspect, 0); await rest(); await warm(r, d.scene, cam); r.shadowMap.needsUpdate = true; r.render(d.scene, cam);
  function frame(now) {
    if (dead || !on) return; id = requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - last) / 1000 || 0); last = now; if (held()) return;
    const fresh = size(), goal = o.goal(), next = p < 0 ? goal : p + (goal - p) * (1 - Math.exp(-dt * (o.ease || 6))), still = Math.abs(next - p) < 2e-5;
    if (still && !fresh && !old && !kick && n) { seen = 0; return; }
    p = next; const busy = d.update(p, cam, cam.aspect, still && !kick ? 0 : dt); kick = !!busy;
    old = (!still || kick) && n % 3 !== 0; if (d.sun) r.shadowMap.needsUpdate = !old; r.render(d.scene, cam); if (++n === 1) o.first?.();
    if (++seen > 20) { slow = slow * 0.93 + dt * 70; if (slow > 20 && q > 0.62) { q -= 0.13; slow = 16; seen = 0; } }
  }
  new IntersectionObserver((v) => { on = v[v.length - 1].isIntersecting; cancelAnimationFrame(id); if (on) { last = performance.now(); seen = 0; id = requestAnimationFrame(frame); } }).observe(o.watch || el);
  return { poke() { kick = true; }, info: () => ({ frames: n, p, q, tris: r.info.render.triangles, calls: r.info.render.calls }) };
}
/** Place of a pinned section in its scroll, 0 to 1. */
export const pinned = (sec) => () => { const b = sec.getBoundingClientRect(); return clamp(-b.top / Math.max(1, b.height - innerHeight), 0, 1); };
