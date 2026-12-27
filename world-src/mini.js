import { run, clamp, part, pinned } from "./run.js";
import { servicesDrive } from "./heroes.js";
import { closingScene } from "./closing.js";
import { take } from "./fleet.js";
import { growthScene, trucksAt } from "./growth.js";
import { liftScene } from "./lift.js";
import { officesScene } from "./network.js";
import { crewScene } from "./crew.js";

/* The moving scenes of the inner pages. Each one is found by an attribute on its canvas.
   Until a scene is ready, and wherever this script does not run, the still picture shows. */
const shift = (x, y) => (cam, w, h) => cam.setViewOffset(w, h, w * x, h * y, w, h);
const live = (el) => ({ first: () => el.classList.add("live"), lost: () => el.classList.remove("live") });

/* A pinned section with words beside the picture: the words change at the given places in the scroll. */
function story(el, make, marks, extra) {
  const sec = el.closest("section"), steps = [...sec.querySelectorAll("[data-step]")], bars = [...sec.querySelectorAll(".story-dots i")], ends = [0, ...marks, 1]; let at = 0;
  return run(el, function* () { const d = yield* make(), draw = d.update; return { ...d, update(p, cam, asp, dt) { const more = draw(p, cam, asp, dt), s = marks.filter((m) => p >= m).length; if (s !== at) { at = s; steps.forEach((x, i) => x.classList.toggle("on", i === s)); } bars.forEach((b, i) => b.style.setProperty("--k", part(p, ends[i], ends[i + 1]).toFixed(3))); extra?.(p); return more; } }; }, { ...live(el), watch: sec, near: "50% 0px", goal: pinned(sec), view: shift(-0.17, 0) });
}

const SCENES = {
  /* Services: the truck behind the pinned texts. Phones and small windows keep the still pictures. */
  async drive(el) {
    const seq = el.closest("[data-seq]");
    if (!seq.classList.contains("is-pinned")) await new Promise((go) => { const t = () => { if (seq.classList.contains("is-pinned")) { removeEventListener("resize", t); go(); } }; addEventListener("resize", t); setTimeout(t, 600); });
    return run(el, servicesDrive, { watch: seq, alpha: true, near: "150% 0px", goal: pinned(seq), view: shift(-0.19, -0.02), first: () => seq.classList.add("driving"), lost: () => seq.classList.remove("driving") });
  },
  /* About: one truck becomes 600. The number beside it is the number of trucks in the picture. */
  growth(el) {
    const sec = el.closest("section"), num = sec.querySelector("[data-grow-n]"), unit = sec.querySelector("[data-grow-unit]"); let shown = -1;
    return story(el, growthScene, [0.3, 0.74], (p) => { const n = trucksAt(p); if (n !== shown) { shown = n; num.textContent = n; unit.textContent = n === 1 ? "truck" : "trucks"; } });
  },
  /* ODC Projects: lifted, set down, chained, driven away. */
  lift: (el) => story(el, liftScene, [0.2, 0.42, 0.7]),
  /* Offices: the page sends "pick" (a branch name or "hq") and "point"; a click on a pin sends "choose" back. */
  async offices(el) {
    let d, s; const box = el.parentNode, page = box.closest(".finder"), card = page.querySelector("[data-card]"), list = page.querySelector(".finder-pick");
    // the free part of the map: below the header, beside the list, and not under the address card
    const room = () => { const b = el.getBoundingClientRect(), c = card.getBoundingClientRect(), low = parseFloat(getComputedStyle(card).bottom) || 24, bottom = b.height - low; return { w: b.width, h: b.height, left: Math.max(14, list.getBoundingClientRect().right - b.left + 14), top: 92, right: b.width - 14, bottom: b.height - 22, card: [c.left - b.left, bottom - card.offsetHeight, c.right - b.left, bottom] }; };
    const at = (e) => { const b = el.getBoundingClientRect(); return s ? d.near(e.clientX - b.left, e.clientY - b.top, b.width, b.height) : null; };
    el.addEventListener("pick", (e) => { el.dataset.on = e.detail; if (s) { d.pick(e.detail === "hq" ? null : e.detail); d.frame(room()); s.poke(); } });
    el.addEventListener("point", (e) => { if (s && d.point(e.detail)) s.poke(); });
    el.addEventListener("pointermove", (e) => { const n = at(e); el.style.cursor = n ? "pointer" : ""; if (s && d.point(n)) s.poke(); });
    el.addEventListener("click", (e) => { const n = at(e); if (n) el.dispatchEvent(new CustomEvent("choose", { detail: n })); });
    s = await run(el, function* () { return (d = yield* officesScene()); }, { near: "60% 0px", watch: box, goal: () => 0, view: (cam, w, h) => { cam.setViewOffset(w, h, 0, 0, w, h); d.frame(room(), true); }, first: () => box.classList.add("live"), lost: () => box.classList.remove("live") });
    if (el.dataset.on && el.dataset.on !== "hq") { d.pick(el.dataset.on); d.frame(room()); s.poke(); }
    s.map = d.report; return s;
  },
  /* Careers: the page sends "pick" with the number of the role; the first one starts by itself. */
  async crew(el) {
    let d, s, on = 1; el.addEventListener("pick", (e) => { on = e.detail; if (s) { d.pick(on); s.poke(); } });
    s = await run(el, function* () { return (d = yield* crewScene()); }, { ...live(el), near: "60% 0px", watch: el.parentNode, goal: () => 0, view: shift(-0.19, 0) });
    setTimeout(() => { d.pick(on); s.poke(); }, 500); return s;
  },
  /* "Let's move your cargo": the truck drives in and the camera comes closer with the scroll. */
  closing(el) {
    const sec = el.closest(".cta-day");
    return run(el, () => closingScene(take), { ...live(el), ease: 5.5, near: "200% 0px", goal: () => { const s = sec.getBoundingClientRect(); return clamp((innerHeight * 0.6 - s.top) / Math.max(innerHeight * 0.9, s.height - innerHeight * 0.4), 0, 1); }, view: (cam, w, h) => (innerWidth > 900 ? shift(-0.13, -0.02) : shift(0.04, 0.29))(cam, w, h) });
  },
};
const say = (window.OmkaraScene = {});
if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
  for (const [name, start] of Object.entries(SCENES)) document.querySelectorAll(`canvas[data-${name}]`).forEach((el) => start(el).then((s) => { say[name] = s; el.dispatchEvent(new Event("ready")); }, (e) => { console.error(e); el.classList.remove("live"); el.closest(".cta-day")?.classList.remove("pin"); el.closest("[data-seq]")?.classList.remove("driving"); }));
