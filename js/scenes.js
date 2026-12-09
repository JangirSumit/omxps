/**
 * Omkara Transport — illustrated SVG scenes.
 *
 * Painted, decorative scenes ported from the new Omkara design reference
 * (night highway, sunrise, port, heavy cargo, fleet vehicles, India map).
 * Every scene is decorative (aria-hidden) except the India map, which is
 * built from the real branch list on the Offices page.
 *
 * Usage: <div class="scene" data-scene="hero"></div>, then
 * OmkaraScenes.mountAll() (called from init.js).
 */
(function (global) {
  "use strict";

  var RED = "#E10A0A";
  var LOGO = "./content/logo%20omkara%20bg.png";
  var seed = 7;
  function rnd() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  function times(n, fn) {
    var out = "";
    for (var i = 0; i < n; i++) out += fn(i);
    return out;
  }
  function each(arr, fn) {
    return arr.map(fn).join("");
  }
  function f2(n) {
    return Math.round(n * 100) / 100;
  }

  /* ---------- The Omkara rig, drawn once and reused ---------- */
  function wheel(x, y, r) {
    r = r || 29;
    return `<g transform="translate(${x} ${y})"><g class="spin"><circle r="${r}" fill="#0E0F12" stroke="#2D2F36" stroke-width="5"/>${each(
      [0, 72, 144, 216, 288],
      (a) =>
        `<line x1="0" y1="0" x2="${f2(Math.cos((a * Math.PI) / 180) * r * 0.62)}" y2="${f2(
          Math.sin((a * Math.PI) / 180) * r * 0.62
        )}" stroke="#4A4E57" stroke-width="3"/>`
    )}<circle r="${f2(r * 0.36)}" fill="#8C919B"/></g></g>`;
  }

  function rig(beam) {
    return `<g>
    <ellipse cx="330" cy="250" rx="380" ry="16" fill="#000" opacity=".55"/>
    ${beam ? `<path d="M660 148 L1100 70 L1100 300Z" fill="url(#beam)"/>` : ""}
    <rect x="0" y="0" width="486" height="196" rx="4" fill="url(#box)"/>
    <rect x="0" y="174" width="486" height="22" fill="#B9B9B3"/>
    <rect x="0" y="156" width="486" height="10" fill="${RED}"/>
    <image href="${LOGO}" x="85" y="24" width="316" height="128" preserveAspectRatio="xMidYMid meet"/>
    <rect x="-6" y="160" width="8" height="22" rx="2" fill="#FF2A2A"/>
    <path d="M494 196 V64 Q494 44 514 44 H588 Q606 44 618 62 L652 118 Q658 128 658 142 V196Z" fill="url(#cab)"/>
    <path d="M586 60 H606 Q612 60 616 68 L642 116 H586Z" fill="#1B232F"/>
    <path d="M606 64 L636 116" stroke="#5B6B80" stroke-width="2" opacity=".7"/>
    <path d="M560 68 V186" stroke="#7E0505" stroke-width="2"/>
    <rect x="496" y="50" width="5" height="140" fill="#fff" opacity=".16"/>
    <rect x="636" y="166" width="28" height="30" rx="3" fill="#24252A"/>
    <rect x="650" y="144" width="10" height="14" rx="2" fill="#FFF6DC"/>
    <rect x="8" y="192" width="650" height="14" fill="#1E1F24"/>
    ${wheel(120, 220)}${wheel(190, 220)}${wheel(600, 220)}
  </g>`;
  }

  var rigDefs = `
   <linearGradient id="beam" x1="0" x2="1"><stop offset="0" stop-color="#FFF4D6" stop-opacity=".55"/><stop offset="1" stop-color="#FFF4D6" stop-opacity="0"/></linearGradient>
   <linearGradient id="box" x1="0" y1="0" x2="0" y2="1"><stop offset=".7" stop-color="#FFFFFF"/><stop offset="1" stop-color="#D9D9D4"/></linearGradient>
   <linearGradient id="cab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2231C"/><stop offset="1" stop-color="#9E0606"/></linearGradient>
   <linearGradient id="tR" x1="0" x2="1"><stop offset="0" stop-color="#FF2A2A" stop-opacity="0"/><stop offset="1" stop-color="#FF2A2A"/></linearGradient>
   <linearGradient id="tW" x1="0" x2="1"><stop offset="0" stop-color="#FFE7B8" stop-opacity="0"/><stop offset="1" stop-color="#FFE7B8"/></linearGradient>`;

  /* ---------- Home hero: one overnight run on the national highway ---------- */
  function hero() {
    seed = 11;
    var stars = [];
    for (var i = 0; i < 90; i++) stars.push([rnd() * 1920, rnd() * 520, rnd() * 1.4 + 0.4, rnd() * 0.6 + 0.2]);
    var city = [];
    for (var j = 0; j < 140; j++) city.push([rnd() * 1920, 742 + rnd() * 38, rnd() * 6 + 2, rnd()]);
    return `<svg class="hero-scene" viewBox="0 0 1920 1080" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" focusable="false">
   <defs>${rigDefs}
    <linearGradient id="hsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050608"/><stop offset=".5" stop-color="#0D0E15"/><stop offset=".7" stop-color="#25131A"/><stop offset=".78" stop-color="#4A1916"/></linearGradient>
    <radialGradient id="hglow" cx=".7" cy=".74" r=".42"><stop offset="0" stop-color="#E10A0A" stop-opacity=".32"/><stop offset="1" stop-color="#E10A0A" stop-opacity="0"/></radialGradient>
    <radialGradient id="moon"><stop offset=".55" stop-color="#F4EFE4"/><stop offset=".62" stop-color="#F4EFE4" stop-opacity=".25"/><stop offset="1" stop-color="#F4EFE4" stop-opacity="0"/></radialGradient>
    <linearGradient id="mf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#221F29"/><stop offset="1" stop-color="#15141B"/></linearGradient>
    <linearGradient id="fog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9C7C0" stop-opacity="0"/><stop offset=".6" stop-color="#E9C7C0" stop-opacity=".07"/><stop offset="1" stop-color="#E9C7C0" stop-opacity="0"/></linearGradient>
   </defs>
   <rect width="1920" height="1080" fill="url(#hsky)"/>
   <rect width="1920" height="1080" fill="url(#hglow)"/>
   <g data-depth="0.08">${each(stars, (s) => `<circle cx="${f2(s[0])}" cy="${f2(s[1])}" r="${f2(s[2])}" fill="#fff" opacity="${f2(s[3])}"/>`)}<circle cx="1400" cy="200" r="100" fill="url(#moon)"/></g>
   <g data-depth="0.18"><path d="M0 780 V650 C180 610 300 530 460 570 C620 610 700 505 880 545 C1040 580 1160 470 1340 525 C1500 565 1620 505 1920 560 V780Z" fill="url(#mf)"/><rect y="640" width="1920" height="150" fill="url(#fog)"/></g>
   <g data-depth="0.32">${each(
     city,
     (c) => `<rect x="${f2(c[0])}" y="${f2(c[1])}" width="${f2(c[2])}" height="2.5" fill="${c[3] > 0.86 ? "#FF3B30" : "#F6D9A2"}" opacity=".55"/>`
   )}
    <path d="M0 840 V772 C240 732 420 760 640 746 C900 728 1100 770 1360 752 C1600 736 1760 760 1920 748 V840Z" fill="#0E0E13"/></g>
   <g data-depth="0.55">
    <rect y="818" width="1920" height="6" fill="#3A3D45"/>
    ${times(25, (i) => `<rect x="${i * 80}" y="818" width="4" height="20" fill="#2B2D34"/>`)}
    <rect y="836" width="1920" height="160" fill="#16171C"/><rect y="836" width="1920" height="5" fill="#30323A"/>
    <line x1="0" x2="1920" y1="916" y2="916" stroke="#565A63" stroke-width="5" stroke-dasharray="80 60" class="dash"/>
    <path d="M-50 884 C 500 872 900 870 1010 880" stroke="url(#tR)" stroke-width="5" fill="none"/>
    <path d="M-50 900 C 400 894 700 893 980 896" stroke="url(#tR)" stroke-width="3" fill="none" opacity=".5"/>
    <path d="M-50 948 C 600 944 1100 950 1500 940" stroke="url(#tW)" stroke-width="4" fill="none" opacity=".35"/>
    <path d="M200 962 C 700 960 1200 966 1700 956" stroke="url(#tW)" stroke-width="3" fill="none" opacity=".22"/>
    <g id="heroRigS"><g id="heroRig"><g transform="translate(1010 652)">${rig(true)}</g></g></g>
   </g>
   <g data-depth="0.9"><path d="M0 1080 V1002 C400 986 800 1012 1200 996 C1500 986 1700 1002 1920 992 V1080Z" fill="#070709"/></g>
  </svg>`;
  }

  /* ---------- Closing: sunrise over the highway ---------- */
  function sunrise() {
    return `<svg viewBox="0 0 1920 1000" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
    <defs><linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0A0A0D"/><stop offset=".35" stop-color="#2A1218"/><stop offset=".6" stop-color="#9E2A1E"/><stop offset=".76" stop-color="#F07A3A"/><stop offset=".82" stop-color="#FFC37E"/></linearGradient>
    <radialGradient id="sunG"><stop offset=".5" stop-color="#FFE9C2"/><stop offset=".62" stop-color="#FFD08A" stop-opacity=".5"/><stop offset="1" stop-color="#FFB060" stop-opacity="0"/></radialGradient></defs>
    <rect width="1920" height="1000" fill="url(#dawn)"/>
    <g data-sun><circle cx="960" cy="820" r="300" fill="url(#sunG)"/></g>
    <path d="M0 820 C 300 790 520 805 760 798 C 1000 790 1220 810 1500 796 C 1700 788 1820 800 1920 796 V1000 H0Z" fill="#3E1413"/>
    <path d="M0 860 C 400 846 800 866 1200 852 C 1500 842 1700 856 1920 848 V1000 H0Z" fill="#1E0B0D"/>
    <path d="M940 822 L980 822 L1500 1000 L420 1000Z" fill="#2A1012"/>
    <path d="M958 822 L962 822 L976 1000 L944 1000Z" fill="#FFD9A0" opacity=".5"/>
    <g transform="translate(925 808) scale(.12)"><rect x="0" y="0" width="300" height="180" fill="#0E0A0C"/><rect x="0" y="160" width="300" height="20" fill="${RED}"/></g>
   </svg>`;
  }

  /* ---------- About: milestone stone (company founded 1999) ---------- */
  function milestone() {
    return `<svg viewBox="0 0 600 440" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <defs><linearGradient id="msky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7C38C"/><stop offset=".6" stop-color="#F29A62"/><stop offset="1" stop-color="#E06A48"/></linearGradient></defs>
    <rect width="600" height="440" fill="url(#msky)"/>
    <circle cx="440" cy="250" r="54" fill="#FFF1D9"/>
    <path d="M0 300 C 150 270 300 290 600 262 V440 H0Z" fill="#B9553E"/>
    <path d="M0 340 C 200 320 400 345 600 318 V440 H0Z" fill="#6E2E2A"/>
    <path d="M260 440 L330 300 L345 300 L420 440Z" fill="#2B2226"/>
    <g transform="translate(110 182)"><path d="M0 200 V70 A70 70 0 0 1 140 70 V200Z" fill="#F7F5F0"/><path d="M0 92 V70 A70 70 0 0 1 140 70 V92Z" fill="${RED}"/>
     <text x="70" y="140" text-anchor="middle" font-family="Archivo, sans-serif" font-weight="800" font-size="26" fill="#1A1A1E">OMKARA</text>
     <text x="70" y="176" text-anchor="middle" font-family="Archivo, sans-serif" font-weight="700" font-size="24" fill="${RED}">1999</text>
     <rect x="-12" y="196" width="164" height="14" fill="#4B3A37"/></g>
   </svg>`;
  }

  /* ---------- Services: transportation at dusk ---------- */
  function ftl() {
    return `<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <defs><linearGradient id="fs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0F1220"/><stop offset=".38" stop-color="#5A2335"/><stop offset=".52" stop-color="#E2582C"/><stop offset=".58" stop-color="#F8B467"/></linearGradient>
    <radialGradient id="fsun"><stop offset=".4" stop-color="#FFE6B8"/><stop offset="1" stop-color="#FFE6B8" stop-opacity="0"/></radialGradient></defs>
    <rect width="1600" height="1000" fill="url(#fs)"/>
    <circle cx="800" cy="580" r="190" fill="url(#fsun)"/>
    <path d="M0 600 C 200 540 330 560 480 520 C 640 480 720 560 800 580 C 900 540 1040 470 1200 520 C 1360 560 1480 520 1600 540 V620 H0Z" fill="#5B2A3A"/>
    <path d="M0 640 C 300 600 520 630 800 598 C 1100 630 1300 600 1600 630 V700 H0Z" fill="#2E1A24"/>
    <rect y="596" width="1600" height="404" fill="#1A1418"/>
    <path d="M780 598 L820 598 L1340 1000 L260 1000Z" fill="#26252B"/>
    ${times(7, (i) => {
      var t = (i + 1) / 8, y = 600 + t * t * 400, h = 6 + t * 40, w = 2 + t * 14;
      return `<rect x="${f2(800 - w / 2)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h)}" fill="#F2E6C9" opacity=".75"/>`;
    })}
    <g transform="translate(800 790)"><rect x="-120" y="-150" width="240" height="160" rx="4" fill="#EFEEEA"/><rect x="-120" y="-150" width="240" height="160" fill="#F8B467" opacity=".18"/><rect x="-2" y="-146" width="4" height="140" fill="#C9C8C2"/><rect x="-120" y="-18" width="240" height="10" fill="${RED}"/>
     <rect x="-114" y="0" width="22" height="14" rx="2" fill="#FF3B30"/><rect x="92" y="0" width="22" height="14" rx="2" fill="#FF3B30"/><rect x="-128" y="10" width="256" height="18" fill="#141417"/>
     <rect x="-112" y="28" width="40" height="34" fill="#0B0B0D"/><rect x="72" y="28" width="40" height="34" fill="#0B0B0D"/>
     <ellipse cx="0" cy="66" rx="170" ry="12" fill="#000" opacity=".5"/><rect x="-110" y="70" width="220" height="60" fill="#FF3B30" opacity=".12"/></g>
   </svg>`;
  }

  /* ---------- Services: heavy lift / over-dimension cargo at night ---------- */
  function odc() {
    seed = 5;
    var lights = [];
    for (var i = 0; i < 40; i++) lights.push([rnd() * 1600, 380 + rnd() * 200]);
    return `<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <defs><linearGradient id="os" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#06070B"/><stop offset=".6" stop-color="#131624"/><stop offset=".7" stop-color="#2A1A22"/></linearGradient>
    <radialGradient id="amber"><stop offset="0" stop-color="#FF8A3D" stop-opacity=".9"/><stop offset="1" stop-color="#FF8A3D" stop-opacity="0"/></radialGradient>
    <linearGradient id="steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7C838F"/><stop offset="1" stop-color="#4B515C"/></linearGradient></defs>
    <rect width="1600" height="1000" fill="url(#os)"/>
    <path d="M0 640 V520 H120 V440 H160 V520 H300 V470 H420 V540 H560 V300 H600 V540 H760 V500 H980 V560 H1200 V420 H1240 V560 H1600 V640Z" fill="#0F1018"/>
    ${each(lights, (l) => `<rect x="${f2(l[0])}" y="${f2(l[1])}" width="4" height="4" fill="#FFCF8A" opacity=".5"/>`)}
    <circle cx="580" cy="300" r="6" fill="${RED}"/><circle cx="1220" cy="420" r="6" fill="${RED}"/>
    <rect y="640" width="1600" height="360" fill="#121216"/><rect y="640" width="1600" height="5" fill="#2E3037"/>
    <g transform="translate(140 400)">
     <path d="M0 240 H120 L150 270 H980 L1010 240 H1080 V262 H1004 L978 292 H152 L126 262 H0Z" fill="#2B2D33"/>
     <rect x="250" y="20" width="560" height="250" fill="url(#steel)"/>
     ${times(14, (i) => `<rect x="${262 + i * 39}" y="0" width="20" height="282" fill="#5C626D" stroke="#3E434C"/>`)}
     <rect x="330" y="-50" width="40" height="70" fill="#3A3E46"/><rect x="520" y="-50" width="40" height="70" fill="#3A3E46"/><rect x="690" y="-50" width="40" height="70" fill="#3A3E46"/>
     <rect x="250" y="20" width="560" height="10" fill="#9AA1AC"/>
     <path d="M1080 262 V130 Q1080 110 1100 110 H1180 Q1200 110 1210 128 L1246 190 Q1252 200 1252 214 V262Z" fill="${RED}"/><path d="M1174 126 H1194 L1226 186 H1174Z" fill="#1B232F"/>
     ${each(
       [60, 110, 200, 260, 320, 380, 440, 500, 560, 620, 680, 740, 800, 860, 920, 1200],
       (x) => `<g><circle cx="${x}" cy="296" r="22" fill="#0B0B0E" stroke="#34363D" stroke-width="4"/><circle cx="${x}" cy="296" r="7" fill="#7D828C"/></g>`
     )}
     <rect x="-20" y="150" width="8" height="100" fill="#ccc"/><path d="M-12 150 H60 V196 H-12Z" fill="#F2F2F2"/><path d="M-12 150 H24 V173 H-12Z M24 173 H60 V196 H24Z" fill="${RED}"/>
    </g>
    <circle cx="1440" cy="560" r="80" fill="url(#amber)" class="pulse"/><rect x="1400" y="560" width="90" height="60" rx="8" fill="#1C1D22"/><circle cx="1440" cy="556" r="9" fill="#FF8A3D"/>
    <circle cx="90" cy="600" r="70" fill="url(#amber)" class="pulse"/><circle cx="90" cy="600" r="8" fill="#FF8A3D"/>
   </svg>`;
  }

  /* ---------- Services: port, containers and supply chain ---------- */
  function ctr() {
    var cols = ["#3B4250", "#5C6470", RED, "#2C3139", "#7A6A55", "#4E5664", "#8E3B2F"];
    seed = 9;
    var stack = [];
    for (var c = 0; c < 9; c++) {
      var n = 2 + Math.floor(rnd() * 4);
      for (var r = 0; r < n; r++) stack.push([90 + c * 150, 560 - r * 62, cols[Math.floor(rnd() * cols.length)]]);
    }
    return `<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <defs><linearGradient id="cs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#141A2B"/><stop offset=".55" stop-color="#5A3040"/><stop offset=".68" stop-color="#C2553A"/></linearGradient>
    <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A2530"/><stop offset="1" stop-color="#0F1118"/></linearGradient></defs>
    <rect width="1600" height="1000" fill="url(#cs)"/>
    <rect y="600" width="1600" height="90" fill="url(#sea)"/>
    ${times(6, (i) => `<rect x="${200 + i * 220}" y="${620 + (i % 3) * 18}" width="${80 + i * 10}" height="3" fill="#F08B5A" opacity=".35"/>`)}
    ${each(
      [[260, 1], [760, 1.15], [1240, 0.95]],
      (p) =>
        `<g transform="translate(${p[0]} 0) scale(${p[1]} 1)" fill="none" stroke="#1A1C24" stroke-width="16"><path d="M0 620 V170 M120 620 V170 M-60 170 H320 M-60 230 H320 M0 400 L120 230 M120 400 L0 230"/><circle cx="310" cy="160" r="6" fill="${RED}" stroke="none"/></g>`
    )}
    ${each(
      stack,
      (b) =>
        `<g><rect x="${b[0]}" y="${b[1]}" width="140" height="58" fill="${b[2]}"/>${times(
          8,
          (j) => `<rect x="${b[0] + (j + 1) * 15}" y="${b[1] + 5}" width="3" height="48" fill="#000" opacity=".2"/>`
        )}</g>`
    )}
    <rect y="620" width="1600" height="380" fill="#121318"/><rect y="620" width="1600" height="4" fill="#2C2E35"/>
    <g transform="translate(420 600) scale(1.25)"><rect x="0" y="0" width="560" height="140" fill="${RED}"/>${times(
      34,
      (i) => `<rect x="${10 + i * 16}" y="6" width="3" height="128" fill="#000" opacity=".2"/>`
    )}
     <rect x="-6" y="140" width="580" height="12" fill="#26282E"/>
     <path d="M580 152 V40 Q580 22 598 22 H660 Q676 22 686 38 L712 90 Q716 98 716 110 V152Z" fill="#EDEDEA"/><path d="M656 36 H672 L698 88 H656Z" fill="#1B232F"/>
     ${each([60, 110, 420, 470, 520, 680], (x) => `<g><circle cx="${x}" cy="164" r="20" fill="#0B0B0E"/><circle cx="${x}" cy="164" r="7" fill="#7D828C"/></g>`)}</g>
   </svg>`;
  }

  /* ---------- Fleet vehicles (side elevation) ---------- */
  var VEHICLES = {
    lcv: { x0: 230, x1: 500, top: 120, k: "box", cw: 100, w: [300, 580] },
    container: { x0: 40, x1: 560, top: 82, k: "box", cw: 130, w: [120, 185, 250, 640] },
    open: { x0: 110, x1: 550, top: 150, k: "open", cw: 130, w: [180, 245, 310, 630] },
    trailer: { x0: 20, x1: 560, top: 100, k: "ctr", cw: 130, w: [70, 125, 180, 560, 630] },
  };
  function vehicle(kind, uid) {
    var v = VEHICLES[kind] || VEHICLES.open;
    var cx = v.x1 + 12, f = v.cw / 130, ct = v.cw < 130 ? 128 : 108;
    var X = (n) => f2(cx + n * f);
    var cab = `M${cx} 206 V${ct + 16} Q${cx} ${ct} ${X(16)} ${ct} H${X(86)} Q${X(102)} ${ct} ${X(110)} ${ct + 16} L${X(128)} ${ct + 62} Q${X(132)} ${ct + 70} ${X(132)} ${ct + 82} V206Z`;
    var win = `M${X(80)} ${ct + 12} H${X(97)} L${X(118)} ${ct + 58} H${X(80)}Z`;
    var gid = "vbox-" + uid;
    var body = "";
    var W;
    if (v.k === "box") {
      W = v.x1 - v.x0;
      var lw = Math.min(250, W * 0.55, (172 - v.top) * 2.15);
      body = `<rect x="${v.x0}" y="${v.top}" width="${W}" height="${200 - v.top}" fill="url(#${gid})" stroke="#1B1C20" stroke-width="1.5"/><rect x="${v.x0}" y="180" width="${W}" height="8" fill="${RED}"/><image href="${LOGO}" x="${f2(
        v.x0 + (W - lw) / 2
      )}" y="${f2(v.top + (180 - v.top - lw / 2.15) / 2)}" width="${f2(lw)}" height="${f2(lw / 2.15)}" preserveAspectRatio="xMidYMid meet"/>`;
    } else if (v.k === "open") {
      W = v.x1 - v.x0;
      body = `${times(8, (i) => `<rect x="${v.x0 + 16 + i * 52}" y="${v.top - 34}" width="44" height="40" rx="8" fill="#9A9EA6"/>`)}<rect x="${v.x0}" y="${v.top}" width="${W}" height="${
        200 - v.top
      }" fill="#2E323A"/>${times(Math.floor(W / 40), (i) => `<rect x="${v.x0 + 20 + i * 40}" y="${v.top}" width="3" height="${200 - v.top}" fill="#454A54"/>`)}<rect x="${v.x0}" y="${v.top}" width="${W}" height="6" fill="${RED}"/>`;
    } else if (v.k === "ctr") {
      W = v.x1 - v.x0 - 20;
      body = `<rect x="${v.x0}" y="196" width="${v.x1 - v.x0}" height="10" fill="#2A2C31"/><rect x="${v.x0 + 10}" y="${v.top}" width="${W}" height="${196 - v.top}" fill="${RED}"/>${times(
        Math.floor(W / 16),
        (i) => `<rect x="${v.x0 + 18 + i * 16}" y="${v.top + 6}" width="3" height="${196 - v.top - 12}" fill="#000" opacity=".2"/>`
      )}`;
    }
    var chassis =
      v.k !== "ctr"
        ? `<rect x="${v.x0}" y="198" width="${f2(cx + v.cw - v.x0)}" height="12" fill="#1E1F24"/>`
        : `<rect x="${v.x1 - 10}" y="196" width="${v.cw + 20}" height="12" fill="#1E1F24"/>`;
    return `<svg viewBox="0 0 800 270" class="veh" aria-hidden="true" focusable="false">
    <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset=".7" stop-color="#FFFFFF"/><stop offset="1" stop-color="#E2E1DC"/></linearGradient></defs>
    <ellipse cx="400" cy="246" rx="380" ry="12" fill="#000" opacity=".12"/>
    ${chassis}${body}
    <path d="${cab}" fill="${RED}" stroke="#7E0505" stroke-width="1.5"/><path d="${win}" fill="#1B232F"/>
    <rect x="${X(126)}" y="186" width="${f2(12 * f + 6)}" height="22" rx="3" fill="#24252A"/>
    ${each(v.w, (x) => `<g><circle cx="${x}" cy="222" r="22" fill="#121316"/><circle cx="${x}" cy="222" r="8" fill="#9AA0A9"/></g>`)}
   </svg>`;
  }

  /* ---------- Offices: India map built from the real branch list ---------- */
  var INDIA = [[68.2,23.7],[69.6,24.3],[70.1,25.7],[69.5,26.6],[70.2,27.6],[71.1,28.1],[72.5,29.1],[73.6,30.1],[74.6,31.1],[74.7,32.4],[73.9,33.4],[74.3,34.6],[73.8,35.5],[74.6,36.4],[75.9,36.8],[77.8,35.5],[78.7,34.3],[79.4,32.9],[78.9,32.2],[79,31],[80.2,30.2],[81,28.9],[83,27.4],[84.6,27.1],[85.9,26.6],[87.9,26.4],[88.1,27.9],[88.8,27.3],[89.8,26.8],[92,26.9],[92.1,27.8],[93.8,28.3],[95.4,29.1],[96.6,29.4],[97.4,28.3],[96.9,27.4],[95.3,26.6],[94.6,25.2],[94.2,23.7],[93.4,22.3],[92.6,21.9],[92.3,23.6],[91.6,23],[91.2,23.6],[91.8,24.6],[92.3,25],[90.6,25.2],[89.8,25.4],[89.8,26],[88.5,26.4],[88.1,25.6],[88.8,24.3],[88.6,23.3],[89,22],[88.2,21.6],[86.9,21.4],[86.7,20.3],[85.1,19.3],[83.9,18.2],[82.3,17],[81.2,16.1],[80.2,15.3],[80.3,13.2],[79.8,11.8],[79.8,10.3],[78.9,9.2],[77.6,8.1],[76.6,8.9],[76,10.3],[75.5,11.8],[74.7,13],[74.1,14.8],[73.4,16.4],[72.8,19],[72.7,20.6],[72.6,21.4],[72.3,22.2],[70.9,20.8],[69.2,22.1],[68.9,22.7]];
  function pj(lon, lat) {
    return [(lon - 67.5) * 20, (37.5 - lat) * 20.5];
  }
  var POLY = INDIA.map((p) => pj(p[0], p[1]));
  function inside(x, y) {
    var c = false;
    for (var i = 0, j = POLY.length - 1; i < POLY.length; j = i++) {
      var xi = POLY[i][0], yi = POLY[i][1], xj = POLY[j][0], yj = POLY[j][1];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  var DOTS = null;
  function dots() {
    if (DOTS) return DOTS;
    DOTS = [];
    for (var y = 6; y < 650; y += 11) for (var x = 6; x < 600; x += 11) if (inside(x, y)) DOTS.push([x, y]);
    return DOTS;
  }
  function arc(a, b) {
    var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], k = 0.2;
    return `M${f2(a[0])} ${f2(a[1])} Q${f2(mx - dy * k)} ${f2(my + dx * k)} ${f2(b[0])} ${f2(b[1])}`;
  }

  /**
   * Reads every [data-office] card (data-name, data-lon, data-lat, id) and the
   * headquarters card ([data-office-hq]) and draws pins plus lanes from HQ.
   */
  function indiaMap(el) {
    var hqEl = document.querySelector("[data-office-hq]");
    var cards = Array.prototype.slice.call(document.querySelectorAll("[data-office]"));
    if (!hqEl) return "";
    var hq = pj(+hqEl.dataset.lon, +hqEl.dataset.lat);
    var pins = cards.map((c) => ({
      name: c.dataset.name,
      id: c.id,
      p: pj(+c.dataset.lon, +c.dataset.lat),
      label: (c.dataset.pinLabel || "").split(","),
    }));
    var lanes = pins.filter((p) => Math.hypot(p.p[0] - hq[0], p.p[1] - hq[1]) > 6);
    var out = `<svg viewBox="0 0 600 660" role="img" aria-labelledby="mapTitle">
     <title id="mapTitle">Map of India showing the Omkara Transport head office in Delhi and ${pins.length} branch offices</title>
     <defs><radialGradient id="mglow" cx=".45" cy=".5" r=".55"><stop offset="0" stop-color="#E10A0A" stop-opacity=".16"/><stop offset="1" stop-color="#E10A0A" stop-opacity="0"/></radialGradient></defs>
     <rect width="600" height="660" fill="url(#mglow)"/>
     <g aria-hidden="true">${each(dots(), (d) => `<circle cx="${d[0]}" cy="${d[1]}" r="2.4" fill="#2B2E36"/>`)}</g>
     <g aria-hidden="true">${each(lanes, (l) => `<path class="map-lane" data-lane data-for="${l.id}" d="${arc(hq, l.p)}" fill="none" stroke="${RED}" stroke-width="1.6"/>`)}</g>
     <g aria-hidden="true">${each(lanes, (l) => `<circle class="map-truck" data-truck data-for="${l.id}" r="3.6" fill="#fff" stroke="${RED}" stroke-width="1.8" cx="-20" cy="-20"/>`)}</g>
     <g>${each(pins, (p) => {
       var lx = +(p.label[0] || 10), ly = +(p.label[1] || 4), la = p.label[2] || "start";
       return `<a href="#${p.id}" class="map-pin" data-for="${p.id}" aria-label="${p.name} branch"><circle cx="${f2(p.p[0])}" cy="${f2(p.p[1])}" r="12" fill="transparent"/><circle cx="${f2(p.p[0])}" cy="${f2(
         p.p[1]
       )}" r="4.5" class="map-dot"/><text x="${f2(p.p[0] + lx)}" y="${f2(p.p[1] + ly)}" text-anchor="${la}">${p.name}</text></a>`;
     })}</g>
     <g class="map-hq" aria-hidden="true"><circle cx="${f2(hq[0])}" cy="${f2(hq[1])}" r="9" fill="${RED}" class="pulse"/><circle cx="${f2(hq[0])}" cy="${f2(hq[1])}" r="7" fill="${RED}" stroke="#fff" stroke-width="2"/><text x="${f2(
      hq[0] + 14
    )}" y="${f2(hq[1] - 10)}">Delhi · Head Office</text></g>
    </svg>`;
    return out;
  }

  var SCENES = { hero: hero, sunrise: sunrise, milestone: milestone, ftl: ftl, odc: odc, ctr: ctr };

  function mountAll(scope) {
    var root = scope || document;
    var uid = 0;
    Array.prototype.forEach.call(root.querySelectorAll("[data-scene]"), (el) => {
      if (el.dataset.mounted) return;
      var name = el.dataset.scene;
      if (name === "vehicle") el.innerHTML = vehicle(el.dataset.kind, ++uid);
      else if (name === "india-map") el.innerHTML = indiaMap(el);
      else if (SCENES[name]) el.innerHTML = SCENES[name]();
      el.dataset.mounted = "1";
    });
  }

  global.OmkaraScenes = { mountAll: mountAll };
})(window);
