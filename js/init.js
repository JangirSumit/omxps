/**
 * Omkara Transport — site shell and shared content.
 *
 * Renders the shared header, full-screen menu, journey rail, footer,
 * membership block and closing call-to-action into each page, builds the
 * photo galleries, and wires the lightbox, enquiry form and office map.
 * Animations live in js/motion.js; illustrated scenes in js/scenes.js.
 */
var NAV_LINKS = [
  { href: "index.html", label: "Home", hi: "होम", page: "home" },
  { href: "services.html", label: "Services", hi: "सेवाएँ", page: "services" },
  { href: "gallery.html", label: "Gallery", hi: "गैलरी", page: "gallery" },
  { href: "offices.html", label: "Our Offices", hi: "हमारे कार्यालय", page: "offices" },
  { href: "about.html", label: "About Us", hi: "हमारे बारे में", page: "about" },
  { href: "track.html", label: "Track", hi: "ट्रैक करें", page: "track" },
  { href: "contact.html", label: "Contact Us", hi: "संपर्क करें", page: "contact" },
];

/* Footer-only links. */
var FOOTER_LINKS = [{ href: "careers.html", label: "Careers", hi: "करियर" }];

var SERVICE_LINKS = [
  { href: "truckload-transport.html", label: "Truckload Transport", hi: "ट्रकलोड परिवहन" },
  { href: "parcel-service.html", label: "Parcel Service", hi: "पार्सल सेवा" },
  { href: "container-transport.html", label: "Container Transport", hi: "कंटेनर परिवहन" },
  { href: "heavy-lift-odc.html", label: "Heavy Lift & ODC", hi: "हेवी लिफ्ट और ODC" },
  { href: "heavy-lift-odc.html#project-handling", label: "Project Handling", hi: "प्रोजेक्ट हैंडलिंग" },
  { href: "truckload-transport.html#supply-chain", label: "Supply Chain Management", hi: "सप्लाई चेन मैनेजमेंट" },
];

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

/* ---------- Language ----------
   Pages with <html lang="hi"> get the Hindi shell. HINDI_PAGES maps each
   English page to its Hindi version; links to other pages stay in English. */
var LANG = document.documentElement.lang === "hi" ? "hi" : "en";
var HINDI_PAGES = {
  "index.html": "hi.html",
  "services.html": "services-hi.html",
  "contact.html": "contact-hi.html",
  "privacy.html": "privacy-hi.html",
};

var STRINGS = {
  en: {
    skip: "Skip to content",
    home: "Omkara Transport home",
    quote: "Get a Quote",
    quoteLower: "Get a quote",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    tagline: "The Professional Carriers with Personal Care",
    footAbout: "About Us",
    footAbout1: "IBA-approved transporters (Code DLO-1879) since 1999, with our head office in Delhi and 22 branches across India's major cities and ports.",
    footAbout2: "Truckload freight, parcel service, heavy lift, over dimension cargo and port container movements on trailers, trucks, LCVs and containerized vehicles.",
    footConnect: "Connect",
    footServices: "Services",
    footHq: "Headquarters",
    phoneShort: "Ph.",
    website: "Website",
    email: "Email",
    iba: "IBA Approved, Code DLO-1879",
    privacy: "Privacy Policy",
    langTo: "हिंदी में देखें · View in Hindi",
    langToHome: "हिंदी वेबसाइट देखें (यह पेज अभी केवल अंग्रेज़ी में है) · Hindi website",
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
    greetingFor: function (svc) {
      return `Hello Omkara Transport, I would like a quote for ${svc}.`;
    },
    greetingTrack: "Hello Omkara Transport, I would like a status update on my consignment. LR/GR number: ",
    odc: "Over Dimension Consignment",
    odcAlt: "Over dimension consignment moved by Omkara Transport",
    openPhoto: function (n) {
      return `Open gallery photo ${n}`;
    },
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
  },
  hi: {
    skip: "मुख्य सामग्री पर जाएँ",
    home: "ओमकारा ट्रांसपोर्ट होम",
    quote: "कोटेशन लें",
    quoteLower: "कोटेशन लें",
    openMenu: "मेनू खोलें",
    closeMenu: "मेनू बंद करें",
    tagline: "पेशेवर परिवहन, व्यक्तिगत देखभाल के साथ",
    footAbout: "हमारे बारे में",
    footAbout1: "1999 से IBA-स्वीकृत ट्रांसपोर्टर (कोड DLO-1879), दिल्ली में प्रधान कार्यालय और भारत के प्रमुख शहरों व बंदरगाहों में 22 शाखाएँ।",
    footAbout2: "ट्रेलर, ट्रक, LCV और कंटेनर वाहनों से ट्रकलोड माल, पार्सल सेवा, हेवी लिफ्ट, ओवर डायमेंशन कार्गो और बंदरगाह कंटेनर परिवहन।",
    footConnect: "लिंक",
    footServices: "सेवाएँ",
    footHq: "मुख्यालय",
    phoneShort: "फ़ोन",
    website: "वेबसाइट",
    email: "ईमेल",
    iba: "IBA स्वीकृत, कोड DLO-1879",
    privacy: "गोपनीयता नीति",
    langTo: "View in English · अंग्रेज़ी में देखें",
    developedBy: "निर्माण",
    associations: "संगठन",
    membership: "हमारी सदस्यता",
    ctaLabel: "संपर्क करें",
    cta1: "आपका माल,",
    cta2: "हमारी ज़िम्मेदारी।",
    ctaP: "अपनी अगली रोड फ्रेट पूछताछ हमें भेजें और हमारी दरों की तुलना करें। हमें विश्वास है कि आप उन्हें प्रतिस्पर्धी पाएँगे।",
    quick: "त्वरित संपर्क",
    call: "कॉल करें",
    newTab: " (नए टैब में खुलता है)",
    greeting: "नमस्ते ओमकारा ट्रांसपोर्ट, मुझे माल भाड़े का कोटेशन चाहिए।",
    greetingFor: function (svc) {
      return `नमस्ते ओमकारा ट्रांसपोर्ट, मुझे ${svc} के लिए कोटेशन चाहिए।`;
    },
    greetingTrack: "नमस्ते ओमकारा ट्रांसपोर्ट, मुझे अपने माल की स्थिति जाननी है। LR/GR नंबर: ",
    odc: "ओवर डायमेंशन कंसाइनमेंट",
    odcAlt: "ओमकारा ट्रांसपोर्ट द्वारा ले जाया गया ओवर डायमेंशन कंसाइनमेंट",
    openPhoto: function (n) {
      return `गैलरी फ़ोटो ${n} खोलें`;
    },
    viewer: "फ़ोटो व्यूअर",
    closeViewer: "फ़ोटो व्यूअर बंद करें",
    prevImage: "पिछली फ़ोटो",
    nextImage: "अगली फ़ोटो",
    pauseClip: "सड़क वाली क्लिप रोकें",
    playClip: "सड़क वाली क्लिप चलाएँ",
    sending: "भेजा जा रहा है…",
    enquiryNoun: "पूछताछ",
    sendEnquiry: "पूछताछ भेजें",
    enquirySent: "आपकी पूछताछ हमारे प्रधान कार्यालय तक पहुँच गई है और हमारी टीम जल्द ही आपसे संपर्क करेगी।",
    msgEmailApp: function (name, noun, to, call) {
      return `धन्यवाद, ${name}। आपका ईमेल ऐप अब आपकी ${noun} के साथ खुलना चाहिए, जो <a href="mailto:${to}">${to}</a> को भेजने के लिए तैयार है। अगर ऐसा न हो, तो कृपया ${call} पर कॉल करें या WhatsApp करें।`;
    },
    msgSent: function (name, sent, call) {
      return `धन्यवाद, ${name}। ${sent} किसी भी ज़रूरी काम के लिए ${call} पर कॉल करें।`;
    },
    msgFailed: function (noun, wa, mail, to, call) {
      return `क्षमा करें, आपकी ${noun} अभी नहीं भेजी जा सकी। कृपया इसे <a href="${wa}" target="_blank" rel="noopener">WhatsApp पर भेजें</a>, <a href="${mail}">${to}</a> पर ईमेल करें या ${call} पर कॉल करें।`;
    },
    msgWhatsapp: function (name, noun, call) {
      return `धन्यवाद, ${name}। WhatsApp अब आपकी ${noun} के साथ खुलना चाहिए। अगर ऐसा न हो, तो कृपया ${call} पर कॉल करें।`;
    },
  },
};

function t(key) {
  var v = STRINGS[LANG][key] !== undefined ? STRINGS[LANG][key] : STRINGS.en[key];
  return typeof v === "function" ? v.apply(null, Array.prototype.slice.call(arguments, 1)) : v;
}

function label(link) {
  return LANG === "hi" && link.hi ? link.hi : link.label;
}

/* On Hindi pages, point links at the Hindi version of a page when one exists. */
function localHref(href) {
  if (LANG !== "hi") return href;
  var m = href.match(/^([^?#]*)(.*)$/);
  return (HINDI_PAGES[m[1]] || m[1]) + m[2];
}

/* EN | हिं toggle. It links to the same page in the other language (from the
   page's hreflang links); an English-only page links to the Hindi home page. */
function languageSwitch() {
  var other = LANG === "hi" ? "en" : "hi";
  var link = document.querySelector('link[rel="alternate"][hreflang="' + other + '"]');
  var file = link ? link.getAttribute("href").split("/").pop() || "index.html" : other === "hi" ? "hi.html" : "index.html";
  var title = link ? t("langTo") : t("langToHome");
  return `<a class="lang-sw" href="${file}" hreflang="${other}" title="${title}" aria-label="${title}">` +
    `<i aria-hidden="true"></i><span lang="en"${LANG === "en" ? ' class="on"' : ""}>EN</span>` +
    `<span lang="hi"${LANG === "hi" ? ' class="on"' : ""}>हिं</span></a>`;
}

/* Slide the toggle's knob across before leaving the page. */
function initLanguageSwitch() {
  // The letters of "हिं" come from fonts/devanagari-hi.woff2 (see css/style.css).
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a.lang-sw");
    if (!a || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    a.classList.add("go");
    setTimeout(function () {
      location.href = a.href;
    }, 260);
  });
  // Coming back with the browser's back button: reset the knob.
  window.addEventListener("pageshow", function () {
    Array.prototype.forEach.call(document.querySelectorAll(".lang-sw.go"), function (a) {
      a.classList.remove("go");
    });
  });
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
  replaceWithHtml(".page-cta", getCallToAction());
  appendHtml("body", getQuickContact());
  renderGalleryImages();
  renderHomeScreenGallery();

  if (window.OmkaraScenes) window.OmkaraScenes.mountAll();
  initMenu();
  initLanguageSwitch();
  initQuickContact();
  initLightbox();
  initEnquiryForm();
  initTrackForm();
  initCareersForm();
  initEstimator();
  initWhatsappLinks();
  initOfficeMap();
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
    return `<a href="${localHref(l.href)}"${on ? ' class="on" aria-current="page"' : ""}><span>${label(l)}</span></a>`;
  }).join("");
  var menuLinks = NAV_LINKS.map(function (l, i) {
    var on = l.page === page;
    return `<a href="${localHref(l.href)}" style="--i:${i}"${on ? ' aria-current="page"' : ""}><span class="disp">${label(l)}</span>${ARROW}</a>`;
  }).join("");
  var sw = languageSwitch();

  return `
  <a class="skip-link" href="#main">${t("skip")}</a>
  <header id="hdr" class="hdr">
    <div class="hdr-in">
      <a id="logo-container" href="${localHref("index.html")}" class="logo-plate" aria-label="${t("home")}">
        <img src="./content/web/logo-omkara-header.png" alt="Omkara Transport Pvt. Ltd. — The Professional Carrier With Personal Care" width="330" height="106" />
      </a>
      <nav class="hnav" aria-label="Main">${links}</nav>
      ${sw}
      <a href="${localHref("contact.html")}#enquiry" class="hcta"><span>${t("quote")}</span>${ARROW}</a>
      <button type="button" class="burger" aria-expanded="false" aria-controls="nav-mobile" aria-label="${t("openMenu")}"><span></span><span></span></button>
    </div>
  </header>
  <div id="nav-mobile" class="menu" aria-hidden="true" inert>
    <nav aria-label="Menu" class="menu-in">${menuLinks}</nav>
    <div class="menu-foot">
      <p class="menu-lang">${sw}</p>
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
    return `<li><a href="${localHref(l.href)}">${label(l)}</a></li>`;
  }).join("");
  var services = SERVICE_LINKS.map(function (s) {
    return `<li><a href="${s.href}">${label(s)}</a></li>`;
  }).join("");
  var tag = `<span class="serif">${t("tagline")}</span><i aria-hidden="true">✦</i>`;

  return `
  <div class="foot-marq" aria-hidden="true"><div>${tag}${tag}${tag}${tag}</div></div>
  <div class="wrap foot-grid">
    <div class="foot-about">
      <a href="${localHref("index.html")}" class="logo-plate big" aria-label="${t("home")}">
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
    <div class="foot-col">
      <h2 class="foot-h">${t("footServices")}</h2>
      <ul>${services}</ul>
    </div>
    <div class="foot-col foot-hq">
      <h2 class="foot-h">${t("footHq")}</h2>
      <p><b>Omkara Transport P Ltd</b><br />${t("tagline")}</p>
      <address>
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
    <span>© ${new Date().getFullYear()} Omkara Transport Pvt. Ltd. · ${t("iba")} · <a href="${localHref("privacy.html")}">${t("privacy")}</a></span>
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
  <section class="sec sec-paper members" data-label="${t("membership")}">
    <div class="wrap">
      <div class="sec-head">
        <p class="kicker" data-fade>${t("associations")}</p>
        <h2 class="h-lg"><span class="disp" data-split>${t("membership")}</span></h2>
      </div>
      <ul class="members-grid">${cards}</ul>
    </div>
  </section>`;
}

function getCallToAction() {
  return `
  <section class="cta-sun" data-label="${t("ctaLabel")}">
    <div class="sun-scene" data-scene="sunrise"></div>
    <div class="cta-in wrap">
      <h2 class="cta-h">
        <span class="disp" data-split>${t("cta1")}</span>
        <span class="serif" data-split data-delay="0.15">${t("cta2")}</span>
      </h2>
      <p class="cta-p" data-fade>${t("ctaP")}</p>
      <div class="cta-actions" data-fade data-delay="0.15">
        <a class="btn btn-red mag" href="${localHref("contact.html")}#enquiry"><span>${t("quoteLower")}</span>${ARROW}</a>
        <a class="btn btn-ghost" href="tel:+91-9350154841">+91-9350154841</a>
        <a class="btn btn-ghost" href="mailto:md@omkaratransport.com">md@omkaratransport.com</a>
      </div>
    </div>
  </section>`;
}

/* ---------- Quick contact: WhatsApp everywhere, Call on phones ---------- */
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

/* WhatsApp glyph (Simple Icons, CC0): recognised at a glance, unlike a plain bubble. */
var ICON_WHATSAPP =
  '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.304-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg>';

/* The ready-typed WhatsApp message follows the page, so the team knows
   what the visitor wants before they reply. */
function quickContactGreeting() {
  if (currentPage() === "track") {
    return t("greetingTrack");
  }
  var file = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();
  if (file === "odc-projects.html") file = "heavy-lift-odc.html"; // case studies: ODC enquiries
  var svc = SERVICE_LINKS.filter(function (s) {
    return s.href === file;
  })[0];
  return svc ? t("greetingFor", label(svc)) : t("greeting");
}

function getQuickContact() {
  return `
  <div class="qc" role="complementary" aria-label="${t("quick")}">
    <a class="qc-btn qc-call" href="tel:${CONTACT.phone}">${ICON_PHONE}<span>${t("call")}</span></a>
    <a class="qc-btn qc-wa" href="${whatsappLink(quickContactGreeting())}" target="_blank" rel="noopener">${ICON_WHATSAPP}<span>WhatsApp<span class="sr-only">${t("newTab")}</span></span></a>
  </div>`;
}

/* ---------- Galleries ---------- */
/* Originals stay in content/gallery; the site serves lighter copies from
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

/* Thumbnail sizes (width, height), so the grid keeps its shape while photos
   load. ODC: in photo order. Random: keyed by file number, because some
   numbers were removed. Update these if gallery photos change. */
var THUMB_SIZES = {
  ODC: [[720,540],[720,540],[324,720],[324,720],[720,324],[324,720],[324,720],[324,720],[720,324],[540,720],[540,720],[720,540],[720,540],[540,720],[540,720],[540,720],[540,720],[720,540],[720,540]],
  Random: {1:[720,290],2:[349,720],3:[349,720],4:[349,720],5:[349,720],6:[349,720],7:[349,720],8:[349,720],9:[720,291],15:[720,291],16:[720,291],17:[349,720],22:[720,480],23:[720,495],24:[405,720]},
};

/* "Others" photos shown on the gallery page, in display order (file numbers
   in content/web/gallery/Random; 10-14 and 18-21 were taken out). */
var RANDOM_PHOTOS = [22, 1, 2, 3, 4, 5, 6, 7, 8, 9, 24, 15, 16, 17, 23];

function sizeAttrs(folder, n) {
  var sizes = THUMB_SIZES[folder];
  var wh = sizes && (Array.isArray(sizes) ? sizes[n - 1] : sizes[n]);
  return wh ? `width="${wh[0]}" height="${wh[1]}"` : "";
}

/* n is the position shown to visitors; fileN (optional) the photo's file
   number when it differs. */
function galleryItem(folder, file, n, total, group, caption, fileN) {
  var full = webImage(folder, file, false);
  var src = webImage(folder, file, true);
  return `
    <figure class="gal-item" data-fade data-delay="${((n - 1) % 3) * 0.08}">
      <a href="${full}" class="gal-link" data-lightbox="${group}" data-caption="${caption} · ${n} of ${total}" aria-label="Open ${caption} photo ${n} of ${total}">
        ${picture(src, `alt="${caption} photo ${n} by Omkara Transport" ${sizeAttrs(folder, fileN || n)} loading="lazy" decoding="async"`)}
      </a>
    </figure>`;
}

function renderGalleryImages() {
  if (!document.querySelector(".img-gallery-odc") && !document.querySelector(".img-gallery-random")) {
    return;
  }
  renderODCImages();
  renderRandomImages();
  Array.prototype.forEach.call(document.querySelectorAll(".gal-loading"), function (el) {
    el.remove();
  });
}

function setText(selector, text) {
  var el = document.querySelector(selector);
  if (el) el.textContent = text;
}

function renderODCImages() {
  var total = 19;
  var odc = "";
  for (let n = 1; n <= total; n++) {
    odc += galleryItem("ODC", `ODC (${n}).jpeg`, n, total, "odc", "Over Dimension Consignment");
  }
  appendHtml(".img-gallery-odc .gal-grid", odc);
  setText(".img-gallery-odc .gal-count", total + " photos");
}

function renderRandomImages() {
  var total = RANDOM_PHOTOS.length;
  var html = "";
  RANDOM_PHOTOS.forEach(function (file, i) {
    html += galleryItem("Random", `Random (${file}).jpg`, i + 1, total, "others", "Omkara on the road", file);
  });
  appendHtml(".img-gallery-random .gal-grid", html);
  setText(".img-gallery-random .gal-count", total + " photos");
}

function renderHomeScreenGallery() {
  var target = document.querySelector(".home-screen-gallery");
  if (!target) {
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
        <a href="${full}" class="hg-frame" data-reveal data-lightbox="home" data-caption="${t("odc")}" aria-label="${t("openPhoto", i + 1)}">
          ${picture(src, `alt="${t("odcAlt")}" ${sizeAttrs("ODC", n)} data-zoom loading="lazy" decoding="async"`)}
        </a>
      </figure>`;
    })
    .join("");

  target.insertAdjacentHTML("beforeend", gallery);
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
    cap.textContent = a.dataset.caption || "";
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
    list = Array.prototype.slice.call(document.querySelectorAll('[data-lightbox="' + group + '"]'));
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
  // Links such as the parcel estimator can pass the lane and load along.
  [["from", "#f-from"], ["to", "#f-to"], ["load", "#f-load"]].forEach(function (p) {
    var val = params.get(p[0]);
    if (val) form.querySelector(p[1]).value = val.slice(0, 300);
  });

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

/* ---------- Parcel cost estimator ----------
   Indicative only: weight x the published starting rate for the lanes it
   lists. The button carries the lane and weight into the enquiry form. */
function initEstimator() {
  Array.prototype.forEach.call(document.querySelectorAll("[data-estimator]"), function (box) {
    var rate = parseFloat(box.getAttribute("data-rate"));
    var from = box.querySelector("[data-est-from]");
    var to = box.querySelector("[data-est-to]");
    var kg = box.querySelector("[data-est-kg]");
    var out = box.querySelector("[data-est-value]");
    var quote = box.querySelector("[data-est-quote]");
    var money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
    var tracked = false;

    function update() {
      var w = Math.max(0, Math.round(parseFloat(kg.value) || 0));
      out.textContent = w ? money.format(w * rate) : "—";
      var q = new URLSearchParams({
        service: "Parcel Service",
        from: from.value,
        to: to.value,
        load: w ? `Approx. ${w} kg (estimate on the website: ${money.format(w * rate)})` : "",
      });
      quote.href = "contact.html?" + q.toString() + "#enquiry";
    }
    [from, to, kg].forEach(function (el) {
      el.addEventListener("input", function () {
        update();
        if (!tracked) {
          track("use_estimator", { page: currentPage() });
          tracked = true;
        }
      });
    });
    update();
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
    return cfg.body(v) + (LANG === "hi" ? "\n\n(Sent from the Hindi website)" : "");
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

/* Start last, once every value and function above is defined. */
if (document.readyState === "loading" && !document.querySelector("footer.page-footer")) {
  // Only if this script is ever moved above the page content.
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
