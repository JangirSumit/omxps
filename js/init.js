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

/* Contact details used by the quick-contact buttons and the enquiry form.
   whatsapp: number in international format, digits only (no + or spaces). */
var CONTACT = {
  phone: "+919350154841",
  phoneLabel: "+91-9350154841",
  whatsapp: "919350154841",
  whatsappGreeting: "Hello Omkara Transport, I would like a freight quote.",
};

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

$(document).ready(function () {
  initAnalytics();
  initYearsSince();
  $(".page-nav-bar").replaceWith(getNavBar());
  $(".page-footer").html(getFooterBar());
  $(".page-membership").replaceWith(getMembership());
  $(".page-cta").replaceWith(getCallToAction());
  $("body").append(getQuickContact());
  renderGalleryImages();
  renderHomeScreenGallery();

  if (window.OmkaraScenes) window.OmkaraScenes.mountAll();
  initMenu();
  initQuickContact();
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
        IBA-approved transporters (Code DLO-1879) since 1999, with our head
        office in Delhi and 22 branches across India's major cities and ports.
      </p>
      <p>
        Truckload freight, parcel service, heavy lift, over dimension cargo
        and port container movements on trailers, trucks, LCVs and
        containerized vehicles.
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
        Ph. <a href="tel:+919350154841">+91-9350154841</a>
        <a href="tel:+919311310041">+91-9311310041</a>
        <a href="tel:+917678698709">+91-7678698709</a>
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
      <p class="cta-p" data-fade>Send us your next road freight enquiry and compare our rates. We are confident you will find them competitive.</p>
      <div class="cta-actions" data-fade data-delay="0.15">
        <a class="btn btn-red mag" href="contact.html#enquiry"><span>Get a quote</span>${ARROW}</a>
        <a class="btn btn-ghost" href="tel:+91-9350154841">+91-9350154841</a>
        <a class="btn btn-ghost" href="mailto:md@omkaratransport.com">md@omkaratransport.com</a>
      </div>
    </div>
  </section>`;
}

/* ---------- Quick contact: WhatsApp everywhere, Call on phones ---------- */
var ICON_CHAT =
  '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>';
var ICON_PHONE =
  '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z"/></svg>';

function initQuickContact() {
  var root = document.documentElement;
  function update() {
    root.classList.toggle("qc-on", window.scrollY > 320);
  }
  update();
  window.addEventListener("scroll", update, { passive: true });
}

function getQuickContact() {
  return `
  <div class="qc" role="complementary" aria-label="Quick contact">
    <a class="qc-btn qc-call" href="tel:${CONTACT.phone}">${ICON_PHONE}<span>Call</span></a>
    <a class="qc-btn qc-wa" href="${whatsappLink()}" target="_blank" rel="noopener">${ICON_CHAT}<span>WhatsApp<span class="sr-only"> (opens in a new tab)</span></span></a>
  </div>`;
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

/* ---------- Enquiry form ----------
   Sends through Web3Forms when WEB3FORMS_ACCESS_KEY is set; otherwise (or if
   sending fails) opens the visitor's email app. "Send on WhatsApp" always
   works and needs no account. */
function escapeHtml(s) {
  var d = document.createElement("div");
  d.textContent = s;
  return d.innerHTML;
}

function initEnquiryForm() {
  var form = document.getElementById("enquiry-form");
  if (!form) return;
  var status = document.getElementById("enquiry-status");
  var to = form.getAttribute("data-mailto");
  var sendBtn = form.querySelector('button[type="submit"]');
  var waBtn = form.querySelector("[data-enquiry-whatsapp]");
  var callLink = `<a href="tel:${CONTACT.phone}">${CONTACT.phoneLabel}</a>`;

  var pre = new URLSearchParams(window.location.search).get("service");
  if (pre) {
    var sel = form.querySelector("#f-service");
    Array.prototype.forEach.call(sel.options, function (o) {
      if (o.value === pre) sel.value = pre;
    });
  }

  function v(id) {
    return (form.querySelector("#" + id).value || "").trim();
  }
  function subject() {
    return `Freight enquiry: ${v("f-from")} to ${v("f-to")} (${v("f-service")})`;
  }
  function body() {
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
  }
  function firstName() {
    return escapeHtml(v("f-name").split(" ")[0]);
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
  function openEmailApp() {
    track("generate_lead", { method: "email_app", service: v("f-service") });
    window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject())}&body=${encodeURIComponent(body())}`;
    say(`Thank you, ${firstName()}. Your email app should now open with the enquiry ready to send to <a href="mailto:${to}">${to}</a>. If it does not, please call ${callLink} or use WhatsApp.`);
  }
  function busy(on) {
    form.setAttribute("aria-busy", String(on));
    if (sendBtn) {
      sendBtn.disabled = on;
      sendBtn.querySelector("span").textContent = on ? "Sending…" : "Send enquiry";
    }
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!valid()) return;

    // Honeypot: real visitors never see or tick this box.
    var trap = form.querySelector('[name="botcheck"]');
    if (trap && trap.checked) return;

    if (!WEB3FORMS_ACCESS_KEY || !window.fetch) {
      openEmailApp();
      return;
    }

    var name = firstName();
    busy(true);
    fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: WEB3FORMS_ACCESS_KEY,
        subject: subject(),
        from_name: "Omkara Transport website",
        name: v("f-name"),
        company: v("f-company"),
        phone: v("f-phone"),
        email: v("f-email"),
        pickup_city: v("f-from"),
        delivery_city: v("f-to"),
        service: v("f-service"),
        message: body(),
      }),
    })
      .then(function (res) {
        return res.json().then(function (data) {
          if (!res.ok || !data.success) throw new Error(data.message || "Send failed");
        });
      })
      .then(function () {
        track("generate_lead", { method: "form", service: v("f-service") });
        form.reset();
        say(`Thank you, ${name}. Your enquiry has reached our head office and our team will contact you shortly. For anything urgent, call ${callLink}.`);
      })
      .catch(function () {
        say(
          `Sorry, the enquiry could not be sent just now. Please <a href="${whatsappLink(subject() + "\n\n" + body())}" target="_blank" rel="noopener">send it on WhatsApp</a>, email <a href="mailto:${to}?subject=${encodeURIComponent(subject())}&body=${encodeURIComponent(body())}">${to}</a> or call ${callLink}.`,
          true
        );
      })
      .then(function () {
        busy(false);
      });
  });

  if (waBtn) {
    waBtn.addEventListener("click", function () {
      if (!valid()) return;
      track("generate_lead", { method: "whatsapp", service: v("f-service") });
      window.open(whatsappLink(subject() + "\n\n" + body()), "_blank", "noopener");
      say(`Thank you, ${firstName()}. WhatsApp should now open with your enquiry ready to send. If it does not, please call ${callLink}.`);
    });
  }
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
