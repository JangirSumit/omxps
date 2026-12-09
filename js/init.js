/**
 * Omkara Transport — site shell and shared content.
 *
 * Renders the shared header, full-screen menu, journey rail, footer,
 * membership block and closing call-to-action into each page, builds the
 * photo galleries, and wires the lightbox, enquiry form and office map.
 * Animations live in js/motion.js; illustrated scenes in js/scenes.js.
 */
var NAV_LINKS = [
  { href: "index.html", label: "Home", page: "home" },
  { href: "services.html", label: "Services", page: "services" },
  { href: "gallery.html", label: "Gallery", page: "gallery" },
  { href: "offices.html", label: "Our Offices", page: "offices" },
  { href: "about.html", label: "About Us", page: "about" },
  { href: "contact.html", label: "Contact Us", page: "contact" },
];

var SERVICE_LINKS = [
  "Parcel Service",
  "Transportation Service",
  "Supply Chain Management Service",
  "Heavy Lift",
  "Over Dimensional Consignments",
  "Project Handling",
];

var ARROW =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';
var ARROW_UP_RIGHT =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>';

$(document).ready(function () {
  $(".page-nav-bar").replaceWith(getNavBar());
  $(".page-footer").html(getFooterBar());
  $(".page-membership").replaceWith(getMembership());
  $(".page-cta").replaceWith(getCallToAction());
  renderGalleryImages();
  renderHomeScreenGallery();

  if (window.OmkaraScenes) window.OmkaraScenes.mountAll();
  initMenu();
  initLightbox();
  initEnquiryForm();
  initOfficeMap();
  initFleetNav();
  if (window.OmkaraMotion) window.OmkaraMotion.init();
  else document.documentElement.classList.add("loaded");
});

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
  <a class="skip-link" href="#main">Skip to content</a>
  <header id="hdr" class="hdr">
    <div class="hdr-in">
      <a id="logo-container" href="index.html" class="logo-plate" aria-label="Omkara Transport home">
        <img src="./content/logo omkara bg.png" alt="Omkara Transport Pvt. Ltd. — The Professional Carrier With Personal Care" width="687" height="381" />
      </a>
      <nav class="hnav" aria-label="Main">${links}</nav>
      <a href="contact.html#enquiry" class="hcta"><span>Get a Quote</span>${ARROW}</a>
      <button type="button" class="burger" aria-expanded="false" aria-controls="nav-mobile" aria-label="Open menu"><span></span><span></span></button>
    </div>
  </header>
  <div id="nav-mobile" class="menu" aria-hidden="true" inert>
    <nav aria-label="Menu" class="menu-in">${menuLinks}</nav>
    <div class="menu-foot">
      <p class="serif">The Professional Carriers with Personal Care</p>
      <p><a href="tel:+91-9350154841">+91-9350154841</a> · <a href="mailto:md@omkaratransport.com">md@omkaratransport.com</a></p>
    </div>
  </div>
  <div class="rail" aria-hidden="true">
    <div class="rail-line"><span id="railFill"></span><i id="railDot"></i></div>
    <div class="rail-lab" id="railLab"></div>
  </div>`;
}

function getFooterBar() {
  var connect = NAV_LINKS.map(function (l) {
    return `<li><a href="${l.href}">${l.label}</a></li>`;
  }).join("");
  var services = SERVICE_LINKS.map(function (s) {
    return `<li><a href="services.html">${s}</a></li>`;
  }).join("");
  var tag = `<span class="serif">The Professional Carriers with Personal Care</span><i aria-hidden="true">✦</i>`;

  return `
  <div class="foot-marq" aria-hidden="true"><div>${tag}${tag}${tag}${tag}</div></div>
  <div class="wrap foot-grid">
    <div class="foot-about">
      <a href="index.html" class="logo-plate big" aria-label="Omkara Transport home">
        <img src="./content/logo omkara bg.png" alt="Omkara Transport Pvt. Ltd." width="687" height="381" loading="lazy" />
      </a>
      <h2 class="foot-h">About Us</h2>
      <p>
        We are very much pleased to introduce ourselves as one of the
        leading IBA Approved vide Code DLO-1879 transporters in India,
        having our Head Office at Delhi, Branch Offices and Associated
        Offices in almost all the major cities and ports of India.
      </p>
      <p>In list of our fleet, We have entire range of GOODS VEHICLES i.e. trailers, trucks, LCVs and containerized vehicles.</p>
      <p>
        We are providing PARCEL Services from MUMBAI, BHIWANDI, VAPI and
        SILVASSA to DELHI, GURGAON, BHIWARI, FARIDABAD, NOIDA and vice
        versa in lowest transit time of 4 days.
      </p>
      <p>
        We are providing 48 hours committed fast delivery service for
        above stations also. We are specialist in the transportation of
        over dimension cargo and machinery. We are lifting the 20’ &amp;
        40’ containers of import &amp; export from MUMBAI AND NAHVA SHEVA
        PORT for various I.C.Ds &amp; C.F.Ss.(dry ports).
      </p>
      <p>
        We have trained staff and skilled labour to handle your
        consignments and cargo at the very safest method. We trust in view
        of above facts your good self will consider us &amp; give an
        opportunity to prove ourselves. We will be highly obliged and
        grateful to you if you will pass on any enquiry for road freight
        so that you will find our rates as best and very competitive.
      </p>
    </div>
    <nav class="foot-col" aria-label="Footer">
      <h2 class="foot-h">Connect</h2>
      <ul>${connect}</ul>
    </nav>
    <div class="foot-col">
      <h2 class="foot-h">Services</h2>
      <ul>${services}</ul>
    </div>
    <div class="foot-col foot-hq">
      <h2 class="foot-h">Headquarters</h2>
      <p><b>Omkara Transport P Ltd</b><br />The Professional Carriers with Personal Care</p>
      <address>
        Head Office:-660, Sanjay Enclave,<br />Opp. G.T.K. Depot, G.T. Karnal Road, Delhi-33
      </address>
      <p class="foot-tel">
        Ph. <a href="tel:+91 9350154841">+91-9350154841</a>
        <a href="tel:+91 9311310041">+91-9311310041</a>
        <a href="tel:+91 7678698709">+91-7678698709</a>
      </p>
      <p>Website: <a href="https://www.omkaratransport.com/" target="_blank" rel="noopener">www.omkaratransport.com</a><br />
      Email: <a href="mailto:accounts@omkaratransport.com">accounts@omkaratransport.com</a></p>
    </div>
  </div>
  <div class="wrap foot-bot">
    <span>© ${new Date().getFullYear()} Omkara Transport Pvt. Ltd. · IBA Approved, Code DLO-1879</span>
    <span class="footer-copyright">Developed by <a href="mailto:nancyjangid2001@gmail.com" title="Email Nancy Jangid">Nancy Jangid</a> · <a href="mailto:nancyjangid2001@gmail.com">nancyjangid2001@gmail.com</a></span>
  </div>`;
}

function getMembership() {
  var members = [
    { href: "https://aimtc.org/", img: "AIMTC LOGO.jpg", name: "ALL INDIA MOTOR TRANSPORT CONGRESS" },
    { href: "http://bgta.in/", img: "BGTA LOGO.jpg", name: "BOMBAY GOODS TRANSPORT ASSOCIATION" },
    { href: "#", img: "CGTA LOGO.jpg", name: "CHANDIGARH TRANSPORT ASSOCIATION" },
    { href: "#", img: "DGTA LOGO.jpg", name: "DELHI GOODS TRANSPORT ASSOCIATION" },
  ];
  var cards = members
    .map(function (m, i) {
      return `<li data-fade data-delay="${i * 0.08}">
        <a href="${m.href}" target="_blank" rel="noopener" class="member">
          <span class="member-logo"><img src="./content/${m.img}" alt="${m.name} logo" width="200" height="200" loading="lazy" /></span>
          <span class="member-name">${m.name}</span>
          <span class="member-go">${ARROW_UP_RIGHT}</span>
        </a>
      </li>`;
    })
    .join("");
  return `
  <section class="sec sec-paper members" data-label="Our Membership">
    <div class="wrap">
      <div class="sec-head">
        <p class="kicker" data-fade>Associations</p>
        <h2 class="h-lg"><span class="disp" data-split>Our Membership</span></h2>
      </div>
      <ul class="members-grid">${cards}</ul>
    </div>
  </section>`;
}

function getCallToAction() {
  return `
  <section class="cta-sun" data-label="Get in touch">
    <div class="sun-scene" data-scene="sunrise"></div>
    <div class="cta-in wrap">
      <h2 class="cta-h">
        <span class="disp" data-split>Let's move</span>
        <span class="serif" data-split data-delay="0.15">your cargo.</span>
      </h2>
      <p class="cta-p" data-fade>Pass on any enquiry for road freight. You will find our rates the best and very competitive.</p>
      <div class="cta-actions" data-fade data-delay="0.15">
        <a class="btn btn-red mag" href="contact.html#enquiry"><span>Get a quote</span>${ARROW}</a>
        <a class="btn btn-ghost" href="tel:+91-9350154841">+91-9350154841</a>
        <a class="btn btn-ghost" href="mailto:md@omkaratransport.com">md@omkaratransport.com</a>
      </div>
    </div>
  </section>`;
}

/* ---------- Galleries ---------- */
/* Originals stay in content/gallery; the site serves lighter copies from
   content/web/gallery (full size for the lightbox, thumb/ for the grid). */
function webImage(folder, file, thumb) {
  var name = file.replace(/\.[a-z]+$/i, ".jpg");
  return encodeURI(`./content/web/gallery/${folder}/${thumb ? "thumb/" : ""}${name}`);
}

function galleryItem(folder, file, n, total, group, caption) {
  var full = webImage(folder, file, false);
  var src = webImage(folder, file, true);
  return `
    <figure class="gal-item" data-fade data-delay="${((n - 1) % 3) * 0.08}">
      <a href="${full}" class="gal-link" data-lightbox="${group}" data-caption="${caption} · ${n} of ${total}" aria-label="Open ${caption} photo ${n} of ${total}">
        <img src="${src}" alt="${caption} photo ${n} by Omkara Transport" loading="lazy" decoding="async" />
      </a>
    </figure>`;
}

function renderGalleryImages() {
  if (!$(".img-gallery-odc").length && !$(".img-gallery-random").length) {
    return;
  }
  renderODCImages();
  renderRandomImages();
  $(".gal-loading").remove();
}

function renderODCImages() {
  var total = 19;
  var odc = "";
  for (let n = 1; n <= total; n++) {
    odc += galleryItem("ODC", `ODC (${n}).jpeg`, n, total, "odc", "Over Dimension Consignment");
  }
  $(".img-gallery-odc .gal-grid").append(odc);
  $(".img-gallery-odc .gal-count").text(total + " photos");
}

function renderRandomImages() {
  var total = 21;
  var html = "";
  for (let n = 1; n <= total; n++) {
    html += galleryItem("Random", `Random (${n}).jpg`, n, total, "others", "Omkara on the road");
  }
  $(".img-gallery-random .gal-grid").append(html);
  $(".img-gallery-random .gal-count").text(total + " photos");
}

function renderHomeScreenGallery() {
  var $target = $(".home-screen-gallery");
  if (!$target.length) {
    return;
  }

  var randoms = [];
  while (randoms.length != 3) {
    var random = Math.floor(Math.random() * 19) + 1;
    if (randoms.indexOf(random) < 0) {
      randoms.push(random);
    }
  }

  var gallery = randoms
    .map(function (n, i) {
      var full = webImage("ODC", `ODC (${n}).jpeg`, false);
      var src = webImage("ODC", `ODC (${n}).jpeg`, true);
      return `
      <figure class="hg-item hg-${i + 1}">
        <a href="${full}" class="hg-frame" data-reveal data-lightbox="home" data-caption="Over Dimension Consignment" aria-label="Open gallery photo ${i + 1}">
          <img src="${src}" alt="Over dimension consignment moved by Omkara Transport" data-zoom loading="lazy" decoding="async" />
        </a>
      </figure>`;
    })
    .join("");

  $target.append(gallery);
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
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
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

/* ---------- Lightbox (replaces Materialize materialbox) ---------- */
function initLightbox() {
  var box = document.createElement("div");
  box.className = "lb";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-label", "Image viewer");
  box.hidden = true;
  box.innerHTML = `
    <button type="button" class="lb-btn lb-close" aria-label="Close image viewer">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
    </button>
    <button type="button" class="lb-btn lb-prev" aria-label="Previous image"><span style="display:inline-flex;transform:rotate(180deg)">${ARROW}</span></button>
    <figure class="lb-fig"><img alt="" hidden /><figcaption></figcaption></figure>
    <button type="button" class="lb-btn lb-next" aria-label="Next image">${ARROW}</button>`;
  document.body.appendChild(box);

  var img = box.querySelector("img");
  var cap = box.querySelector("figcaption");
  var list = [];
  var idx = 0;
  var opener = null;

  function show(i) {
    idx = (i + list.length) % list.length;
    var a = list[idx];
    var thumb = a.querySelector("img");
    img.src = a.getAttribute("href");
    img.hidden = false;
    img.alt = thumb ? thumb.alt : "";
    cap.textContent = a.dataset.caption || "";
    box.classList.toggle("single", list.length < 2);
  }
  function open(a) {
    var group = a.dataset.lightbox;
    list = Array.prototype.slice.call(document.querySelectorAll('[data-lightbox="' + group + '"]'));
    opener = a;
    show(list.indexOf(a));
    box.hidden = false;
    document.documentElement.classList.add("lb-open");
    requestAnimationFrame(function () {
      box.classList.add("open");
    });
    box.querySelector(".lb-close").focus();
  }
  function close() {
    box.classList.remove("open");
    document.documentElement.classList.remove("lb-open");
    setTimeout(function () {
      box.hidden = true;
      img.removeAttribute("src");
      img.hidden = true;
    }, 300);
    if (opener) opener.focus();
  }

  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("[data-lightbox]");
    if (!a) return;
    e.preventDefault();
    open(a);
  });
  box.addEventListener("click", function (e) {
    if (e.target === box || e.target.closest(".lb-close")) close();
    else if (e.target.closest(".lb-prev")) show(idx - 1);
    else if (e.target.closest(".lb-next")) show(idx + 1);
  });
  document.addEventListener("keydown", function (e) {
    if (box.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") show(idx - 1);
    if (e.key === "ArrowRight") show(idx + 1);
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

/* ---------- Enquiry form: composes an email to the head office ---------- */
function initEnquiryForm() {
  var form = document.getElementById("enquiry-form");
  if (!form) return;
  var status = document.getElementById("enquiry-status");
  var to = form.getAttribute("data-mailto");

  var pre = new URLSearchParams(window.location.search).get("service");
  if (pre) {
    var sel = form.querySelector("#f-service");
    Array.prototype.forEach.call(sel.options, function (o) {
      if (o.value === pre) sel.value = pre;
    });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    var v = function (id) {
      return (form.querySelector("#" + id).value || "").trim();
    };
    var subject = `Freight enquiry: ${v("f-from")} to ${v("f-to")} (${v("f-service")})`;
    var body = [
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
    window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    if (status) {
      status.hidden = false;
      status.innerHTML = `Thank you, ${$("<span>").text(v("f-name").split(" ")[0]).html()}. Your email app should now open with the enquiry ready to send to <a href="mailto:${to}">${to}</a>. If it does not, please call <a href="tel:+91-9350154841">+91-9350154841</a>.`;
    }
  });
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

/* ---------- Offices: cards and map pins highlight each other ---------- */
function initOfficeMap() {
  var map = document.querySelector(".net-map");
  if (!map) return;
  function mark(id) {
    Array.prototype.forEach.call(map.querySelectorAll("[data-for]"), function (el) {
      el.classList.toggle("is-active", el.getAttribute("data-for") === id);
    });
    map.classList.toggle("has-active", !!id);
  }
  Array.prototype.forEach.call(document.querySelectorAll("[data-office]"), function (card) {
    card.addEventListener("mouseenter", function () { mark(card.id); });
    card.addEventListener("focusin", function () { mark(card.id); });
    card.addEventListener("mouseleave", function () { mark(null); });
  });
  Array.prototype.forEach.call(map.querySelectorAll(".map-pin"), function (pin) {
    pin.addEventListener("mouseenter", function () { mark(pin.getAttribute("data-for")); });
    pin.addEventListener("focus", function () { mark(pin.getAttribute("data-for")); });
    pin.addEventListener("mouseleave", function () { mark(null); });
  });
}
