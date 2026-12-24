import * as THREE from "three";
import { LOGO } from "virtual:site";
import { initPlate } from "./kit.js";
import { renderer, reflections } from "./draw.js";
import { createWorld } from "./world.js";
import { MINIS } from "./diorama.js";

const $ = (s) => document.querySelector(s), root = document.documentElement, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const idle = () => new Promise((r) => (window.requestIdleCallback ? requestIdleCallback(r, { timeout: 400 }) : setTimeout(r, 60)));
// back to the still pictures and plain text sections
const giveUp = () => root.classList.remove("world-on", "world-ready");

async function start() {
  const logo = new Image(); logo.src = LOGO;
  const fonts = [document.fonts.load("800 40px Archivo"), document.fonts.load("600 44px Inter")]; if (root.lang === "hi") fonts.push(document.fonts.load('600 44px "Noto Sans Devanagari"', "मुंबई"));
  await Promise.all([logo.decode(), Promise.race([Promise.all(fonts), new Promise((f) => setTimeout(f, 2500))])]).catch(() => {});
  initPlate(logo);
  const journey = $("#home"), closing = $("#closing"), canvas = $("#world"), panels = [...document.querySelectorAll("[data-panel]")], marks = [...document.querySelectorAll(".w-marks a")];
  let r, r2, reflect2, dead = false;
  const stop = () => { dead = true; giveUp(); };
  try { r = renderer(canvas, false); } catch (e) { stop(); return; }
  canvas.addEventListener("webglcontextlost", stop);

  const gl = r.getContext(), dbg = gl.getExtension("WEBGL_debug_renderer_info"), basic = innerWidth < 800 || /intel|uhd|iris|mali|adreno|swiftshader/i.test(dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : "");
  const reflect = reflections(r), world = createWorld(reflect), cam = new THREE.PerspectiveCamera(20, 1, 5, 1400); reflect(world.scene);
  // Our Focus: one shared renderer draws whichever miniatures are on screen
  const cam2 = new THREE.PerspectiveCamera(20, 1, 5, 400), minis = [...document.querySelectorAll("[data-mini]")].map((el) => ({ el, ctx: el.getContext("2d"), n: 0 }));
  const needMini = (m) => {
    if (m.d) return;
    if (!r2) { r2 = renderer(document.createElement("canvas"), true); r2.shadowMap.autoUpdate = false; reflect2 = reflections(r2); }
    m.d = MINIS[m.el.dataset.mini](); reflect2(m.d.scene);
    if (basic) m.d.scene.traverse((o) => o.isDirectionalLight && o.shadow.mapSize.set(1280, 1280));
  };
  let W, H, quality = 1, p = 0, forced = null, t0 = performance.now(), last = t0, slow = 0, seen = 0, step = 0, n = 0, turn = 0, shown = true;
  function size() {
    W = innerWidth; H = $("#stage").clientHeight;
    r.setPixelRatio(Math.min(devicePixelRatio, basic ? 1.25 : 1.75) * quality); r.setSize(W, H, false);
    cam.aspect = W / H;
    // keep the subject clear of the text: right of centre on desktop, high on phones
    if (W > 900) cam.setViewOffset(W, H, -W * 0.13, -H * 0.02, W, H); else cam.setViewOffset(W, H, 0, H * 0.21, W, H);
    cam.updateProjectionMatrix();
  }
  const target = (jr, cr) => cr.top < innerHeight ? 1.0001 + clamp((innerHeight - cr.top) / cr.height, 0, 1) * 0.9999 : clamp(-jr.top / (jr.height - innerHeight), 0, 1);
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
    const b = it.b, k = Math.min(devicePixelRatio, basic ? 1.1 : 2) * (basic ? Math.max(quality, 0.87) : 1), w = Math.round(b.width * k), h = Math.round(b.height * k), gc = r2.domElement;
    if (it.el.width !== w || it.el.height !== h) { it.el.width = w; it.el.height = h; }
    if (gc.width !== w || gc.height !== h) r2.setSize(w, h, false);
    cam2.aspect = w / h; cam2.updateProjectionMatrix();
    const g = clamp((innerHeight - b.top) / (innerHeight + b.height), 0, 1);
    it.d.update(time, (g - 0.5) * 0.7, cam2, cam2.aspect);
    r2.shadowMap.needsUpdate = !basic || it.n++ % 3 === 0;
    r2.render(it.d.scene, cam2); it.ctx.clearRect(0, 0, w, h); it.ctx.drawImage(gc, 0, 0);
    if (!it.live) { it.live = true; it.el.classList.add("live"); }
  }
  function frame(now) {
    if (dead) return;
    requestAnimationFrame(frame);
    if (document.hidden || root.classList.contains("menu-open") || root.classList.contains("lb-open")) { last = now; return; }
    const dt = Math.min(0.1, (now - last) / 1000), time = forced?.t ?? (now - t0) / 1000; last = now; n++;
    const jr = journey.getBoundingClientRect(), cr = closing.getBoundingClientRect(), on = jr.bottom > 0 || (cr.top < innerHeight && cr.bottom > 0);
    if (on !== shown) { shown = on; canvas.style.visibility = on ? "" : "hidden"; }
    const view = []; for (const it of minis) { it.b = it.el.getBoundingClientRect(); if (it.b.bottom > 0 && it.b.top < innerHeight) view.push(it); }
    if (on) {
      const q = forced?.p ?? target(jr, cr); p = forced || q > 1 !== p > 1 ? q : p + (q - p) * (1 - Math.exp(-dt * 5.5));
      text(q); world.update(p, time, cam, cam.aspect);
      if (step) { r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = n % 3 === 0; }
      r.render(world.scene, cam);
    }
    // miniatures take turns: at most one per frame, and every other frame on basic graphics
    if (view.length && (!basic || n % 2 === 0)) { const it = view[turn++ % view.length]; if (it.d) drawMini(it, time); else if (!busy) { needMini(it); } }
    // step resolution down if this device cannot keep up
    if (!forced && !busy && (on || view.length) && ++seen > 30) { slow = slow * 0.95 + dt * 1000 * 0.05; if (slow > 24 && step < 3) { step++; if (step === 1) world.lowShadow(); else { quality -= 0.13; size(); } slow = 16; seen = 0; } }
  }
  let busy = true, rw = 0;
  if (basic) { step = 1; world.lowShadow(); }
  // phones resize when the address bar slides away: redraw only for real changes
  addEventListener("resize", () => { if (innerWidth !== rw || Math.abs($("#stage").clientHeight - H) > 1) { rw = innerWidth; size(); } });
  size(); rw = W; p = target(journey.getBoundingClientRect(), closing.getBoundingClientRect());
  text(p); world.update(p, 0, cam, cam.aspect); r.render(world.scene, cam);
  root.classList.add("world-ready"); requestAnimationFrame(frame);
  marks.forEach((m, i) => m.addEventListener("click", (e) => { e.preventDefault(); const b = panels[i], q = i ? Math.min(0.97, (+b.dataset.from + +b.dataset.to) / 2) : 0; scrollTo({ top: journey.offsetTop + q * (journey.offsetHeight - innerHeight), behavior: "smooth" }); }));
  // build the rest while the visitor reads the first screen
  (async () => {
    for (const f of [...world.left().map((k) => () => world.need(k)), ...minis.map((m) => () => needMini(m))]) { await idle(); if (dead) return; f(); }
    busy = false;
  })();
  window.OmkaraWorld = { pending: () => busy, set: (v) => (forced = v), info: () => ({ ...r.info.render, quality, step, basic }) };
}
if (root.classList.contains("world-on")) start().catch((e) => { console.error(e); giveUp(); });
