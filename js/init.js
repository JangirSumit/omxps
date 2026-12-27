/**
 * Omkara Transport — site shell and shared content.
 *
 * Renders the shared header, full-screen menu, journey rail, footer,
 * membership block and closing call-to-action into each page, builds the
 * photo galleries, and wires the lightbox, enquiry form and branch finder.
 * Animations live in js/motion.js; the moving miniatures in js/world.js (home
 * page) and js/mini.js (inner pages), both built from world-src/.
 */
var NAV_LINKS = [
  { href: "index.html", label: "Home", page: "home" },
  { href: "services.html", label: "Services", page: "services" },
  { href: "gallery.html", label: "Gallery", page: "gallery" },
  { href: "offices.html", label: "Our Offices", page: "offices" },
  { href: "about.html", label: "About Us", page: "about" },
  { href: "track.html", label: "Track", page: "track" },
  { href: "contact.html", label: "Contact Us", page: "contact" },
];

/* Footer-only links. */
var FOOTER_LINKS = [{ href: "careers.html", label: "Careers" }];

/* Contact details used by the quick-contact buttons and the enquiry form.
   whatsapp: number in international format, digits only (no + or spaces). */
var CONTACT = {
  phone: "+919350154841",
  phoneLabel: "+91-9350154841",
  whatsapp: "919350154841",
  whatsappGreeting: "Hello Omkara Transport, I would like a freight quote.",
  instagram: "https://www.instagram.com/omkaratransport/",
  instagramHandle: "@omkaratransport",
};

/* Text used in the shared parts of every page. */
var STRINGS = {
  skip: "Skip to content",
  home: "Omkara Transport home",
  openMenu: "Open menu",
  closeMenu: "Close menu",
  tagline: "The Professional Carriers with Personal Care",
  footAbout: "About Us",
  footAbout1: "IBA-approved transporters (Code DLO-1879) since 1999, with our head office in Delhi and 22 branches across India's major cities and ports.",
  footAbout2: "Truckload freight, heavy lift, over dimension cargo and port container movements on trailers, trucks, LCVs and containerized vehicles.",
  footConnect: "Connect",
  footHq: "Headquarters",
  phoneShort: "Ph.",
  website: "Website",
  email: "Email",
  iba: "IBA Approved, Code DLO-1879",
  privacy: "Privacy Policy",
  developedBy: "Developed by",
  associations: "Associations",
  membership: "Our Membership",
  ctaLabel: "Get in touch",
  cta1: "Let's move",
  cta2: "your cargo.",
  ctaP: "Send us your next road freight enquiry and compare our rates. We are confident you will find them competitive.",
  quick: "Quick contact",
  call: "Call",
  newTab: " (opens in a new tab)",
  greeting: CONTACT.whatsappGreeting,
  greetingTrack: "Hello Omkara Transport, I would like a status update on my consignment. LR/GR number: ",
  viewer: "Image viewer",
  closeViewer: "Close image viewer",
  prevImage: "Previous image",
  nextImage: "Next image",
  pauseClip: "Pause the road clip",
  playClip: "Play the road clip",
  sending: "Sending…",
  enquiryNoun: "enquiry",
  sendEnquiry: "Send enquiry",
  enquirySent: "Your enquiry has reached our head office and our team will contact you shortly.",
  msgEmailApp: function (name, noun, to, call) {
    return `Thank you, ${name}. Your email app should now open with the ${noun} ready to send to <a href="mailto:${to}">${to}</a>. If it does not, please call ${call} or use WhatsApp.`;
  },
  msgSent: function (name, sent, call) {
    return `Thank you, ${name}. ${sent} For anything urgent, call ${call}.`;
  },
  msgFailed: function (noun, wa, mail, to, call) {
    return `Sorry, the ${noun} could not be sent just now. Please <a href="${wa}" target="_blank" rel="noopener">send it on WhatsApp</a>, email <a href="${mail}">${to}</a> or call ${call}.`;
  },
  msgWhatsapp: function (name, noun, call) {
    return `Thank you, ${name}. WhatsApp should now open with your ${noun} ready to send. If it does not, please call ${call}.`;
  },
};

function t(key) {
  var v = STRINGS[key];
  return typeof v === "function" ? v.apply(null, Array.prototype.slice.call(arguments, 1)) : v;
}

/* Enquiry form delivery through Web3Forms (https://web3forms.com).
   Create a free access key for md@omkaratransport.com and paste it here.
   While this is empty the form falls back to opening the visitor's email app. */
var WEB3FORMS_ACCESS_KEY = "";

/* Google Analytics 4. Paste the Measurement ID (looks like "G-XXXXXXXXXX")
   from analytics.google.com > Admin > Data streams. While empty, nothing is
   loaded and no visitor data is collected. */
var GA4_MEASUREMENT_ID = "";

function initAnalytics() {
  if (!GA4_MEASUREMENT_ID) return;
  var s = document.createElement("script");
  s.async = true;
  s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA4_MEASUREMENT_ID);
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () {
    window.dataLayer.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", GA4_MEASUREMENT_ID);

  // The clicks that lead to business: calls, WhatsApp, email, quote buttons.
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    var href = a.getAttribute("href");
    var where = { link_text: a.textContent.trim().slice(0, 60), page: currentPage() };
    if (href.indexOf("tel:") === 0) track("click_call", where);
    else if (href.indexOf("https://wa.me/") === 0) track("click_whatsapp", where);
    else if (href.indexOf("mailto:") === 0) track("click_email", where);
    else if (href.indexOf("#enquiry") > -1) track("click_get_quote", where);
  });
}

function track(name, params) {
  if (window.gtag) window.gtag("event", name, params || {});
}

/* "27+ years": keeps the years-since counter current every January. */
function initYearsSince() {
  Array.prototype.forEach.call(document.querySelectorAll("[data-years-since]"), function (el) {
    var years = new Date().getFullYear() - parseInt(el.getAttribute("data-years-since"), 10);
    el.setAttribute("data-count", years);
    el.textContent = years;
  });
}

function whatsappLink(text) {
  return "https://wa.me/" + CONTACT.whatsapp + "?text=" + encodeURIComponent(text || CONTACT.whatsappGreeting);
}

var ARROW =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';
var ARROW_UP_RIGHT =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>';

/* Small DOM helpers (the site used to load jQuery just for these). */
function replaceWithHtml(selector, html) {
  var el = document.querySelector(selector);
  if (!el) return;
  el.insertAdjacentHTML("beforebegin", html);
  el.remove();
}

function appendHtml(selector, html) {
  var el = document.querySelector(selector);
  if (el) el.insertAdjacentHTML("beforeend", html);
}

/* Build the page as soon as this script runs. It is the last script in
   <body>, so the page is already parsed and there is no need to wait. */
function boot() {
  initAnalytics();
  initYearsSince();
  replaceWithHtml(".page-nav-bar", getNavBar());
  var footer = document.querySelector(".page-footer");
  if (footer) footer.innerHTML = getFooterBar();
  replaceWithHtml(".page-membership", getMembership());
  var cta = document.querySelector(".page-cta");
  if (cta) replaceWithHtml(".page-cta", getCallToAction(cta.getAttribute("data-cta")));
  appendHtml("body", getQuickContact());
  renderHomeScreenGallery();

  initMenu();
  initQuickContact();
  initLightbox();
  initGallery();
  initEnquiryForm();
  initMap();
  initTrackForm();
  initCareersForm();
  initWorld();
  initMiniatures();
  initCrew();
  initDaylight();
  initWhatsappLinks();
  initOffices();
  initJourney();
  initFleetNav();
  initVideo();
  initRoadClip();
  if (window.OmkaraMotion) window.OmkaraMotion.init();
  else {
    // No motion layer: show everything the <head> script had hidden.
    document.documentElement.classList.remove("motion");
    document.documentElement.classList.add("loaded");
  }
}

function currentPage() {
  return document.body.getAttribute("data-page") || "";
}

function getNavBar() {
  var page = currentPage();
  var links = NAV_LINKS.map(function (l) {
    var on = l.page === page;
    return `<a href="${l.href}"${on ? ' class="on" aria-current="page"' : ""}><span>${l.label}</span></a>`;
  }).join("");
  var menuLinks = NAV_LINKS.map(function (l, i) {
    var on = l.page === page;
    return `<a href="${l.href}" style="--i:${i}"${on ? ' aria-current="page"' : ""}><span class="disp">${l.label}</span>${ARROW}</a>`;
  }).join("");

  return `
  <a class="skip-link" href="#main">${t("skip")}</a>
  <header id="hdr" class="hdr">
    <div class="hdr-in">
      <a id="logo-container" href="index.html" class="logo-plate" aria-label="${t("home")}">
        <img src="./content/web/logo-omkara-header.png" alt="Omkara Transport Pvt. Ltd. — The Professional Carrier With Personal Care" width="330" height="106" />
      </a>
      <nav class="hnav" aria-label="Main">${links}</nav>
      <button type="button" class="burger" aria-expanded="false" aria-controls="nav-mobile" aria-label="${t("openMenu")}"><span></span><span></span></button>
    </div>
  </header>
  <div id="nav-mobile" class="menu" aria-hidden="true" inert>
    <nav aria-label="Menu" class="menu-in">${menuLinks}</nav>
    <div class="menu-foot">
      <p class="serif">${t("tagline")}</p>
      <p><a href="tel:+91-9350154841">+91-9350154841</a> · <a href="mailto:md@omkaratransport.com">md@omkaratransport.com</a> · <a href="${CONTACT.instagram}" target="_blank" rel="noopener">Instagram ${CONTACT.instagramHandle}<span class="sr-only">${t("newTab")}</span></a></p>
    </div>
  </div>
  <div class="rail" aria-hidden="true">
    <div class="rail-line"><span id="railFill"></span><i id="railDot"></i></div>
    <div class="rail-lab" id="railLab"></div>
  </div>`;
}

function getFooterBar() {
  var connect = NAV_LINKS.concat(FOOTER_LINKS).map(function (l) {
    return `<li><a href="${l.href}">${l.label}</a></li>`;
  }).join("");
  return `
  <div class="wrap"><p class="foot-tag serif">${t("tagline")}.</p></div>
  <div class="wrap foot-grid">
    <div class="foot-about">
      <a href="index.html" class="logo-plate big" aria-label="${t("home")}">
        <img src="./content/web/logo-omkara.png" alt="Omkara Transport Pvt. Ltd." width="687" height="381" loading="lazy" />
      </a>
      <h2 class="foot-h">${t("footAbout")}</h2>
      <p>${t("footAbout1")}</p>
      <p>${t("footAbout2")}</p>
    </div>
    <nav class="foot-col" aria-label="Footer">
      <h2 class="foot-h">${t("footConnect")}</h2>
      <ul>${connect}</ul>
    </nav>
    <div class="foot-col foot-hq">
      <h2 class="foot-h">${t("footHq")}</h2>
      <address>
        <b>Omkara Transport P Ltd</b><br />
        Head Office:-660, Sanjay Enclave,<br />Opp. G.T.K. Depot, G.T. Karnal Road, Delhi-33
      </address>
      <p class="foot-tel">
        ${t("phoneShort")} <a href="tel:+919350154841">+91-9350154841</a>
        <a href="tel:+919311310041">+91-9311310041</a>
        <a href="tel:+917678698709">+91-7678698709</a>
      </p>
      <p>${t("website")}: <a href="https://www.omkaratransport.com/" target="_blank" rel="noopener">www.omkaratransport.com</a><br />
      ${t("email")}: <a href="mailto:accounts@omkaratransport.com">accounts@omkaratransport.com</a><br />
      Instagram: <a href="${CONTACT.instagram}" target="_blank" rel="noopener">${CONTACT.instagramHandle}<span class="sr-only">${t("newTab")}</span></a></p>
    </div>
  </div>
  <div class="wrap foot-bot">
    <span>© ${new Date().getFullYear()} Omkara Transport Pvt. Ltd. · ${t("iba")} · <a href="privacy.html">${t("privacy")}</a></span>
    <span class="footer-copyright">${t("developedBy")} <a href="mailto:nancyjangid2001@gmail.com" title="Email Nancy Jangid">Nancy Jangid</a> · <a href="mailto:nancyjangid2001@gmail.com">nancyjangid2001@gmail.com</a></span>
  </div>`;
}

function getMembership() {
  var members = [
    { href: "https://aimtc.org/", img: "AIMTC LOGO.jpg", name: "ALL INDIA MOTOR TRANSPORT CONGRESS" },
    { href: "https://bgta.in/", img: "BGTA LOGO.jpg", name: "BOMBAY GOODS TRANSPORT ASSOCIATION" },
    // No website on record yet: shown as a card without a link.
    { href: "", img: "CGTA LOGO.jpg", name: "CHANDIGARH TRANSPORT ASSOCIATION" },
    { href: "", img: "DGTA LOGO.jpg", name: "DELHI GOODS TRANSPORT ASSOCIATION" },
  ];
  var cards = members
    .map(function (m, i) {
      var inner = `
          <span class="member-logo"><img src="./content/${m.img}" alt="${m.name} logo" width="200" height="200" loading="lazy" /></span>
          <span class="member-name">${m.name}</span>`;
      var card = m.href
        ? `<a href="${m.href}" target="_blank" rel="noopener" class="member">${inner}
          <span class="member-go">${ARROW_UP_RIGHT}</span>
        </a>`
        : `<div class="member member-static">${inner}</div>`;
      return `<li data-fade data-delay="${i * 0.08}">
        ${card}
      </li>`;
    })
    .join("");
  return `
  <section class="sec sec-sand members" data-label="${t("membership")}">
    <div class="wrap">
      <div class="sec-head">
        <p class="kicker" data-fade>${t("associations")}</p>
        <h2 class="h-lg"><span class="disp" data-split>${t("membership")}</span></h2>
      </div>
      <ul class="members-grid">${cards}</ul>
    </div>
  </section>`;
}

/* Closing section. kind: "" the moving miniature, "still" the same scene as a
   still picture (Track, Careers), "text" words and buttons only (Gallery). */
function getCallToAction(kind) {
  var words = `
      <h2 class="cta-h">
        <span class="disp" data-split>${t("cta1")}</span>
        <span class="serif" data-split data-delay="0.15">${t("cta2")}</span>
      </h2>
      <p class="cta-p" data-fade>${t("ctaP")}</p>
      <div class="cta-actions" data-fade data-delay="0.15">
        <a class="btn btn-red mag" href="tel:+919350154841"><span>Call +91-9350154841</span></a>
        <a class="btn btn-outline" href="mailto:md@omkaratransport.com">md@omkaratransport.com</a>
      </div>`;
  if (kind === "text") {
    return `<section class="sec sec-paper cta-text" data-label="${t("ctaLabel")}"><div class="wrap">${words}</div></section>`;
  }
  return `
  <section class="cta-day" data-day data-label="${t("ctaLabel")}">
    <div class="cta-stick">
    <picture class="day-pic"><source type="image/avif" media="(max-width: 600px)" srcset="./content/web/world/closing-phone.avif" /><source type="image/avif" srcset="./content/web/world/closing-wide.avif" /><source media="(max-width: 600px)" srcset="./content/web/world/closing-phone.jpg" /><img src="./content/web/world/closing-wide.jpg" alt="" width="1800" height="1013" loading="lazy" decoding="async" />${kind === "still" ? "" : '<canvas data-closing data-mini aria-hidden="true"></canvas>'}</picture>
    <div class="cta-in wrap">${words}</div>
    </div>
  </section>`;
}

/* Home. Laptops load the 3D world (js/world.js). Phones, tablets and devices
   without 3D get the same journey in pictures: each one glides a little with the
   scroll and gives way to the next, and nothing heavy is loaded. js/world.js
   calls back with "worldpics" if the graphics chip gives up. */
function initWorld() {
  var root = document.documentElement;
  var home = document.getElementById("home");
  if (!home) return;
  var started = false;
  function pictures() {
    if (started) return;
    started = true;
    root.classList.remove("world-on", "world-ready", "closing-ready");
    root.classList.add("world-pics");
    var stage = document.getElementById("stage");
    var pics = [stage.querySelector(".w-still")].concat(Array.prototype.slice.call(stage.querySelectorAll(".w-pic")));
    var texts = Array.prototype.slice.call(stage.querySelectorAll("[data-panel]"));
    var marks = Array.prototype.slice.call(stage.querySelectorAll(".w-marks a"));
    var n = pics.length;
    var asked = false;
    function clamp(v) { return Math.max(0, Math.min(1, v)); }
    function show(el, o, move) {
      var key = o.toFixed(3) + move;
      if (el.shown === key) return;
      el.shown = key;
      el.style.opacity = o;
      el.style.visibility = o ? "visible" : "hidden";
      el.style.transform = move;
    }
    function draw() {
      asked = false;
      var b = home.getBoundingClientRect();
      if (b.bottom < 0) return;
      var t = clamp(-b.top / Math.max(1, b.height - window.innerHeight)) * (n - 0.35);
      var on = Math.min(n - 1, Math.floor(t + 0.12));
      pics.forEach(function (el, i) {
        var o = i ? clamp((t - i + 0.22) / 0.3) : 1;
        // the next picture covers this one completely: no need to paint it
        if (t - i > 1.1) o = 0;
        show(el, o, "scale(" + (1.02 + 0.1 * clamp((t - i + 0.22) / 1.3)).toFixed(4) + ")");
        // fetch the next picture a little early
        if (i && t > i - 1.6 && !el.asked) { el.asked = true; el.querySelector("img").loading = "eager"; }
      });
      texts.forEach(function (el, i) {
        var o = (i ? clamp((t - i - 0.02) / 0.16) : 1) * (i < n - 1 ? clamp((i + 0.8 - t) / 0.16) : 1);
        show(el, o, "translateY(" + ((t - i < 0.4 ? 1 - o : o - 1) * 22).toFixed(1) + "px)");
        el.inert = o < 0.4;
      });
      marks.forEach(function (m, i) {
        m.classList.toggle("on", i === on);
        if (i === on) m.setAttribute("aria-current", "step"); else m.removeAttribute("aria-current");
      });
    }
    function ask() { if (!asked) { asked = true; requestAnimationFrame(draw); } }
    marks.forEach(function (m, i) {
      m.addEventListener("click", function (e) {
        e.preventDefault();
        var top = home.offsetTop + ((i ? i + 0.35 : 0) / (n - 0.35)) * (home.offsetHeight - window.innerHeight);
        window.scrollTo({ top: top, behavior: "smooth" });
      });
    });
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    draw();
  }
  window.addEventListener("worldpics", pictures);
  if (root.classList.contains("world-pics")) return pictures();
  if (!root.classList.contains("world-on")) return;
  if ((navigator.connection && navigator.connection.saveData) || !hasWebGL()) return pictures();
  var s = document.createElement("script");
  s.src = "js/world.js";
  s.async = true;
  s.onerror = pictures;
  document.body.appendChild(s);
}
function hasWebGL() {
  try {
    var gl = document.createElement("canvas").getContext("webgl2");
    var ext = gl && gl.getExtension("WEBGL_lose_context");
    if (ext) ext.loseContext();
    return !!gl;
  } catch (e) {
    return false;
  }
}

/* The miniatures of the inner pages: <canvas data-mini data-...>. js/mini.js is
   fetched only when the visitor gets near one, and only where it will be used:
   not on phones and small tablets, with reduced motion or data saving, or
   without 3D support. There the still pictures stay. html.live marks pages
   where the scenes may run, so sections can make room for them. */
function initMiniatures() {
  var root = document.documentElement;
  var all = document.querySelectorAll("canvas[data-mini]");
  if (!all.length || currentPage() === "home") return;
  var saver = navigator.connection && navigator.connection.saveData;
  root.classList.remove("live"); // set early by pages that open with a scene
  if (saver || !root.classList.contains("motion") || !window.matchMedia("(min-width: 901px) and (min-height: 560px)").matches || !("IntersectionObserver" in window)) return;
  if (!hasWebGL()) return;
  root.classList.add("live");
  var io = new IntersectionObserver(
    function (entries) {
      if (!entries.some(function (e) { return e.isIntersecting; })) return;
      io.disconnect();
      var s = document.createElement("script");
      s.src = "js/mini.js";
      s.async = true;
      s.onerror = function () { root.classList.remove("live"); };
      document.body.appendChild(s);
    },
    { rootMargin: "250% 0px" }
  );
  Array.prototype.forEach.call(all, function (c) {
    io.observe(c.closest("section") || c);
  });
}

/* ---------- Quick contact: WhatsApp everywhere, Call on phones ---------- */
var ICON_PHONE =
  '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z"/></svg>';

function initQuickContact() {
  var root = document.documentElement;
  var finder = document.querySelector(".finder");
  function update() {
    // Offices on wide screens: the address card with its Call button is in that corner first
    var from = finder && window.innerWidth > 900 ? finder.offsetHeight - window.innerHeight + 110 : 320;
    root.classList.toggle("qc-on", window.scrollY > Math.max(320, from));
  }
  update();
  window.addEventListener("scroll", update, { passive: true });
}

/* WhatsApp glyph (Simple Icons, CC0): recognised at a glance, unlike a plain bubble. */
var ICON_WHATSAPP =
  '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.304-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg>';

/* The ready-typed WhatsApp message follows the page, so the team knows
   what the visitor wants before they reply. */
function quickContactGreeting() {
  if (currentPage() === "track") {
    return t("greetingTrack");
  }
  return t("greeting");
}

function getQuickContact() {
  return `
  <div class="qc" role="complementary" aria-label="${t("quick")}">
    <a class="qc-btn qc-call" href="tel:${CONTACT.phone}">${ICON_PHONE}<span>${t("call")}</span></a>
    <a class="qc-btn qc-wa" href="${whatsappLink(quickContactGreeting())}" target="_blank" rel="noopener">${ICON_WHATSAPP}<span>WhatsApp<span class="sr-only">${t("newTab")}</span></span></a>
  </div>`;
}

/* ---------- Galleries ---------- */
/* The full-size originals are kept outside the website, in
   ../omxps-photo-originals/content/gallery. The site serves lighter copies from
   content/web/gallery (full size for the lightbox, thumb/ for the grid). */
function webImage(folder, file, thumb) {
  var name = file.replace(/\.[a-z]+$/i, ".jpg");
  return encodeURI(`./content/web/gallery/${folder}/${thumb ? "thumb/" : ""}${name}`);
}

/* Every site photo under content/ has a smaller .avif copy next to its .jpg.
   Browsers that support AVIF use it; the rest keep the JPG. */
function avifUrl(src) {
  return /^\.\/content\/.+\.jpe?g$/i.test(src) ? src.replace(/\.jpe?g$/i, ".avif") : "";
}

function picture(src, imgAttrs) {
  var avif = avifUrl(src);
  var img = `<img src="${src}" ${imgAttrs} />`;
  return avif ? `<picture><source type="image/avif" srcset="${avif}" />${img}</picture>` : img;
}

/* Home gallery: three of these photos, picked at random on each visit.
   [folder, file number, description] */
var HOME_PHOTOS = [
  ["Random", 8, "Front of a truck with the OMKARA name above the cab"],
  ["Random", 24, "OMKARA name and truck drawing painted on a white container"],
  ["Random", 7, "Hand-painted cab of a container truck"],
  ["ODC", 9, "Two silver pressure vessels standing on a yellow trailer deck"],
  ["ODC", 18, "Blue-grey vessel hanging from an overhead crane in lifting slings"],
  ["ODC", 13, "Orange truck with its load covered by a grey tarpaulin"],
  ["ODC", 12, "Orange truck with a tall load under a yellow tarpaulin"],
];

function renderHomeScreenGallery() {
  var target = document.querySelector(".home-screen-gallery");
  if (!target) return;
  var left = HOME_PHOTOS.slice();
  var html = "";
  for (var i = 1; i <= 3; i++) {
    var p = left.splice(Math.floor(Math.random() * left.length), 1)[0];
    var file = `${p[0]} (${p[1]}).jpg`;
    html += `
      <figure class="hg-item hg-${i}">
        <a href="${webImage(p[0], file, false)}" class="hg-frame" data-reveal data-lightbox="home" data-caption="${p[2]}">
          ${picture(webImage(p[0], file, true), `alt="${p[2]}" width="720" height="540" data-zoom loading="lazy" decoding="async"`)}
        </a>
      </figure>`;
  }
  target.insertAdjacentHTML("beforeend", html);
}

/* Gallery page: the buttons sort the photos into groups. Photos that stay
   glide to their new place, so you see where each one went. The old
   addresses gallery.html#ODC and #others open the matching group. */
function initGallery() {
  var grid = document.querySelector("[data-gallery]");
  if (!grid) return;
  var bar = document.querySelector(".gal-filter");
  var status = document.querySelector("[data-gal-status]");
  var items = Array.prototype.slice.call(grid.children);
  var buttons = Array.prototype.slice.call(bar.querySelectorAll("[data-show]"));
  var still = window.matchMedia("(prefers-reduced-motion: reduce)");
  bar.hidden = false;

  function pick(kind, quiet) {
    var glide = !quiet && !still.matches && grid.animate;
    var from = items.map(function (el) {
      return el.hidden || !glide ? null : el.getBoundingClientRect();
    });
    var shown = 0;
    items.forEach(function (el) {
      var k = el.dataset.kind;
      el.hidden = kind !== "all" && k !== "card" && k !== kind;
      if (!el.hidden && k !== "card") shown++;
    });
    buttons.forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.show === kind));
    });
    if (!quiet) status.textContent = shown + " photos shown";
    if (!glide) return;
    var to = items.map(function (el) {
      return el.hidden ? null : el.getBoundingClientRect();
    });
    items.forEach(function (el, i) {
      if (!to[i] || to[i].top > window.innerHeight + 200) return;
      var a = from[i];
      el.animate(
        a
          ? [{ transform: `translate(${a.left - to[i].left}px, ${a.top - to[i].top}px)` }, { transform: "none" }]
          : [{ transform: "scale(0.86)", opacity: 0 }, { transform: "none", opacity: 1 }],
        { duration: 520, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
      );
    });
  }
  bar.addEventListener("click", function (e) {
    var b = e.target.closest("[data-show]");
    if (b && b.getAttribute("aria-pressed") !== "true") pick(b.dataset.show);
  });
  function fromHash() {
    var kind = { "#ODC": "heavy", "#others": "trucks" }[location.hash];
    if (kind) pick(kind, true);
  }
  window.addEventListener("hashchange", fromHash);
  fromHash();
}

/* ---------- Full-screen menu ---------- */
function initMenu() {
  var root = document.documentElement;
  var btn = document.querySelector(".burger");
  var menu = document.getElementById("nav-mobile");
  if (!btn || !menu) return;
  function set(open) {
    root.classList.toggle("menu-open", open);
    menu.classList.toggle("open", open);
    menu.setAttribute("aria-hidden", String(!open));
    if (open) menu.removeAttribute("inert");
    else menu.setAttribute("inert", "");
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? t("closeMenu") : t("openMenu"));
    if (open) {
      var first = menu.querySelector("a");
      if (first) setTimeout(function () { first.focus(); }, 350);
    }
  }
  btn.addEventListener("click", function () {
    set(!menu.classList.contains("open"));
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && menu.classList.contains("open")) {
      set(false);
      btn.focus();
    }
  });
  window.addEventListener("resize", function () {
    if (window.innerWidth >= 1100 && menu.classList.contains("open")) set(false);
  });
}

/* ---------- Lightbox (replaces Materialize materialbox) ----------
   Arrows, arrow keys and swipes move between photos with a short slide, and
   the photos on either side load in advance. On touch screens, swipe left or
   right to change photo and swipe down to close. */
var AVIF_TEST = "data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADrbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAAAAAAAOcGl0bQAAAAAAAQAAAB5pbG9jAAAAAEQAAAEAAQAAAAEAAAETAAAAKAAAAChpaW5mAAAAAAABAAAAGmluZmUCAAAAAAEAAGF2MDFDb2xvcgAAAABqaXBycAAAAEtpcGNvAAAAFGlzcGUAAAAAAAAAAQAAAAEAAAAQcGl4aQAAAAADCAgIAAAADGF2MUOBAAwAAAAAE2NvbHJuY2x4AAEADQAGgAAAABdpcG1hAAAAAAAAAAEAAQQBAoMEAAAAMG1kYXQSAAoIGAAGiAhoNCAyGhlHh4Yhh5555oAAAJBAyRxhSytNj1FFTqSg";

function initLightbox() {
  var box = document.createElement("div");
  box.className = "lb";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-label", t("viewer"));
  box.hidden = true;
  box.innerHTML = `
    <button type="button" class="lb-btn lb-close" aria-label="${t("closeViewer")}">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
    </button>
    <button type="button" class="lb-btn lb-prev" aria-label="${t("prevImage")}"><span style="display:inline-flex;transform:rotate(180deg)">${ARROW}</span></button>
    <figure class="lb-fig"><img alt="" hidden draggable="false" /><figcaption></figcaption></figure>
    <button type="button" class="lb-btn lb-next" aria-label="${t("nextImage")}">${ARROW}</button>`;
  document.body.appendChild(box);

  var img = box.querySelector("img");
  var cap = box.querySelector("figcaption");
  var still = window.matchMedia("(prefers-reduced-motion: reduce)");
  var list = [];
  var idx = 0;
  var opener = null;
  var token = 0; // the latest photo asked for; older loads are ignored
  var closeT = null;

  /* Loading: use the .avif copy when the browser can show it, and fall back
     to the JPG if a copy is missing. Each photo is fetched once. */
  var avifOk = new Promise(function (resolve) {
    var probe = new Image();
    probe.onload = function () {
      resolve(probe.width === 1);
    };
    probe.onerror = function () {
      resolve(false);
    };
    probe.src = AVIF_TEST;
  });
  function load(url) {
    return new Promise(function (resolve, reject) {
      var im = new Image();
      im.onload = function () {
        resolve(url);
      };
      im.onerror = reject;
      im.src = url;
    });
  }
  var cache = {};
  function fetchPhoto(href) {
    if (!cache[href]) {
      cache[href] = avifOk
        .then(function (ok) {
          var avif = ok && avifUrl(href);
          return avif ? load(avif).catch(function () { return load(href); }) : load(href);
        })
        .catch(function () {
          return href;
        });
    }
    return cache[href];
  }
  function hrefAt(i) {
    return list[(i + list.length) % list.length].getAttribute("href");
  }
  function setImg(transform, opacity, transition) {
    img.style.transition = transition || "";
    img.style.transform = transform || "";
    img.style.opacity = opacity === undefined ? "" : String(opacity);
  }

  /* dir: 1 = next (comes in from the right), -1 = previous, 0 = no slide.
     fromX: how far a swipe had already moved the photo. */
  function show(i, dir, fromX) {
    if (still.matches) dir = 0;
    idx = (i + list.length) % list.length;
    var a = list[idx];
    var thumb = a.querySelector("img");
    var my = ++token;
    var shift = Math.min(120, window.innerWidth * 0.2);
    cap.textContent = (a.dataset.caption || "") + (list.length > 1 ? " · " + (idx + 1) + " of " + list.length : "");
    box.classList.toggle("single", list.length < 2);

    if (dir && !img.hidden) {
      var out = Math.max(shift, Math.abs(fromX || 0) + 40);
      setImg("translateX(" + -dir * out + "px)", 0, "transform 0.2s ease-in, opacity 0.2s ease-in");
    } else if (!dir) {
      setImg("", "", "none");
    }
    var slow = setTimeout(function () {
      if (my === token) box.classList.add("is-loading");
    }, 250);
    var wait = new Promise(function (resolve) {
      setTimeout(resolve, dir ? 200 : 0);
    });

    Promise.all([fetchPhoto(a.getAttribute("href")), wait]).then(function (res) {
      if (my !== token) return;
      clearTimeout(slow);
      box.classList.remove("is-loading");
      if (dir) setImg("translateX(" + dir * shift + "px)", 0, "none");
      img.alt = thumb ? thumb.alt : "";
      img.src = res[0];
      img.hidden = false;
      if (dir) {
        void img.offsetWidth; // start from the side, then slide in
        setImg("", "", "transform 0.35s var(--ease), opacity 0.3s");
      }
      if (list.length > 1) {
        fetchPhoto(hrefAt(idx + 1));
        fetchPhoto(hrefAt(idx - 1));
      }
    });
  }
  function open(a) {
    clearTimeout(closeT);
    var group = a.dataset.lightbox;
    list = Array.prototype.slice.call(document.querySelectorAll('[data-lightbox="' + group + '"]')).filter(function (x) {
      return !x.closest("[hidden]"); // only the photos on show
    });
    opener = a;
    show(list.indexOf(a), 0);
    box.hidden = false;
    document.documentElement.classList.add("lb-open");
    requestAnimationFrame(function () {
      box.classList.add("open");
    });
    box.querySelector(".lb-close").focus();
  }
  function close() {
    token++; // ignore any photo still loading
    box.classList.remove("open", "is-loading");
    document.documentElement.classList.remove("lb-open");
    closeT = setTimeout(function () {
      box.hidden = true;
      img.removeAttribute("src");
      img.hidden = true;
      setImg();
      box.style.backgroundColor = "";
    }, 300);
    if (opener) opener.focus();
  }

  /* Swipes (touch and pen; mouse users have the arrows and keys). */
  var drag = null;
  var swiped = false;
  function resetDrag() {
    drag = null;
    box.style.backgroundColor = "";
    setImg("", "", "transform 0.3s var(--ease)");
  }
  box.addEventListener("pointerdown", function (e) {
    swiped = false;
    if (e.pointerType === "mouse") return;
    if (drag) {
      resetDrag(); // a second finger: leave pinch-zoom to the browser
      return;
    }
    if (window.visualViewport && window.visualViewport.scale > 1.01) return; // zoomed in: panning
    if (e.target.closest(".lb-btn")) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0, axis: "" };
  });
  box.addEventListener("pointermove", function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    drag.dx = e.clientX - drag.x;
    drag.dy = e.clientY - drag.y;
    if (!drag.axis) {
      if (Math.abs(drag.dx) < 10 && Math.abs(drag.dy) < 10) return;
      drag.axis = Math.abs(drag.dx) > Math.abs(drag.dy) ? "x" : "y";
      try {
        box.setPointerCapture(drag.id);
      } catch (err) {}
    }
    if (drag.axis === "x") {
      // With one photo there is nowhere to go: resist the pull.
      var dx = list.length > 1 ? drag.dx : drag.dx * 0.25;
      setImg("translateX(" + dx + "px)", "", "none");
    } else {
      var dy = Math.max(0, drag.dy);
      setImg("translateY(" + dy + "px)", "", "none");
      box.style.backgroundColor = "rgba(6, 6, 9, " + (0.94 * (1 - Math.min(dy / 400, 0.6))).toFixed(3) + ")";
    }
  });
  box.addEventListener("pointerup", function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var d = drag;
    drag = null;
    if (!d.axis) return; // a tap: the click handler deals with it
    swiped = true; // so the click that can follow is not taken as a tap on the backdrop
    if (d.axis === "x" && list.length > 1 && Math.abs(d.dx) > Math.min(80, window.innerWidth * 0.18)) {
      box.style.backgroundColor = "";
      var dir = d.dx < 0 ? 1 : -1;
      show(idx + dir, dir, d.dx);
    } else if (d.axis === "y" && d.dy > 100) {
      close();
    } else {
      resetDrag();
    }
  });
  box.addEventListener("pointercancel", function (e) {
    if (drag && e.pointerId === drag.id) resetDrag();
  });

  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("[data-lightbox]");
    if (!a) return;
    e.preventDefault();
    open(a);
  });
  box.addEventListener("click", function (e) {
    if (swiped) {
      swiped = false;
      return;
    }
    if (e.target === box || e.target.closest(".lb-close")) close();
    else if (e.target.closest(".lb-prev")) show(idx - 1, -1);
    else if (e.target.closest(".lb-next")) show(idx + 1, 1);
  });
  document.addEventListener("keydown", function (e) {
    if (box.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") show(idx - 1, -1);
    if (e.key === "ArrowRight") show(idx + 1, 1);
    if (e.key === "Tab") {
      var f = Array.prototype.slice.call(box.querySelectorAll("button")).filter(function (b) {
        return b.offsetParent !== null;
      });
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
}

/* ---------- Lead forms: enquiry (contact page) and tracking request ----------
   Both send through Web3Forms when WEB3FORMS_ACCESS_KEY is set; otherwise (or
   if sending fails) they open the visitor's email app. "Send on WhatsApp"
   always works and needs no account. */
function escapeHtml(s) {
  var d = document.createElement("div");
  d.textContent = s;
  return d.innerHTML;
}

function initEnquiryForm() {
  var form = document.getElementById("enquiry-form");
  if (!form) return;

  var params = new URLSearchParams(window.location.search);
  var pre = params.get("service");
  if (pre) {
    var sel = form.querySelector("#f-service");
    Array.prototype.forEach.call(sel.options, function (o) {
      if (o.value === pre) sel.value = pre;
    });
  }
  // Links can pass the lane and load along.
  [["from", "#f-from"], ["to", "#f-to"], ["load", "#f-load"]].forEach(function (p) {
    var val = params.get(p[0]);
    if (val) form.querySelector(p[1]).value = val.slice(0, 300);
  });

  // The two road signs above the form
  var signs = form.querySelector(".signs");
  var pair = Array.prototype.slice.call(form.querySelectorAll("[data-sign]")).map(function (b) {
    return { sign: b, empty: b.textContent, field: document.getElementById(b.dataset.sign) };
  });
  function paint() {
    pair.forEach(function (x) {
      var city = x.field.value.trim();
      x.sign.textContent = city || x.empty;
      x.sign.style.fontSize = "";
      var room = x.sign.parentNode.clientWidth - 16;
      var wide = x.sign.scrollWidth;
      if (wide > room) x.sign.style.fontSize = Math.max(9, (parseFloat(getComputedStyle(x.sign).fontSize) * room) / wide) + "px";
    });
    signs.classList.toggle("go", pair.every(function (x) { return x.field.value.trim().length > 2; }));
  }
  pair.forEach(function (x) {
    x.field.addEventListener("input", paint);
  });
  paint();

  wireLeadForm(form, {
    noun: t("enquiryNoun"),
    sendLabel: t("sendEnquiry"),
    analyticsLabel: function (v) {
      return v("f-service");
    },
    subject: function (v) {
      return `Freight enquiry: ${v("f-from")} to ${v("f-to")} (${v("f-service")})`;
    },
    body: function (v) {
      return [
        `Name: ${v("f-name")}`,
        `Company: ${v("f-company") || "-"}`,
        `Phone: ${v("f-phone")}`,
        `Email: ${v("f-email") || "-"}`,
        `Pickup city: ${v("f-from")}`,
        `Delivery city: ${v("f-to")}`,
        `Service: ${v("f-service")}`,
        "",
        "Load details:",
        v("f-load") || "-",
      ].join("\n");
    },
    fields: function (v) {
      return {
        name: v("f-name"),
        company: v("f-company"),
        phone: v("f-phone"),
        email: v("f-email"),
        pickup_city: v("f-from"),
        delivery_city: v("f-to"),
        service: v("f-service"),
      };
    },
    sent: t("enquirySent"),
  });
}

/* The Google map takes a few seconds: it starts just before it comes into view, with a loading picture in its place. */
function initMap() {
  var box = document.querySelector("[data-map-frame]");
  if (!box) return;
  var frame = box.querySelector("iframe");
  var note = box.querySelector("[data-map-wait] span");
  function start() {
    frame.addEventListener("load", function () {
      box.classList.add("ready");
      note.textContent = "";
    });
    frame.src = frame.dataset.src;
    setTimeout(function () {
      if (!box.classList.contains("ready")) note.textContent = "The map is slow today. Please use the Google Maps button.";
    }, 12000);
  }
  if (!("IntersectionObserver" in window)) return start();
  var io = new IntersectionObserver(
    function (v) {
      if (!v.some(function (e) { return e.isIntersecting; })) return;
      io.disconnect();
      start();
    },
    { rootMargin: "100% 0px" }
  );
  io.observe(box);
}

function initTrackForm() {
  var form = document.getElementById("track-form");
  if (!form) return;

  // Arriving from the home page's tracking bar: keep the number, move on to the name.
  var lr = (new URLSearchParams(window.location.search).get("lr") || "").trim().toUpperCase();
  if (lr) {
    form.querySelector("#t-lr").value = lr;
    var nameField = form.querySelector("#t-name");
    // Focus requests made while the page is still loading are ignored, so wait for load;
    // and leave focus alone if the visitor has already clicked into a field.
    var focusName = function () {
      if (nameField && !nameField.value && document.activeElement === document.body) {
        nameField.focus({ preventScroll: true });
      }
    };
    if (document.readyState === "complete") focusName();
    else window.addEventListener("load", focusName);
  }

  wireLeadForm(form, {
    noun: "tracking request",
    sendLabel: "Send request",
    analyticsLabel: function () {
      return "Tracking request";
    },
    subject: function (v) {
      return `Tracking request: LR/GR ${v("t-lr")}`;
    },
    body: function (v) {
      return [
        `LR / GR number: ${v("t-lr")}`,
        `Booking branch: ${v("t-branch")}`,
        `Name: ${v("t-name")}`,
        `Phone: ${v("t-phone")}`,
        "",
        "Message:",
        v("t-msg") || "-",
      ].join("\n");
    },
    fields: function (v) {
      return {
        lr_number: v("t-lr"),
        booking_branch: v("t-branch"),
        name: v("t-name"),
        phone: v("t-phone"),
      };
    },
    sent: "Your tracking request has reached our team and we will update you on the status of your consignment shortly.",
  });
}

function initCareersForm() {
  var form = document.getElementById("careers-form");
  if (!form) return;

  wireLeadForm(form, {
    noun: "application",
    sendLabel: "Send application",
    analyticsLabel: function (v) {
      return "Job application: " + v("c-role");
    },
    subject: function (v) {
      return `Job application: ${v("c-role")} (${v("c-city")})`;
    },
    body: function (v) {
      return [
        `Name: ${v("c-name")}`,
        `Phone: ${v("c-phone")}`,
        `City: ${v("c-city")}`,
        `Preferred branch: ${v("c-branch")}`,
        `Role: ${v("c-role")}`,
        `Experience: ${v("c-exp")}`,
        `Driving licence: ${v("c-licence") || "-"}`,
        "",
        "About their work so far:",
        v("c-msg") || "-",
      ].join("\n");
    },
    fields: function (v) {
      return {
        name: v("c-name"),
        phone: v("c-phone"),
        city: v("c-city"),
        preferred_branch: v("c-branch"),
        role: v("c-role"),
        experience: v("c-exp"),
        driving_licence: v("c-licence"),
      };
    },
    sent: "Your application has reached our head office team. We will contact you when a suitable position opens.",
  });
}

/* ---------- Full-width scenes: the rail at the side steps aside ---------- */
function initDaylight() {
  var scenes = document.querySelectorAll("[data-day]");
  if (!scenes.length || !("IntersectionObserver" in window)) return;
  var under = [];
  var io = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (e) {
        under = under.filter(function (s) {
          return s !== e.target;
        });
        if (e.isIntersecting) under.push(e.target);
      });
      document.documentElement.classList.toggle("day", under.length > 0);
    },
    { rootMargin: "-42px 0px -90% 0px" }
  );
  Array.prototype.forEach.call(scenes, function (s) {
    io.observe(s);
  });
}

function wireLeadForm(form, cfg) {
  var status = form.querySelector("[data-form-status]");
  var to = form.getAttribute("data-mailto");
  var sendBtn = form.querySelector('button[type="submit"]');
  var waBtn = form.querySelector("[data-form-whatsapp]");
  var callLink = `<a href="tel:${CONTACT.phone}">${CONTACT.phoneLabel}</a>`;
  var nameField = form.querySelector("[autocomplete='name']");

  function v(id) {
    var el = form.querySelector("#" + id);
    return el ? (el.value || "").trim() : "";
  }
  function subject() {
    return cfg.subject(v);
  }
  function body() {
    return cfg.body(v);
  }
  function firstName() {
    return escapeHtml(((nameField && nameField.value) || "").trim().split(" ")[0]);
  }
  function mailtoHref() {
    return `mailto:${to}?subject=${encodeURIComponent(subject())}&body=${encodeURIComponent(body())}`;
  }
  function say(html, isError) {
    if (!status) return;
    status.hidden = false;
    status.classList.toggle("is-error", !!isError);
    status.innerHTML = html;
  }
  function valid() {
    if (form.checkValidity()) return true;
    form.reportValidity();
    return false;
  }
  function lead(method) {
    track("generate_lead", { method: method, service: cfg.analyticsLabel(v) });
  }
  function busy(on) {
    form.setAttribute("aria-busy", String(on));
    if (sendBtn) {
      sendBtn.disabled = on;
      sendBtn.querySelector("span").textContent = on ? t("sending") : cfg.sendLabel;
    }
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!valid()) return;

    // Honeypot: real visitors never see or tick this box.
    var trap = form.querySelector('[name="botcheck"]');
    if (trap && trap.checked) return;

    if (!WEB3FORMS_ACCESS_KEY || !window.fetch) {
      lead("email_app");
      window.location.href = mailtoHref();
      say(t("msgEmailApp", firstName(), cfg.noun, to, callLink));
      return;
    }

    var name = firstName();
    var payload = cfg.fields(v);
    payload.access_key = WEB3FORMS_ACCESS_KEY;
    payload.subject = subject();
    payload.from_name = "Omkara Transport website";
    payload.message = body();

    busy(true);
    fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
    })
      .then(function (res) {
        return res.json().then(function (data) {
          if (!res.ok || !data.success) throw new Error(data.message || "Send failed");
        });
      })
      .then(function () {
        lead("form");
        form.reset();
        say(t("msgSent", name, cfg.sent, callLink));
      })
      .catch(function () {
        say(t("msgFailed", cfg.noun, whatsappLink(subject() + "\n\n" + body()), mailtoHref(), to, callLink), true);
      })
      .then(function () {
        busy(false);
      });
  });

  if (waBtn) {
    waBtn.addEventListener("click", function () {
      if (!valid()) return;
      lead("whatsapp");
      window.open(whatsappLink(subject() + "\n\n" + body()), "_blank", "noopener");
      say(t("msgWhatsapp", firstName(), cfg.noun, callLink));
    });
  }
}

/* Links marked data-whatsapp="text" open WhatsApp with that text ready. */
function initWhatsappLinks() {
  Array.prototype.forEach.call(document.querySelectorAll("a[data-whatsapp]"), function (a) {
    a.href = whatsappLink(a.getAttribute("data-whatsapp"));
    a.target = "_blank";
    a.rel = "noopener";
  });
}

/* ---------- YouTube video: poster first, player on click ----------
   The page shows a local poster image with a play button. YouTube's player
   (about 1 MB) loads only when the visitor presses play. */
function initVideo() {
  var buttons = document.querySelectorAll("[data-yt]");
  if (!buttons.length) return;
  var warmed = false;
  // Open the connection as soon as the visitor shows interest.
  function warm() {
    if (warmed) return;
    warmed = true;
    ["https://www.youtube-nocookie.com", "https://i.ytimg.com"].forEach(function (href) {
      var l = document.createElement("link");
      l.rel = "preconnect";
      l.href = href;
      document.head.appendChild(l);
    });
  }
  Array.prototype.forEach.call(buttons, function (btn) {
    btn.addEventListener("pointerenter", warm);
    btn.addEventListener("focus", warm);
    btn.addEventListener("click", function () {
      var f = document.createElement("iframe");
      f.className = "youtube";
      f.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(btn.getAttribute("data-yt")) + "?autoplay=1";
      f.title = btn.getAttribute("data-yt-title") || "YouTube video";
      f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      f.allowFullscreen = true;
      btn.replaceWith(f);
      f.focus();
      track("play_video", { page: currentPage() });
    });
  });
}

/* ---------- Road clip: short muted loop beside "On the road" ----------
   The clip has no sound track and the element is muted. It never autoplays
   by attribute: it plays only while on screen, never with
   prefers-reduced-motion or Save-Data, and downloads nothing until it is
   near the screen (preload="none"; the poster comes from data-poster).
   Hidden on phones by CSS, so nothing of it loads there.
   The button pauses and resumes it. */
function initRoadClip() {
  var video = document.querySelector("[data-road-clip]");
  if (!video) return;
  var btn = document.querySelector("[data-road-clip-btn]");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var saveData = !!(navigator.connection && navigator.connection.saveData);
  var userPaused = false;
  var visible = false;
  video.muted = true;
  function canPlay() {
    return !reduce.matches && !saveData;
  }
  function sync() {
    var play = canPlay() && !userPaused && visible && !document.hidden;
    if (play && video.paused) {
      var p = video.play();
      if (p && p.catch) p.catch(function () {});
    } else if (!play && !video.paused) {
      video.pause();
    }
  }
  function setBtn() {
    if (!btn) return;
    btn.hidden = !canPlay();
    btn.classList.toggle("is-paused", userPaused);
    btn.setAttribute("aria-label", t(userPaused ? "playClip" : "pauseClip"));
  }
  if (btn) {
    btn.addEventListener("click", function () {
      userPaused = !userPaused;
      setBtn();
      sync();
    });
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[entries.length - 1].isIntersecting;
      if (visible && !video.getAttribute("poster") && video.getAttribute("data-poster")) {
        video.poster = video.getAttribute("data-poster");
      }
      sync();
    }, { rootMargin: "200px 0px" }).observe(video);
  }
  document.addEventListener("visibilitychange", sync);
  if (reduce.addEventListener) {
    reduce.addEventListener("change", function () {
      setBtn();
      sync();
    });
  }
  setBtn();
}

/* ---------- Fleet: previous / next on touch and small screens ---------- */
function initFleetNav() {
  var track = document.querySelector(".fleet-track");
  if (!track) return;
  Array.prototype.forEach.call(document.querySelectorAll("[data-fleet-nudge]"), function (btn) {
    btn.addEventListener("click", function () {
      var dir = parseFloat(btn.getAttribute("data-fleet-nudge"));
      track.scrollBy({ left: dir * track.clientWidth * 0.8, behavior: "smooth" });
    });
  });
}

/* ---------- Careers: each role shows its people in the yard ---------- */
function initCrew() {
  var sec = document.querySelector(".crew");
  if (!sec) return;
  var canvas = sec.querySelector("canvas");
  var roles = Array.prototype.slice.call(sec.querySelectorAll(".crew-role"));
  // "Apply as a driver" also chooses the role in the form
  sec.addEventListener("click", function (e) {
    var a = e.target.closest("[data-apply]");
    var select = document.getElementById("c-role");
    if (a && select) select.value = a.dataset.apply;
  });
  if (!document.documentElement.classList.contains("live")) return; // pictures and all texts are on show
  roles.forEach(function (li) {
    var h = li.querySelector("h2");
    h.innerHTML = `<button type="button" aria-expanded="${li.classList.contains("on")}">${h.textContent}</button>`;
    h.firstChild.addEventListener("click", function () {
      roles.forEach(function (x) {
        x.classList.toggle("on", x === li);
        x.querySelector("button").setAttribute("aria-expanded", String(x === li));
      });
      canvas.dispatchEvent(new CustomEvent("pick", { detail: +li.dataset.role }));
    });
  });
}

/* ---------- Track: a truck picture follows the road with the scroll ---------- */
function initJourney() {
  var sec = document.querySelector("[data-journey]");
  if (!sec) return;
  var ways = JSON.parse(sec.querySelector("[data-way]").textContent);
  var map = sec.querySelector(".journey-map");
  var truck = sec.querySelector("[data-truck]");
  var steps = Array.prototype.slice.call(sec.querySelectorAll(".journey-step"));
  var small = window.matchMedia("(max-width: 900px)");
  var still = window.matchMedia("(prefers-reduced-motion: reduce)");
  var place = -1, id = 0, last = 0;

  function draw() {
    var set = small.matches ? ways.tall : ways.wide;
    var way = set.way, i = 1;
    while (i < way.length - 1 && way[i][1] < place) i++;
    var a = way[i - 1], b = way[i];
    var k = Math.max(0, Math.min(1, (place - a[1]) / (b[1] - a[1] || 1)));
    var w = map.clientWidth, h = map.clientHeight, side = (w * set.size) / 100;
    var f = k < 0.5 ? a[2] : b[2]; // which of the 36 sides of the truck
    truck.style.width = side + "px";
    truck.style.transform = `translate(${(((a[0] + (b[0] - a[0]) * k) * w) / 100 - side / 2).toFixed(1)}px, ${(((a[1] + (b[1] - a[1]) * k) * h) / 100 - side / 2).toFixed(1)}px)`;
    truck.style.backgroundPosition = `${(f % 6) * 20}% ${Math.floor(f / 6) * 20}%`;
    steps.forEach(function (s, n) {
      s.classList.toggle("on", still.matches || place >= set.stops[n] - 1.5);
    });
  }
  function goal() {
    var way = (small.matches ? ways.tall : ways.wide).way;
    if (still.matches) return way[Math.round(way.length * 0.55)][1];
    var b = map.getBoundingClientRect();
    return Math.max(way[0][1], Math.min(way[way.length - 1][1], ((window.innerHeight * 0.56 - b.top) / b.height) * 100));
  }
  function frame(now) {
    var dt = Math.min(0.1, (now - last) / 1000), to = goal();
    last = now;
    var next = place < 0 ? to : place + (to - place) * (1 - Math.exp(-dt * 5));
    if (Math.abs(next - to) < 0.02) next = to;
    if (next !== place) {
      place = next;
      draw();
    }
    id = place === to ? 0 : requestAnimationFrame(frame);
  }
  function wake() {
    if (id) return;
    last = performance.now();
    id = requestAnimationFrame(frame);
  }
  new IntersectionObserver(
    function (v) {
      var on = v[v.length - 1].isIntersecting;
      window[on ? "addEventListener" : "removeEventListener"]("scroll", wake, { passive: true });
      if (!on) return;
      sec.classList.add("near");
      wake();
    },
    { rootMargin: "60% 0px" }
  ).observe(sec);
  window.addEventListener("resize", function () {
    if (place >= 0) draw();
    wake();
  });
}

/* ---------- Offices: search or pick a branch, see the road to it, get the address ---------- */
function initOffices() {
  var finder = document.querySelector(".finder");
  if (!finder) return;
  var root = document.documentElement;
  var slot = finder.querySelector("[data-card]");
  var head = document.getElementById("head-office");
  var box = finder.querySelector(".finder-map");
  var canvas = finder.querySelector("canvas");
  var zoom = finder.querySelector(".finder-zoom");
  var svg = zoom.querySelector("svg");
  var search = document.getElementById("branch-search");
  var select = document.getElementById("branch-select");
  var none = finder.querySelector("[data-none]");
  var chips = Array.prototype.slice.call(finder.querySelectorAll("[data-pick]"));
  var still = window.matchMedia("(prefers-reduced-motion: reduce)");
  var branches = {};
  var current = "hq";
  // Phones: every region starts closed, so the list below the map is short.
  var first = document.querySelector("details.region[open]");
  if (first && window.innerWidth <= 600 && !location.hash) first.open = false;
  var ride = 0;
  Array.prototype.forEach.call(document.querySelectorAll("[data-office]"), function (el) {
    branches[el.dataset.name] = {
      el: el,
      map: el.dataset.map.split(",").map(Number),
      text: (el.dataset.name + " " + el.dataset.find + " " + el.textContent).toLowerCase(),
    };
  });
  root.classList.add("finder-js");

  /* The still map (phones, no 3D): the road is drawn from Delhi and a small truck runs along it. */
  function drawRoute(name) {
    cancelAnimationFrame(ride);
    if (box.classList.contains("live")) return;
    var b = branches[name];
    zoom.style.transform = "";
    svg.innerHTML = "";
    if (!b) return;
    var k = 0.8; // the picture is 100 wide and 80 high; places are given in percent
    var hq = box.dataset.hq.split(",").map(Number);
    var x0 = hq[0], y0 = hq[1] * k;
    var x1 = b.map[0], y1 = b.map[1] * k;
    var cx = b.map[2], cy = b.map[3] * k;
    var unit = Math.max(zoom.clientWidth / 100, zoom.clientHeight / 80);
    var z = Math.max(1, Math.min(4.5, 26 / Math.max(Math.hypot(x1 - x0, y1 - y0), 1)));
    if (z > 1) {
      // come closer, with the middle of the road in the middle of the picture
      var lim = function (v, side) {
        var m = (side / 2) * (1 - 1 / z); // the picture always fills the box
        return Math.max(-m, Math.min(m, v));
      };
      var mx = lim(((x0 + x1) / 2 - 50) * unit, zoom.clientWidth);
      var my = lim(((y0 + y1) / 2 - 40) * unit, zoom.clientHeight);
      zoom.style.transform = `scale(${z.toFixed(2)}) translate(${(-mx).toFixed(1)}px, ${(-my).toFixed(1)}px)`;
    }
    var s = 1 / (unit * z); // one pixel on the screen
    var d = `M${x0} ${y0}Q${cx} ${cy} ${x1} ${y1}`;
    svg.innerHTML = `
      <path d="${d}" fill="none" stroke="#62646a" stroke-width="${7 * s}" stroke-linecap="round" />
      <path d="${d}" fill="none" stroke="#fff" stroke-width="${1.2 * s}" stroke-dasharray="${5 * s} ${5 * s}" />
      <circle cx="${x1}" cy="${y1}" r="${8 * s}" fill="#e10a0a" stroke="#fff" stroke-width="${2.5 * s}" />
      <g data-t><g transform="scale(${s})"><rect x="-17" y="-6" width="25" height="12" rx="1.5" fill="#b8512c" stroke="#fff" stroke-width="1" /><path d="M-13 -2.5H4M-13 2.5H4" stroke="#8f3d1f" stroke-width="1" /><rect x="9.5" y="-5.5" width="9" height="11" rx="2.5" fill="#fff" stroke="#c9c4b8" stroke-width=".6" /><rect x="14.5" y="-4" width="2.2" height="8" rx="1" fill="#26333f" /></g></g>`;
    var road = svg.querySelector("path");
    var truck = svg.querySelector("[data-t]");
    var len = road.getTotalLength();
    function put(t) {
      var at = len * (0.05 + 0.8 * t);
      var p = road.getPointAtLength(at), q = road.getPointAtLength(at + len * 0.02);
      truck.setAttribute("transform", `translate(${p.x} ${p.y}) rotate(${(Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI})`);
    }
    if (len / s < 90) return truck.remove(); // next door to Delhi: only the pin
    put(still.matches ? 1 : 0);
    if (still.matches) return;
    var t0 = performance.now();
    ride = requestAnimationFrame(function step(now) {
      var t = Math.min(1, Math.max(0, (now - t0 - 250) / 1900));
      put(t * t * (3 - 2 * t));
      if (t < 1) ride = requestAnimationFrame(step);
    });
  }

  function card(name) {
    slot.textContent = "";
    if (name === "hq") {
      slot.appendChild(head);
    } else {
      var a = branches[name].el.cloneNode(true);
      a.removeAttribute("id");
      a.insertAdjacentHTML("afterbegin", '<p class="kicker">Branch office</p>');
      slot.appendChild(a);
    }
    if (still.matches || !slot.animate) return;
    slot.animate([{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }], { duration: 360, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
  }

  function pick(name, quiet) {
    if (name !== "hq" && !branches[name]) return;
    chips.forEach(function (c) {
      if (c.dataset.pick === name) c.setAttribute("aria-current", "true");
      else c.removeAttribute("aria-current");
    });
    select.value = name;
    if (name === current) return;
    current = name;
    card(name);
    drawRoute(name);
    canvas.dispatchEvent(new CustomEvent("pick", { detail: name }));
    if (quiet) return;
    history.replaceState(null, "", name === "hq" ? location.pathname : "#" + branches[name].el.id);
    // on tablets the map is below the buttons: bring it into view
    if (window.innerWidth <= 900 && window.innerWidth > 600) box.scrollIntoView({ behavior: still.matches ? "auto" : "smooth", block: "start" });
  }

  /* The names of the places come first: "pune" is the Pune branch, not Pune Street in
     Mumbai. Only when no name fits, the addresses, people and pin codes are searched. */
  function match(q) {
    var places = { hq: { name: " delhi new delhi head office north india", text: (head.textContent + " 110033").toLowerCase() } };
    Object.keys(branches).forEach(function (n) {
      var b = branches[n];
      places[n] = { name: ` ${n} ${b.el.querySelector("h4").textContent} ${b.el.dataset.find}`.toLowerCase(), text: b.text };
    });
    var all = Object.keys(places);
    var named = all.filter(function (n) { return places[n].name.indexOf(" " + q) >= 0; });
    return named.length ? named : all.filter(function (n) { return places[n].text.indexOf(q) >= 0; });
  }
  search.addEventListener("input", function () {
    var q = search.value.trim().toLowerCase();
    var hits = q ? match(q) : [];
    chips.forEach(function (c) {
      c.parentNode.hidden = !!q && hits.indexOf(c.dataset.pick) < 0;
    });
    Array.prototype.forEach.call(finder.querySelectorAll(".finder-group"), function (g) {
      g.hidden = !g.querySelector("li:not([hidden])");
    });
    none.innerHTML = q && !hits.length ? `No branch found there. Our head office can help: <a href="tel:+91-9350154841">+91-9350154841</a>` : "";
    if (hits.length === 1 && q.length > 2) pick(hits[0], window.innerWidth <= 900);
  });
  search.addEventListener("keydown", function (e) {
    if (e.key !== "Enter") return;
    e.preventDefault();
    var q = search.value.trim().toLowerCase();
    var hits = q ? match(q) : [];
    if (hits.length) pick(hits[0]);
  });
  select.addEventListener("change", function () {
    pick(select.value);
  });
  finder.addEventListener("click", function (e) {
    var a = e.target.closest("[data-pick]");
    if (!a) return;
    e.preventDefault();
    pick(a.dataset.pick);
  });
  ["pointerover", "pointerout"].forEach(function (type) {
    finder.addEventListener(type, function (e) {
      var a = e.target.closest("[data-pick]");
      if (a) canvas.dispatchEvent(new CustomEvent("point", { detail: type === "pointerover" ? a.dataset.pick : null }));
    });
  });
  canvas.addEventListener("choose", function (e) {
    pick(e.detail);
  });

  /* offices.html#office-mumbai opens that branch */
  var moved = false;
  ["wheel", "touchstart", "keydown", "pointerdown"].forEach(function (type) {
    window.addEventListener(type, function () { moved = true; }, { once: true, passive: true });
  });
  function fromHash() {
    var el = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (!el || !el.dataset.name) return;
    pick(el.dataset.name, true);
    // the browser goes to the address further down; the finder at the top shows the same one
    [60, 250, 600].forEach(function (ms) {
      setTimeout(function () {
        if (!moved) window.scrollTo({ top: 0, behavior: "instant" });
      }, ms);
    });
  }
  window.addEventListener("hashchange", fromHash);
  pick("hq", true);
  if (document.readyState === "complete") fromHash();
  else window.addEventListener("load", fromHash);
}

/* Start last, once every value and function above is defined. */
if (document.readyState === "loading" && !document.querySelector("footer.page-footer")) {
  // Only if this script is ever moved above the page content.
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
