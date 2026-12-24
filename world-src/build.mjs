// npm run build   (or: node build.mjs <node_modules folder holding three and esbuild>)
import { createRequire } from "node:module"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url)), mods = path.resolve(process.argv[2] || path.join(here, "node_modules")), site = path.join(here, "..");
const esbuild = createRequire(path.join(mods, "x.js"))("esbuild");
const read = (f) => fs.readFileSync(path.join(site, f), "utf8");
// head office and branches from offices.html, India outline from js/scenes.js
const offices = [...read("offices.html").matchAll(/<[a-z]+[^>]*\bdata-lon="[^"]*"[^>]*>/g)].map(([t]) => { const g = (n) => t.match(new RegExp("data-" + n + '="([^"]*)"'))?.[1]; return { hq: t.includes("data-office-hq"), name: g("name") || "Delhi", lon: +g("lon"), lat: +g("lat") }; }).sort((a, b) => b.hq - a.hq);
if (offices.filter((o) => o.hq).length !== 1) throw new Error("head office not found in offices.html");
const outline = JSON.parse(read("js/scenes.js").match(/var INDIA = (\[\[.*?\]\]);/)[1]);
// the logo is embedded so that it can be painted on the trucks
const logo = "data:image/png;base64," + fs.readFileSync(path.join(site, "content/web/logo-omkara.png")).toString("base64");
const data = { name: "site", setup(b) { b.onResolve({ filter: /^virtual:site$/ }, () => ({ path: "site", namespace: "site" })); b.onLoad({ filter: /.*/, namespace: "site" }, () => ({ contents: `export const OFFICES=${JSON.stringify(offices)},OUTLINE=${JSON.stringify(outline)},LOGO=${JSON.stringify(logo)};` })); } };
const bundle = (entry, outfile) => esbuild.build({ entryPoints: [path.join(here, entry)], outfile, bundle: true, minify: true, format: "iife", target: "es2020", nodePaths: [mods], plugins: [data], banner: { js: "/* Built from world-src/ (npm run build). Do not edit here. Includes three.js, MIT licence, (c) three.js authors. */" } });
await Promise.all([bundle("main.js", path.join(site, "js/world.js")), bundle("mini.js", path.join(site, "js/mini.js"))]);
// node build.mjs <node_modules> <file.js>: also builds the page that draws the still pictures
if (process.argv[3]) await bundle("stills.js", path.resolve(process.argv[3]));
