/**
 * Omkara Transport — motion layer.
 *
 * Re-creates the scroll choreography of the new design (GSAP + ScrollTrigger
 * in the reference) with plain JavaScript, so the site needs no new
 * dependencies. Everything is opt-in through data attributes:
 *
 *   data-split          word-by-word line reveal (headings)
 *   data-fade           fade + rise on entry (optional data-delay="0.2")
 *   data-reveal         image clip reveal; child [data-zoom] settles from 1.3x
 *   data-parallax="n"   vertical parallax, n = speed (0.1 – 0.3)
 *   data-depth="n"      hero layer depth (scrubbed with the hero)
 *   data-words          statement whose words darken as you scroll
 *   data-light          list item that lights up while centred
 *   data-count          number counts up on entry
 *   data-curve          section-top curve that flattens on arrival
 *   data-marquee="a,b"  horizontal drift between a% and b% while in view
 *                       (held at a% on phones); its words lean with scroll speed
 *   data-sun            sunrise that climbs as the section arrives
 *   data-seq            pinned sequence (desktop): children [data-seq-item]
 *   data-hscroll        pinned horizontal track (desktop)
 *   data-lane/-truck    map lanes draw, then trucks run along them
 *
 * Without attributes: .mag buttons lean to the mouse; with a mouse the hero
 * scene shifts by depth, cards (.office, .member, .dir-branch) carry a glow
 * under the pointer and photos (.gal-link, .hg-frame) tilt towards it; on
 * touch screens .pillar takes its hover look while centred.
 *
 * With prefers-reduced-motion everything is shown in its final state.
 */
(function (global) {
  "use strict";

  var MOTION = !global.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root = document.documentElement;
  var $$ = function (sel, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(sel));
  };
  var clamp = function (v, a, b) {
    return Math.max(a, Math.min(b, v));
  };
  var vh = global.innerHeight;
  // Phones: no scroll-linked movement (parallax, drifting ribbon), which stutters there.
  var phone = global.matchMedia("(max-width: 767px)");
  var desktop = function () {
    return global.matchMedia("(min-width: 1024px)").matches;
  };

  /* ---------- Split headings into words ---------- */
  function srText(words) {
    var tmp = document.createElement("span");
    tmp.className = "sr-only";
    tmp.textContent = words.join(" ");
    return tmp.outerHTML;
  }

  function split() {
    $$("[data-split]").forEach(function (el) {
      if (el.dataset.splitDone) return;
      var base = parseFloat(el.dataset.delay || 0);
      var words = el.textContent.trim().split(/\s+/);
      // Screen readers ignore aria-label on a plain span, so keep the real
      // text in a visually hidden copy and hide only the animated words.
      el.innerHTML =
        srText(words) +
        words
          .map(function (w, i) {
            return '<span class="w" aria-hidden="true"><span class="wi" style="--i:' + i + ";--d:" + base + 's">' + w + "</span></span>";
          })
          .join(" ");
      el.dataset.splitDone = "1";
    });
  }

  /* ---------- Reveal on entry ---------- */
  function reveals() {
    var targets = $$("[data-split],[data-fade],[data-reveal],[data-count],[data-draw]");
    targets.forEach(function (el) {
      if (el.dataset.delay && !el.hasAttribute("data-split")) el.style.setProperty("--d", el.dataset.delay + "s");
    });
    if (!MOTION || !("IntersectionObserver" in global)) {
      targets.forEach(function (el) {
        el.classList.add("in");
      });
      return;
    }
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          var el = e.target;
          el.classList.add("in");
          if (el.hasAttribute("data-count")) countUp(el);
          if (el.hasAttribute("data-draw")) drawLanes(el);
          io.unobserve(el);
        });
      },
      { rootMargin: "0px 0px -10% 0px" }
    );
    targets.forEach(function (el) {
      io.observe(el);
    });
  }

  function countUp(el) {
    var to = parseFloat(el.dataset.count);
    var t0 = performance.now();
    var dur = 1400;
    (function step(t) {
      var k = clamp((t - t0) / dur, 0, 1);
      var e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(to * e);
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }

  /* ---------- Map lanes + moving trucks ---------- */
  function drawLanes(scope) {
    $$("[data-lane]", scope).forEach(function (p, i) {
      var L = p.getTotalLength();
      p.style.strokeDasharray = L;
      p.style.strokeDashoffset = L;
      p.getBoundingClientRect();
      p.style.transition = "stroke-dashoffset 1.1s cubic-bezier(.65,0,.35,1) " + i * 0.04 + "s";
      p.style.strokeDashoffset = 0;
      setTimeout(function () {
        p.style.strokeDasharray = "";
        p.style.transition = "";
      }, 1200 + i * 40);
    });
  }

  function trucks() {
    var maps = $$("[data-draw]");
    if (!maps.length) return;
    maps.forEach(function (map) {
      var lanes = $$("[data-lane]", map);
      var dots = $$("[data-truck]", map);
      if (!lanes.length) return;
      var lens = lanes.map(function (p) {
        return p.getTotalLength();
      });
      var live = false;
      var t0 = performance.now();
      function tick() {
        if (!live) return;
        var t = (performance.now() - t0) / 1000;
        dots.forEach(function (c, i) {
          var p = lanes[i];
          if (!p) return;
          var k = (t / (4 + (i % 5)) + i * 0.13) % 1;
          var u = k < 0.5 ? k * 2 : 2 - k * 2;
          var pt = p.getPointAtLength(u * lens[i]);
          c.setAttribute("cx", pt.x);
          c.setAttribute("cy", pt.y);
        });
        requestAnimationFrame(tick);
      }
      if (!MOTION) {
        dots.forEach(function (c, i) {
          var pt = lanes[i].getPointAtLength(lens[i] * 0.55);
          c.setAttribute("cx", pt.x);
          c.setAttribute("cy", pt.y);
        });
        return;
      }
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          var was = live;
          live = e.isIntersecting;
          if (live && !was) requestAnimationFrame(tick);
        });
      }).observe(map);
    });
  }

  /* ---------- Scroll-scrubbed effects ---------- */
  var scrubbers = [];
  var hdr, railFill, railDot;
  var lastY = 0, scrollDy = 0;
  // A mouse or trackpad (not a touch screen): pointer effects and hover looks.
  var hoverable = global.matchMedia("(hover: hover) and (pointer: fine)");

  // progress of el through the viewport: 0 when its top meets `start`
  // (fraction of vh), 1 when its top meets `end`.
  function topProgress(rect, start, end) {
    return clamp((vh * start - rect.top) / (vh * (start - end)), 0, 1);
  }

  // Hero layers: scrolling lifts them by depth; with a mouse they also shift
  // sideways by depth (see pointerFx), each widened a touch so the shift
  // never uncovers a layer's edge.
  var heroLayers = [], heroP = 0;
  var ptr = { on: false, x: 0, tx: 0, running: false };
  function paintHero() {
    for (var i = 0; i < heroLayers.length; i++) {
      var g = heroLayers[i];
      var d = parseFloat(g.dataset.depth);
      var y = (-d * 260 * heroP).toFixed(1);
      if (ptr.on) {
        var s = 1 + (d * 48) / 1920;
        var x = -d * 24 * ptr.x + 960 * (1 - s);
        g.style.transform = "translate(" + x.toFixed(1) + "px," + y + "px) scale(" + s.toFixed(4) + ",1)";
      } else {
        g.style.transform = "translate(0px," + y + "px)";
      }
    }
  }

  function buildScrubbers() {
    scrubbers = [];

    // Hero: layered depth, rig drive-off, copy lift
    var heroEl = document.querySelector(".hero");
    if (heroEl && MOTION) {
      heroLayers = $$("[data-depth]", heroEl);
      var rigS = heroEl.querySelector("#heroRigS");
      var copy = heroEl.querySelector(".hero-copy");
      scrubbers.push(function () {
        var r = heroEl.getBoundingClientRect();
        if (r.bottom < 0) return;
        heroP = clamp(-r.top / r.height, 0, 1);
        var p = heroP;
        paintHero();
        if (rigS) rigS.style.transform = "translate(" + (420 * p).toFixed(1) + "px,0px)";
        if (copy) {
          var q = clamp(p / 0.7, 0, 1);
          copy.style.transform = "translateY(" + (-140 * q).toFixed(1) + "px)";
          copy.style.opacity = (1 - q).toFixed(3);
        }
      });
    }

    if (!MOTION) return;

    // Parallax images (off on phones; css/style.css fits the photo instead)
    $$("[data-parallax]").forEach(function (el) {
      var speed = parseFloat(el.dataset.parallax) || 0.15;
      var box = el.parentElement;
      // <picture> has no box of its own (display: contents): measure its parent.
      if (box.tagName === "PICTURE") box = box.parentElement;
      scrubbers.push(function () {
        if (phone.matches) {
          if (el.style.transform) el.style.transform = "";
          return;
        }
        var r = box.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        var off = (r.top + r.height / 2 - vh / 2) * -speed;
        el.style.transform = "translate3d(0," + off.toFixed(1) + "px,0)";
      });
    });

    // Ribbon rows that drift with scroll (held still at their start on phones).
    // The words also lean into the drift with scroll speed (--lean, eased
    // back to upright by CSS once scrolling stops).
    $$("[data-marquee]").forEach(function (el) {
      var ab = el.dataset.marquee.split(",").map(parseFloat);
      var sec = el.closest("section") || el.parentElement;
      var still = "translate3d(" + ab[0] + "%,0,0)";
      var way = ab[1] < ab[0] ? 1 : -1;
      var lean = 0, upright;
      function setLean(v) {
        if (v === lean) return;
        lean = v;
        el.style.setProperty("--lean", v + "deg");
      }
      scrubbers.push(function () {
        if (phone.matches) {
          if (el.style.transform !== still) el.style.transform = still;
          setLean(0);
          return;
        }
        var r = sec.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var p = clamp((vh - r.top) / (vh + r.height), 0, 1);
        el.style.transform = "translate3d(" + (ab[0] + (ab[1] - ab[0]) * p).toFixed(2) + "%,0,0)";
        setLean(Math.round(clamp(scrollDy * 0.12 * way, -9, 9)));
        clearTimeout(upright);
        upright = setTimeout(function () { setLean(0); }, 120);
      });
    });

    // Curves that flatten as their section arrives (redrawn only when the shape changes)
    $$("[data-curve]").forEach(function (path) {
      var sec = path.closest("section");
      var last = "";
      scrubbers.push(function () {
        var r = sec.getBoundingClientRect();
        if (r.top > vh || r.top < -vh) return;
        var c = Math.round(140 * topProgress(r, 1, 0.25));
        if (c === last) return;
        last = c;
        path.setAttribute("d", "M0 140 C 360 " + c + " 1080 " + c + " 1440 140 Z");
      });
    });

    // Statement words darken one by one (touched only when the count changes)
    $$("[data-words]").forEach(function (el) {
      var words = el.textContent.trim().split(/\s+/);
      el.innerHTML =
        srText(words) +
        words
          .map(function (w) {
            return '<span class="sw" aria-hidden="true">' + w + "</span>";
          })
          .join(" ");
      var spans = $$(".sw", el);
      var n = spans.length;
      var shown = -1;
      scrubbers.push(function () {
        var r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var start = vh * 0.82, end = vh * 0.42;
        var p = clamp((start - r.top) / (start - end + r.height * 0.6), 0, 1);
        var lit = Math.round(p * n);
        if (lit === shown) return;
        shown = lit;
        spans.forEach(function (s, i) {
          s.classList.toggle("lit", i < lit);
        });
      });
    });

    // Lines that light up while centred
    $$("[data-light]").forEach(function (el) {
      scrubbers.push(function () {
        var r = el.getBoundingClientRect();
        var mid = r.top + r.height / 2;
        el.classList.toggle("on", mid > vh * 0.3 && mid < vh * 0.7);
      });
    });

    // Touch screens have no hover: pillars take their hover
    // look while they sit in the middle of the screen.
    $$(".pillar").forEach(function (el) {
      scrubbers.push(function () {
        var on = false;
        if (!hoverable.matches) {
          var r = el.getBoundingClientRect();
          var mid = r.top + r.height / 2;
          on = mid > vh * 0.3 && mid < vh * 0.7;
        }
        if (el.classList.contains("is-on") !== on) el.classList.toggle("is-on", on);
      });
    });

    // Sunrise
    $$("[data-sun]").forEach(function (g) {
      var sec = g.closest("section");
      scrubbers.push(function () {
        var r = sec.getBoundingClientRect();
        if (r.top > vh || r.bottom < 0) return;
        var p = topProgress(r, 1, 0);
        g.style.transform = "translate(0px," + (260 * (1 - p)).toFixed(1) + "px)";
      });
    });

    // Pinned sequence (desktop): progress picks the active item
    $$("[data-seq]").forEach(function (sec) {
      var items = $$("[data-seq-item]", sec);
      var dots = $$("[data-seq-go]", sec);
      var cur = -1;
      function set(i) {
        if (i === cur) return;
        cur = i;
        items.forEach(function (it, k) {
          it.classList.toggle("on", k === i);
          it.classList.toggle("past", k < i);
        });
        dots.forEach(function (d, k) {
          d.classList.toggle("on", k === i);
          d.classList.toggle("past", k < i);
          d.setAttribute("aria-current", k === i ? "step" : "false");
        });
      }
      set(0);
      dots.forEach(function (d, k) {
        d.addEventListener("click", function () {
          if (!sec.classList.contains("is-pinned")) {
            items[k].scrollIntoView({ behavior: "smooth", block: "start" });
            return;
          }
          jump(k, "smooth");
        });
      });
      function jump(k, how) {
        var top = sec.getBoundingClientRect().top + global.scrollY;
        var span = sec.offsetHeight - vh;
        global.scrollTo({ top: top + (span * (k + 0.5)) / items.length, behavior: how });
      }
      // A link such as services.html#other-services opens at that service. When pinned,
      // the items share one place on the page, so the names are taken off the items and
      // the jump is made here; otherwise the browser's own jump would scroll past.
      var names = items.map(function (it) { var n = it.id; it.removeAttribute("id"); return n; });
      function fromAddress() {
        var k = global.location.hash ? names.indexOf(global.location.hash.slice(1)) : -1;
        if (k < 0) return;
        if (sec.classList.contains("is-pinned")) jump(k, "instant");
        else items[k].scrollIntoView({ behavior: "instant", block: "start" });
      }
      global.addEventListener("load", function () { setTimeout(fromAddress, 60); });
      global.addEventListener("hashchange", fromAddress);
      scrubbers.push(function () {
        if (!sec.classList.contains("is-pinned")) return;
        var r = sec.getBoundingClientRect();
        var span = r.height - vh;
        var p = clamp(-r.top / span, 0, 0.9999);
        set(Math.floor(p * items.length));
      });
    });

    // Pinned horizontal track (desktop)
    $$("[data-hscroll]").forEach(function (sec) {
      var track = sec.querySelector("[data-hscroll-track]");
      if (!track) return;
      scrubbers.push(function () {
        if (!sec.classList.contains("is-pinned")) {
          track.style.transform = "";
          return;
        }
        var r = sec.getBoundingClientRect();
        var span = r.height - vh;
        var p = clamp(-r.top / span, 0, 1);
        var dist = Math.max(0, track.scrollWidth - global.innerWidth);
        track.style.transform = "translate3d(" + (-dist * p).toFixed(1) + "px,0,0)";
      });
    });
  }

  function layoutPins() {
    var pin = MOTION && desktop();
    $$("[data-seq]").forEach(function (sec) {
      sec.classList.toggle("is-pinned", pin);
    });
    $$("[data-hscroll]").forEach(function (sec) {
      var track = sec.querySelector("[data-hscroll-track]");
      sec.classList.toggle("is-pinned", pin);
      if (pin && track) {
        var dist = Math.max(0, track.scrollWidth - global.innerWidth);
        sec.style.height = vh + dist + "px";
      } else {
        sec.style.height = "";
      }
    });
  }

  function onScroll() {
    var y = global.scrollY;
    if (hdr) {
      var menuOpen = root.classList.contains("menu-open");
      hdr.classList.toggle("solid", y > 80);
      hdr.classList.toggle("hide", MOTION && y > lastY && y > 500 && !menuOpen && !hdr.contains(document.activeElement));
    }
    scrollDy = y - lastY;
    lastY = y;
    if (railFill) {
      var max = document.documentElement.scrollHeight - vh;
      var p = max > 0 ? clamp(y / max, 0, 1) * 100 : 0;
      railFill.style.height = p + "%";
      railDot.style.top = p + "%";
    }
    for (var i = 0; i < scrubbers.length; i++) scrubbers[i]();
  }

  var ticking = false;
  function requestTick() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      onScroll();
    });
  }

  /* ---------- Magnetic buttons (mouse only; one update per frame) ---------- */
  function magnets() {
    if (!MOTION || !hoverable.matches) return;
    $$(".mag").forEach(function (b) {
      var x = 0, y = 0, queued = false;
      function apply() {
        queued = false;
        b.style.transform = "translate(" + x * 0.25 + "px," + y * 0.35 + "px)";
      }
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        x = e.clientX - r.left - r.width / 2;
        y = e.clientY - r.top - r.height / 2;
        if (!queued) {
          queued = true;
          global.requestAnimationFrame(apply);
        }
      });
      b.addEventListener("mouseleave", function () {
        x = y = 0;
        if (!queued) {
          queued = true;
          global.requestAnimationFrame(function () {
            queued = false;
            b.style.transform = "";
          });
        }
      });
    });
  }

  /* ---------- Mouse effects: hero depth, card spotlight, photo tilt ---------- */
  // Each listener only records the pointer; the work happens at most once a frame.
  function onFrame(fn) {
    var queued = false;
    return function () {
      if (queued) return;
      queued = true;
      global.requestAnimationFrame(function () {
        queued = false;
        fn();
      });
    };
  }

  function pointerFx() {
    if (!MOTION || !hoverable.matches) return;

    // Hero: the night scene's layers shift sideways with the mouse, nearer
    // layers further, easing towards the pointer.
    var heroEl = document.querySelector(".hero");
    if (heroEl && heroEl.querySelector("[data-depth]")) {
      ptr.on = true;
      var step = function () {
        ptr.x += (ptr.tx - ptr.x) * 0.08;
        if (Math.abs(ptr.tx - ptr.x) < 0.002) ptr.x = ptr.tx;
        paintHero();
        if (ptr.x !== ptr.tx) global.requestAnimationFrame(step);
        else ptr.running = false;
      };
      var aim = function (tx) {
        ptr.tx = tx;
        if (!ptr.running && ptr.x !== tx) {
          ptr.running = true;
          global.requestAnimationFrame(step);
        }
      };
      heroEl.addEventListener("pointermove", function (e) {
        if (e.pointerType === "mouse") aim(clamp((e.clientX / global.innerWidth - 0.5) * 2, -1, 1));
      });
      heroEl.addEventListener("pointerleave", function () {
        aim(0);
      });
    }

    // Cards get a soft glow that follows the mouse; photos tilt a few degrees
    // towards it. One listener for the page, so cards and photos added later
    // (galleries are built by init.js) are covered too.
    root.classList.add("fx-pointer");
    var card = null, photo = null, lastPhoto = null;
    var mx = 0, my = 0, rx = 0, ry = 0;
    var paint = onFrame(function () {
      if (card) {
        card.style.setProperty("--mx", mx + "px");
        card.style.setProperty("--my", my + "px");
      }
      if (lastPhoto && lastPhoto !== photo) lastPhoto.style.transform = "";
      if (photo) photo.style.transform = "perspective(900px) rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg)";
      lastPhoto = photo;
    });
    document.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse" || !e.target.closest) return;
      card = e.target.closest(".office, .member, .dir-branch");
      photo = e.target.closest(".gal-link, .hg-frame");
      if (card) {
        var c = card.getBoundingClientRect();
        mx = Math.round(e.clientX - c.left);
        my = Math.round(e.clientY - c.top);
      }
      if (photo) {
        var p = photo.getBoundingClientRect();
        ry = ((e.clientX - p.left) / p.width - 0.5) * 8;
        rx = (0.5 - (e.clientY - p.top) / p.height) * 6;
      }
      if (card || photo || lastPhoto) paint();
    }, { passive: true });
    // Mouse left the window: let go of the photo.
    root.addEventListener("pointerleave", function () {
      card = photo = null;
      paint();
    });
  }

  /* ---------- Rail label follows the section in view ---------- */
  function railLabel() {
    var lab = document.getElementById("railLab");
    var secs = $$("[data-label]");
    if (!lab || !secs.length || !("IntersectionObserver" in global)) return;
    var io = new IntersectionObserver(
      function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) lab.textContent = e.target.dataset.label;
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    secs.forEach(function (s) {
      io.observe(s);
    });
  }

  function init() {
    api.started = true;
    // The early script in <head> adds "motion" before the first paint, so
    // content never flashes. If this script arrived after its safety timeout,
    // the page is already showing everything: keep it still.
    if (root.classList.contains("motion-off")) MOTION = false;
    api.enabled = MOTION;
    if (MOTION) root.classList.add("motion");
    else root.classList.remove("motion");
    hdr = document.getElementById("hdr");
    railFill = document.getElementById("railFill");
    railDot = document.getElementById("railDot");
    split();
    reveals();
    trucks();
    magnets();
    pointerFx();
    railLabel();
    layoutPins();
    buildScrubbers();
    onScroll();
    // Fonts and images change layout; recompute once they settle.
    global.addEventListener("load", function () {
      vh = global.innerHeight;
      layoutPins();
      onScroll();
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        layoutPins();
        onScroll();
      });
    }
    global.addEventListener("scroll", requestTick, { passive: true });
    var rT;
    global.addEventListener("resize", function () {
      clearTimeout(rT);
      rT = setTimeout(function () {
        vh = global.innerHeight;
        layoutPins();
        onScroll();
      }, 120);
    });
    requestAnimationFrame(function () {
      root.classList.add("loaded");
    });
  }

  var api = { init: init, enabled: MOTION, started: false };
  global.OmkaraMotion = api;
})(window);
