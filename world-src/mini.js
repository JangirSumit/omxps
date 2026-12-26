import * as THREE from "three";
import { LOGO } from "virtual:site";
import { initPlate } from "./kit.js";
import { renderer, reflections } from "./draw.js";
import { servicesDrive } from "./heroes.js";
import { closingScene } from "./closing.js";
import { take } from "./fleet.js";

// Shadows are the costly part: while moving they are redrawn every third frame, then once more at rest.
const root = document.documentElement, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/* Services: <canvas data-drive> behind the pinned service texts. The truck's place on the
   road follows the scroll, so a new frame is drawn only when something has changed. */
async function drive(el) {
  const seq = el.closest("[data-seq]"), pinned = () => seq.classList.contains("is-pinned");
  // phones and small windows keep the still pictures; start when the section is getting close
  await new Promise((go) => { const t = () => { const b = seq.getBoundingClientRect(); if (pinned() && b.top < innerHeight * 2.5 && b.bottom > -innerHeight) { removeEventListener("scroll", t); removeEventListener("resize", t); go(); } }; addEventListener("scroll", t, { passive: true }); addEventListener("resize", t); t(); setTimeout(t, 600); setTimeout(t, 2500); });
  const logo = new Image(); logo.src = LOGO; await Promise.all([logo.decode(), document.fonts.load("800 40px Archivo")]).catch(() => {}); initPlate(logo);
  const r = renderer(el, true), d = servicesDrive(), cam = new THREE.PerspectiveCamera(20, 1, 5, 600); reflections(r)(d.scene); r.shadowMap.autoUpdate = false;
  let W = 0, H = 0, q = 1, p = -1, last = performance.now(), slow = 16, seen = 0, n = 0, dead = false, dirty = true, old = false;
  const off = () => { dead = true; seq.classList.remove("driving"); }; el.addEventListener("webglcontextlost", off);
  (function frame(now) {
    if (dead) return; requestAnimationFrame(frame);
    const b = seq.getBoundingClientRect(), dt = Math.min(0.1, (now - last) / 1000 || 0); last = now;
    if (document.hidden || !pinned() || b.bottom < 0 || b.top > innerHeight || root.classList.contains("menu-open")) return;
    const w = el.clientWidth || innerWidth, h = el.clientHeight || innerHeight; if (w !== W || h !== H || dirty) { W = w; H = h; dirty = false; p = p < 0 ? p : p + 1e-3; r.setPixelRatio(Math.min(devicePixelRatio, 1.5) * q); r.setSize(W, H, false); cam.aspect = W / H; cam.setViewOffset(W, H, -W * 0.19, -H * 0.02, W, H); cam.updateProjectionMatrix(); }
    const goal = clamp(-b.top / (b.height - innerHeight), 0, 1), next = p < 0 ? goal : p + (goal - p) * (1 - Math.exp(-dt * 6));
    const settled = Math.abs(next - p) < 2e-5; if (p >= 0 && settled && !old) { seen = 0; return; }
    p = next; d.update(p, cam, cam.aspect); old = !settled && n % 3 !== 0; r.shadowMap.needsUpdate = !old; r.render(d.scene, cam); if (++n === 1) seq.classList.add("driving");
    if (++seen > 20) { slow = slow * 0.93 + dt * 70; if (slow > 26 && q > 0.7) { q -= 0.13; slow = 16; seen = 0; dirty = true; } }
  })(last);
  window.OmkaraDrive = { info: () => ({ frames: n, p, q, tris: r.info.render.triangles, calls: r.info.render.calls }) };
}
/* "Let's move your cargo": <canvas data-closing>, added by js/init.js. As on the home page, the
   truck drives in and the camera comes closer with the scroll. */
async function closing(el) {
  const sec = el.closest(".cta-day"), pic = el.parentElement;
  await new Promise((go) => { const io = new IntersectionObserver((v) => { if (v.some((e) => e.isIntersecting)) { io.disconnect(); go(); } }, { rootMargin: "150% 0px" }); io.observe(pic); });
  const logo = new Image(); logo.src = LOGO; await logo.decode().catch(() => {}); initPlate(logo);
  const r = renderer(el, false), d = closingScene(take), cam = new THREE.PerspectiveCamera(20, 1, 5, 1400); reflections(r)(d.scene); r.shadowMap.autoUpdate = false;
  if (innerWidth < 800) d.sun.shadow.mapSize.set(1536, 1536);
  let W = 0, H = 0, q = 1, set = 0, p = -1, last = performance.now(), slow = 16, seen = 0, n = 0, dead = false, old = false;
  el.addEventListener("webglcontextlost", () => { dead = true; el.classList.remove("live"); });
  (function frame(now) {
    if (dead) return; requestAnimationFrame(frame);
    const b = pic.getBoundingClientRect(), dt = Math.min(0.1, (now - last) / 1000 || 0); last = now;
    if (document.hidden || b.bottom < 0 || b.top > innerHeight || root.classList.contains("menu-open") || root.classList.contains("lb-open")) return;
    const w = el.clientWidth, h = el.clientHeight; let draw = false;
    if (w !== W || h !== H || q !== set) { W = w; H = h; set = q; draw = true; r.setPixelRatio(Math.min(devicePixelRatio, 1.5) * q); r.setSize(W, H, false); cam.aspect = W / H; if (innerWidth > 900) cam.setViewOffset(W, H, -W * 0.13, -H * 0.02, W, H); else cam.setViewOffset(W, H, W * 0.04, H * (sec ? 0.29 : 0.21), W, H); }
    // with the pinned section: most of the drive happens while it is held on screen; above the contact form: the picture's own way up the screen
    const s = sec && sec.getBoundingClientRect(), goal = clamp(s ? (innerHeight * 0.6 - s.top) / Math.max(innerHeight * 0.9, s.height - innerHeight * 0.4) : ((innerHeight - b.top) / (innerHeight + b.height)) * 1.3, 0, 1);
    // links to the form land here directly, so there the truck starts further back and drives in
    if (p < 0) p = s ? goal : Math.max(0, goal - 0.5);
    const next = p + (goal - p) * (1 - Math.exp(-dt * (s ? 5.5 : 2.2)));
    const settled = Math.abs(next - p) < 2e-5; if (!draw && n && settled && !old) { seen = 0; return; }
    p = next; d.update(p, cam, cam.aspect); old = !settled && n % 3 !== 0; r.shadowMap.needsUpdate = !old; r.render(d.scene, cam); if (++n === 1) el.classList.add("live");
    if (++seen > 20) { slow = slow * 0.93 + dt * 70; if (slow > 26 && q > 0.7) { q -= 0.13; slow = 16; seen = 0; } }
  })(last);
  window.OmkaraClosing = { info: () => ({ frames: n, p, q, tris: r.info.render.triangles, calls: r.info.render.calls }) };
}
const still = matchMedia("(prefers-reduced-motion: reduce)").matches, road = document.querySelector("canvas[data-drive]");
if (road && !still) drive(road).catch((e) => { console.error(e); road.closest("[data-seq]").classList.remove("driving"); });
if (!still) document.querySelectorAll("canvas[data-closing]").forEach((c) => closing(c).catch((e) => { console.error(e); c.classList.remove("live"); c.closest(".cta-day")?.classList.remove("pin"); }));
