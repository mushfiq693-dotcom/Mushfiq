// Builds the static copy published as a Claude artifact into .artifact/.
// One document (index.html) plus its own files, every path relative,
// because the artifact is served from a folder we don't know in advance.
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
// with a custom distDir, Next writes the export into that folder
const out = path.join(root, ".next-artifact");
const dest = path.join(root, ".artifact");

execSync("npx next build", {
  cwd: root,
  stdio: "inherit",
  env: { ...process.env, NEXT_PUBLIC_ARTIFACT: "1", NEXT_TELEMETRY_DISABLED: "1" },
});

fs.rmSync(dest, { recursive: true, force: true });
fs.mkdirSync(dest);

// Only what the one page uses: index.html, its scripts and stylesheet (the
// runtime loads no other chunks), the icon and the public/ images. The
// artifact host reserves names starting with "_", so _next/ becomes assets/.
const html = fs.readFileSync(path.join(out, "index.html"), "utf8");
const statics = new Set([...html.matchAll(/\/__artifact__\/_next\/(static\/[\w./[\]-]+?\.(?:js|css))/g)].map((m) => m[1]));
const files = ["index.html", "icon.svg", ...[...statics].map((f) => `_next/${f}`)];
// public/ folders the page uses (add a folder here when public/ gets a new one)
const PUBLIC_DIRS = ["images", "projects", "hackathons", "motion"];
const dirsRe = PUBLIC_DIRS.join("|");
for (const dir of PUBLIC_DIRS) {
  for (const f of fs.readdirSync(path.join(out, dir))) files.push(`${dir}/${f}`);
}
const destName = (rel) => rel.replace(/^_next\//, "assets/");

const search =
  '<meta name="claude:search" content="A personal portfolio site for a full-stack developer, with a flip-card hero, four doors that open into project rooms, a scroll-driven rewind timeline, a pull-cord light switch for dark mode and a contact section.">';

for (const rel of files) {
  const from = path.join(out, rel);
  const to = path.join(dest, destName(rel));
  fs.mkdirSync(path.dirname(to), { recursive: true });
  if (!/\.(html|js|css)$/.test(rel)) {
    fs.copyFileSync(from, to);
    continue;
  }
  let s = fs.readFileSync(from, "utf8");
  // The build's placeholder asset prefix → relative paths. A stylesheet
  // resolves its url()s from its own folder (_next/static/css/).
  if (rel.endsWith(".css")) s = s.replaceAll("/__artifact__/_next/static/", "../");
  s = s.replaceAll("/__artifact__/_next/", "./assets/");
  s = s.replaceAll("/__artifact__/", "./");
  s = s.replace(/\/__artifact__(?=\\?")/g, "."); // the prefix itself, in the inline page data
  // public/ files referenced by absolute path → relative to index.html
  s = s.replace(new RegExp(`(["'(])/(${dirsRe}|icon\\.svg)`, "g"), "$1./$2");
  if (rel.endsWith(".css")) {
    // The artifact runs in a sandboxed frame with no origin, so the browser
    // refuses font files from a server that sends no CORS header. Embedded
    // fonts always load.
    s = s.replace(/url\(\.\.\/media\/([^)]+?\.woff2)\)/g, (_, f) =>
      `url(data:font/woff2;base64,${fs.readFileSync(path.join(out, "_next/static/media", f)).toString("base64")})`,
    );
  }
  if (rel === "index.html") {
    s = s.replace(/<link rel="preload" href="[^"]+\.woff2" as="font"[^>]*>/g, ""); // embedded in the CSS now
    // ...and the same preloads as hints in the inline page data, which React would re-add
    s = s.replace(/:HL\[\\"[^"\\]*\.woff2\\",\\"font\\",\{[^}]*\}\]\\n/g, "");
    // SEO tags point at the real site's URL; they mean nothing here
    s = s.replace(/<link rel="canonical"[^>]*>|<meta (property|name)="(og|twitter):[^>]*>/g, "");
    s = s.replace("</title>", `</title>${search}`);
  }
  fs.writeFileSync(to, s);
}

// The placeholder, or a public/ file by absolute path, would fail in the artifact.
// (Framework constants like "/_next/image" and route strings like "/work/" are fine.)
const leftovers = [];
for (const rel of files.filter((f) => /\.(html|js|css)$/.test(f))) {
  const s = fs.readFileSync(path.join(dest, destName(rel)), "utf8");
  const m = s.match(new RegExp(`__artifact__|\\./_next/|["'(]/(?:${dirsRe})/[^"')]{0,60}`, "g"));
  if (m) leftovers.push(`${rel}: ${[...new Set(m)].slice(0, 5).join("  ")}`);
}

const bytes = files.reduce((n, f) => n + fs.statSync(path.join(dest, destName(f))).size, 0);
console.log(`\n.artifact/: ${files.length} files, ${(bytes / 1024 / 1024).toFixed(2)} MB`);
if (leftovers.length) {
  console.log("Absolute paths left:\n" + leftovers.join("\n"));
  process.exitCode = 1;
}
