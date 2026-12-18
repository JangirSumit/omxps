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
 *   data-sun            sunrise that climbs as the section arrives
 *   data-seq            pinned sequence (desktop): children [data-seq-item]
 *   data-hscroll        pinned horizontal track (desktop)
 *   data-lane/-truck    map lanes draw, then trucks run along them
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
    var dur = 2000;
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
      p.style.transition = "stroke-dashoffset 1.6s cubic-bezier(.65,0,.35,1) " + i * 0.04 + "s";
      p.style.strokeDashoffset = 0;
      setTimeout(function () {
        p.style.strokeDasharray = "";
        p.style.transition = "";
      }, 1700 + i * 40);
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
  var lastY = 0;

  // progress of el through the viewport: 0 when its top meets `start`
  // (fraction of vh), 1 when its top meets `end`.
  function topProgress(rect, start, end) {
    return clamp((vh * start - rect.top) / (vh * (start - end)), 0, 1);
  }

  function buildScrubbers() {
    scrubbers = [];

    // Hero: layered depth, rig drive-off, copy lift
    var heroEl = document.querySelector(".hero");
    if (heroEl && MOTION) {
      var layers = $$("[data-depth]", heroEl);
      var rigS = heroEl.querySelector("#heroRigS");
      var copy = heroEl.querySelector(".hero-copy");
      scrubbers.push(function () {
        var r = heroEl.getBoundingClientRect();
        if (r.bottom < 0) return;
        var p = clamp(-r.top / r.height, 0, 1);
        layers.forEach(function (g) {
          g.style.transform = "translate(0px," + (-parseFloat(g.dataset.depth) * 260 * p).toFixed(1) + "px)";
        });
        if (rigS) rigS.style.transform = "translate(" + (420 * p).toFixed(1) + "px,0px)";
        if (copy) {
          var q = clamp(p / 0.7, 0, 1);
          copy.style.transform = "translateY(" + (-140 * q).toFixed(1) + "px)";
          copy.style.opacity = (1 - q).toFixed(3);
        }
      });
    }

    if (!MOTION) return;

    // Parallax images
    $$("[data-parallax]").forEach(function (el) {
      var speed = parseFloat(el.dataset.parallax) || 0.15;
      var box = el.parentElement;
      scrubbers.push(function () {
        var r = box.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        var off = (r.top + r.height / 2 - vh / 2) * -speed;
        el.style.transform = "translate3d(0," + off.toFixed(1) + "px,0)";
      });
    });

    // Marquee rows that drift with scroll
    $$("[data-marquee]").forEach(function (el) {
      var ab = el.dataset.marquee.split(",").map(parseFloat);
      var sec = el.closest("section") || el.parentElement;
      scrubbers.push(function () {
        var r = sec.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var p = clamp((vh - r.top) / (vh + r.height), 0, 1);
        el.style.transform = "translate3d(" + (ab[0] + (ab[1] - ab[0]) * p).toFixed(2) + "%,0,0)";
      });
    });

    // Curves that flatten as their section arrives
    $$("[data-curve]").forEach(function (path) {
      var sec = path.closest("section");
      scrubbers.push(function () {
        var r = sec.getBoundingClientRect();
        if (r.top > vh || r.top < -vh) return;
        var p = topProgress(r, 1, 0.25);
        var c = (140 * p).toFixed(1);
        path.setAttribute("d", "M0 140 C 360 " + c + " 1080 " + c + " 1440 140 Z");
      });
    });

    // Statement words darken one by one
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
      scrubbers.push(function () {
        var r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var start = vh * 0.82, end = vh * 0.42;
        var p = clamp((start - r.top) / (start - end + r.height * 0.6), 0, 1);
        var lit = Math.round(p * n);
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
          var top = sec.getBoundingClientRect().top + global.scrollY;
          var span = sec.offsetHeight - vh;
          global.scrollTo({ top: top + (span * (k + 0.5)) / items.length, behavior: "smooth" });
        });
      });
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

  /* ---------- Magnetic buttons ---------- */
  function magnets() {
    if (!MOTION || !global.matchMedia("(hover: hover)").matches) return;
    $$(".mag").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2;
        var y = e.clientY - r.top - r.height / 2;
        b.style.transform = "translate(" + x * 0.25 + "px," + y * 0.35 + "px)";
      });
      b.addEventListener("mouseleave", function () {
        b.style.transform = "";
      });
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
    if (MOTION) root.classList.add("motion");
    hdr = document.getElementById("hdr");
    railFill = document.getElementById("railFill");
    railDot = document.getElementById("railDot");
    split();
    reveals();
    trucks();
    magnets();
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

  global.OmkaraMotion = { init: init, enabled: MOTION };
})(window);
