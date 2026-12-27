import * as THREE from "three";
import { renderer, plainGlass } from "./draw.js";
import { prepare, rest, sliced, warm, clamp } from "./run.js";
import { worldParts, END } from "./world.js";
import { MINIS } from "./diorama.js";

/* The home page on laptops and desktops. Phones get pictures instead (js/init.js) and never load this file.
   The texts follow the scroll from the first moment. The world is built and sent to the graphics chip in
   small steps behind the still picture, so the page never stands still while that happens. */
const $ = (s) => document.querySelector(s), root = document.documentElement;
// no 3D after all: the journey goes on in pictures (initWorld in js/init.js)
const giveUp = () => dispatchEvent(new Event("worldpics"));

async function start() {
  const journey = $("#home"), closing = $("#closing"), canvas = $("#world"), panels = [...document.querySelectorAll("[data-panel]")], marks = [...document.querySelectorAll(".w-marks a")];
  let r, world, ready = false, busy = true, dead = false, basic = true;
  const cam = new THREE.PerspectiveCamera(20, 1, 5, 1400), cam2 = new THREE.PerspectiveCamera(20, 4 / 3, 5, 400);
  // Our Focus: these are never on screen together with the big world, so they are drawn in a corner of its canvas and copied
  const minis = [...document.querySelectorAll("[data-mini]")].map((el) => ({ el, ctx: el.getContext("2d"), n: 0 }));
  const stop = () => { dead = true; giveUp(); };
  let W, H, quality = 1, p = 0, forced = null, t0 = performance.now(), last = t0, slow = 0, seen = 0, step = 0, n = 0, turn = 0, shown = true, swap = false;

  function size() {
    W = innerWidth; H = $("#stage").clientHeight;
    r.setPixelRatio(Math.min(devicePixelRatio, basic ? 1.25 : 1.75) * quality); r.setSize(W, H, false);
    cam.aspect = W / H;
    // keep the subject clear of the text: right of centre; high up in the tall pictures made for phones
    if (W > 900) cam.setViewOffset(W, H, -W * 0.13, -H * 0.02, W, H); else cam.setViewOffset(W, H, 0, H * 0.21, W, H);
    cam.updateProjectionMatrix();
  }
  const target = (jr, cr) => cr.top < innerHeight ? 1.0001 + clamp((innerHeight - cr.top) / cr.height, 0, 1) * 0.9999 : clamp(-jr.top / (jr.height - innerHeight), 0, 1) * END;
  function text(q) {
    root.classList.toggle("w-end", q > 1);
    panels.forEach((el, i) => {
      const a = +el.dataset.from, b = +el.dataset.to, f = 0.018;
      const o = clamp(i === 0 && q <= 1 ? 1 : (q - a) / f, 0, 1) * clamp((b - q) / f, 0, 1);
      if (el.o === o) return; el.o = o;
      el.style.opacity = o; el.style.transform = `translateY(${(q < (a + b) / 2 ? 1 - o : o - 1) * 26}px)`; el.inert = o < 0.4; el.style.visibility = o ? "visible" : "hidden";
    });
    marks.forEach((m, i) => { const on = q >= +panels[i].dataset.from && q < +panels[i].dataset.to; if (m.on !== on) { m.on = on; m.classList.toggle("on", on); on ? m.setAttribute("aria-current", "step") : m.removeAttribute("aria-current"); } });
  }
  function drawMini(it, time) {
    const b = it.b, k = Math.min(devicePixelRatio, basic ? 1.1 : 2) * (basic ? Math.max(quality, 0.87) : 1), w = Math.round(b.width * k), h = Math.round(b.height * k), gc = r.domElement, z = r.getPixelRatio();
    if (it.el.width !== w || it.el.height !== h) { it.el.width = w; it.el.height = h; }
    cam2.aspect = w / h; cam2.updateProjectionMatrix();
    const g = clamp((innerHeight - b.top) / (innerHeight + b.height), 0, 1);
    it.d.update(time, (g - 0.5) * 0.7, cam2, cam2.aspect);
    r.shadowMap.needsUpdate = !basic || it.n++ % 3 === 0;
    r.setViewport(0, 0, w / z, h / z); r.render(it.d.scene, cam2); r.setViewport(0, 0, W, H); it.ctx.drawImage(gc, 0, gc.height - h, w, h, 0, 0, w, h);
    if (!it.live) { it.live = true; it.el.classList.add("live"); }
  }
  /* What joins later goes to the graphics chip eight pieces a frame. The big world is drawn over it in the same
     frame, so nobody sees this. job: { scene, list of meshes, top: a group of the big world } */
  const queue = [];
  let moved = 0; addEventListener("scroll", () => (moved = performance.now()), { passive: true });
  // while the visitor scrolls, only the port is built, and only when the journey is getting close to it
  const wait = () => performance.now() - moved < 180 && !(p > 0.36 && p <= 1 && !world.ready.port);
  const calm = async () => { do await rest(); while (wait()); };
  function feed() {
    const { scene, list, top, view } = queue[0], few = list.splice(0, 8), was = scene.children.map((c) => c.visible);
    if (top) scene.children.forEach((c) => { if (!c.isLight) c.visible = c === top; });
    few.forEach((m) => { m.visible = true; m.frustumCulled = false; });
    r.shadowMap.needsUpdate = !top && !list.length; r.render(scene, view);
    few.forEach((m) => { m.frustumCulled = true; m.visible = false; });
    scene.children.forEach((c, i) => (c.visible = was[i])); queue[0].done.push(...few);
    if (!list.length) { const q = queue.shift(); q.done.forEach((m) => (m.visible = true)); q.go(); }
  }
  const fed = (scene, view, top) => new Promise((go) => { const list = []; (top || scene).traverse((m) => { if (m.isMesh && m.visible) { m.visible = false; list.push(m); } }); queue.push({ scene, list, top, view, go, done: [] }); });
  function frame(now) {
    if (dead) return;
    requestAnimationFrame(frame);
    if (document.hidden || root.classList.contains("menu-open") || root.classList.contains("lb-open")) { last = now; return; }
    const dt = Math.min(0.1, (now - last) / 1000), time = forced?.t ?? (now - t0) / 1000; last = now; n++;
    const jr = journey.getBoundingClientRect(), cr = closing.getBoundingClientRect(), on = jr.bottom > 0 || (cr.top < innerHeight && cr.bottom > 0);
    const q = forced?.p ?? target(jr, cr);
    if (on) text(q);
    if (!ready) return;
    if (world.ready.closing && !swap && cr.top >= innerHeight) { swap = true; root.classList.add("closing-ready"); } // never while it is being looked at
    const live = on && (q <= 1 || swap);
    if (live !== shown) { shown = live; canvas.style.visibility = live ? "" : "hidden"; }
    if (live) { p = forced || q > 1 !== p > 1 ? q : p + (q - p) * (1 - Math.exp(-dt * 5.5)); world.update(p, time, cam, cam.aspect); }
    if (queue.length && !wait()) feed();
    if (live) { r.shadowMap.needsUpdate = !step || n % 3 === 0; r.render(world.scene, cam); }
    // miniatures take turns: at most one per frame, and every other frame on basic graphics
    const view = []; for (const it of minis) { if (!it.d) continue; it.b = it.el.getBoundingClientRect(); if (it.b.bottom > 0 && it.b.top < innerHeight) view.push(it); }
    if (view.length && (!basic || n % 2 === 0)) drawMini(view[turn++ % view.length], time);
    // step resolution down if this device cannot keep up
    if (!forced && !busy && (live || view.length) && ++seen > 30) { slow = slow * 0.95 + dt * 1000 * 0.05; if (slow > 20 && step < 3) { step++; if (step === 1) world.lowShadow(); else { quality -= 0.13; size(); } slow = 16; seen = 0; } }
  }
  marks.forEach((m, i) => m.addEventListener("click", (e) => { e.preventDefault(); const b = panels[i], q = i ? Math.min(0.97, (+b.dataset.from + Math.min(END, +b.dataset.to)) / 2 / END) : 0; scrollTo({ top: journey.offsetTop + q * (journey.offsetHeight - innerHeight), behavior: "smooth" }); }));
  window.OmkaraWorld = { pending: () => busy, set: (v) => (forced = v), info: () => ({ ...r?.info.render, quality, step, basic }) };
  requestAnimationFrame(frame);

  await prepare(); await rest();
  world = await sliced(worldParts(), 10); plainGlass(world.scene); await rest();
  try { r = renderer(canvas, false); } catch (e) { stop(); return; }
  canvas.addEventListener("webglcontextlost", stop);
  const gl = r.getContext(), dbg = gl.getExtension("WEBGL_debug_renderer_info"); basic = innerWidth < 800 || /intel|uhd|iris|mali|adreno|swiftshader/i.test(dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : "");
  if (basic) { step = 1; world.lowShadow(); }
  size(); let rw = W; addEventListener("resize", () => { if (innerWidth !== rw || Math.abs($("#stage").clientHeight - H) > 1) { rw = innerWidth; size(); } });
  const place = () => (p = Math.min(1, forced?.p ?? target(journey.getBoundingClientRect(), closing.getBoundingClientRect())));
  r.shadowMap.autoUpdate = false; world.update(place(), 0, cam, cam.aspect); await warm(r, world.scene, cam);
  world.update(place(), 0, cam, cam.aspect); r.shadowMap.needsUpdate = true; r.render(world.scene, cam);
  ready = true; root.classList.add("world-ready");

  // the rest, while the visitor reads the first screen
  const part = async (name) => {
    const top = await sliced(world.parts[name](), 5, calm); plainGlass(top); await calm(); await r.compileAsync(top, cam, world.scene); await calm();
    top.visible = false; world.scene.add(top); await fed(world.scene, cam, top); world.show(name, top);
  };
  const mini = async (m) => {
    const d = await sliced(MINIS[m.el.dataset.mini](), 5, calm); plainGlass(d.scene); if (basic) d.scene.traverse((o) => o.isDirectionalLight && o.shadow.mapSize.set(1280, 1280));
    await calm(); d.update(0, 0, cam2, 4 / 3); await r.compileAsync(d.scene, cam2); await calm(); await fed(d.scene, cam2); m.d = d;
  };
  await part("port"); for (const m of minis) await mini(m); await part("closing");
  busy = false;
}
if (root.classList.contains("world-on")) start().catch((e) => { console.error(e); giveUp(); });
