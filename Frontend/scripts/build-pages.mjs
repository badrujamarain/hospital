import { spawnSync } from "node:child_process";
import { copyFileSync, readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const frontend = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const vite = join(frontend, "node_modules/vite/bin/vite.js");
const build = spawnSync(process.execPath, [vite, "build", "--base=./"], {
  cwd: frontend,
  env: { ...process.env, VITE_PAGES_STATIC: "true" },
  stdio: "inherit",
});
if (build.status !== 0) process.exit(build.status || 1);

const dist = join(frontend, "dist");
let html = readFileSync(join(dist, "index.html"), "utf8");
const script = html.match(/<script[^>]+src="\.\/assets\/([^"]+)"[^>]*><\/script>/);
const stylesheet = html.match(/<link[^>]+href="\.\/assets\/([^"]+)"[^>]*>/);
if (!script || !stylesheet) throw new Error("Expected Vite assets were not found.");

const js = readFileSync(join(dist, "assets", script[1]), "utf8");
let css = readFileSync(join(dist, "assets", stylesheet[1]), "utf8");
// Keep the photo out of the CSS variable. Large data URLs can invalidate it.
// GitHub Pages serves the tracked image directly from the repo root.
const image = "images/woman-clinician-hero.png";
const publicImage = `Frontend/public/${image}`;
css = css.replace(`url(../${image})`, `url(./${publicImage})`);
if (!css.includes(`url(./${publicImage})`)) {
  throw new Error("Expected hero image URL in the Vite stylesheet.");
}

html = html.replace(script[0], () => `<script type="module">${js.replace(/<\/script/gi, "<\\/script")}</script>`);
html = html.replace(stylesheet[0], () => `<style>${css}</style>`);
const output = join(frontend, "pages-dist");
mkdirSync(dirname(join(output, publicImage)), { recursive: true });
copyFileSync(join(dist, image), join(output, publicImage));
writeFileSync(join(output, "index.html"), html);
console.log(`GitHub Pages file ready: ${join(output, "index.html")}`);
