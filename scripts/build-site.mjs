// Builds the real site as plain files for shared hosting (Hostinger) into
// site/, and zips it as site.zip ready to upload into public_html.
//
//   npm run build:site -- https://your-domain.com
//
// The address goes into the canonical links, the sitemap and the share
// previews, so it must be the exact one people will visit.
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const out = path.join(root, ".next-site"); // with a custom distDir, the export lands here
const dest = path.join(root, "site");
const zip = path.join(root, "site.zip");

const arg = process.argv[2] ?? process.env.NEXT_PUBLIC_SITE_URL;
let url;
try {
  url = new URL(arg);
} catch {
  console.error("Give the site's address: npm run build:site -- https://your-domain.com");
  process.exit(1);
}
if (url.protocol !== "https:" || /localhost|127\.0\.0\.1/.test(url.hostname)) {
  console.error(`Use the public https address, not ${url.origin}`);
  process.exit(1);
}
const origin = url.origin; // no trailing slash or path
const host = url.hostname;

execSync("npx next build", {
  cwd: root,
  stdio: "inherit",
  env: { ...process.env, STATIC_EXPORT: "1", NEXT_PUBLIC_SITE_URL: origin, NEXT_TELEMETRY_DISABLED: "1" },
});

fs.rmSync(dest, { recursive: true, force: true });
fs.cpSync(out, dest, { recursive: true });
// build internals the export leaves beside the pages
for (const junk of ["cache", "types", "trace", "server", "build-manifest.json"]) {
  fs.rmSync(path.join(dest, junk), { recursive: true, force: true });
}

// ---- server rules (Hostinger runs LiteSpeed, which reads Apache's .htaccess) ----
const hostRe = host.replace(/\./g, "\\.");
fs.writeFileSync(
  path.join(dest, ".htaccess"),
  `# Written by scripts/build-site.mjs for ${origin}
Options -Indexes -MultiViews
DirectoryIndex index.html
ErrorDocument 404 /404.html

# this file and any other dot file stay private
<FilesMatch "^\\.">
  Require all denied
</FilesMatch>

RewriteEngine On

# hidden folders too (Hostinger's Git deploy leaves a .git here), except
# .well-known, which renewing the https certificate needs
RewriteRule "(^|/)\\.(?!well-known/)" - [F,L]

# one address: always https, always ${host} (www and http redirect here)
RewriteCond %{HTTPS} !=on [OR]
RewriteCond %{HTTP_HOST} !^${hostRe}$ [NC]
# ($1 is the path inside this folder, so zeninnn.com/mushfiq/x also lands on /x)
RewriteRule ^(.*)$ https://${host}/$1 [R=301,L]

# /work/web-dev/ -> /work/web-dev
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^(.+)/$ /$1 [R=301,L]

# clean addresses: /work/web-dev is work/web-dev.html
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME}.html -f
RewriteRule ^(.+)$ $1.html [L]

<IfModule mod_headers.c>
  # pages change with every upload: always check for a new one
  <FilesMatch "\\.(html|txt|xml)$">
    Header set Cache-Control "no-cache"
  </FilesMatch>
  # images, icons and reels: a month
  <FilesMatch "\\.(webp|jpe?g|png|svg|ico|mp4)$">
    Header set Cache-Control "public, max-age=2592000"
  </FilesMatch>
  Header always set X-Content-Type-Options "nosniff"
  Header always set Referrer-Policy "strict-origin-when-cross-origin"
</IfModule>
`,
);
// scripts, styles and fonts have their content hash in the name: keep forever
fs.writeFileSync(
  path.join(dest, "_next/static/.htaccess"),
  `<IfModule mod_headers.c>
  Header set Cache-Control "public, max-age=31536000, immutable"
</IfModule>
`,
);

// ---- checks ----
const problems = [];
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const files = walk(dest);
for (const f of files.filter((f) => /\.(html|xml|txt)$/.test(f))) {
  if (/localhost:\d+/.test(fs.readFileSync(f, "utf8"))) problems.push(`${path.relative(dest, f)} still says localhost`);
}
// escapes in the template above are easy to lose; a bad pattern locks out the whole site
const ht = fs.readFileSync(path.join(dest, ".htaccess"), "utf8");
for (const must of ['<FilesMatch "^\\.">', '<FilesMatch "\\.(html|txt|xml)$">', "RewriteRule ^(.+)$ $1.html [L]", 'RewriteRule "(^|/)\\.(?!well-known/)" - [F,L]']) {
  if (!ht.includes(must)) problems.push(`.htaccess is missing: ${must}`);
}
for (const page of ["index.html", "404.html", "sitemap.xml", "robots.txt", "work/web-dev.html", "work/hackathons.html", "work/motion.html"]) {
  if (!fs.existsSync(path.join(dest, page))) problems.push(`missing ${page}`);
}

fs.rmSync(zip, { force: true });
// -X: no Mac extra attributes; the dot files (.htaccess) are included
execSync(`cd "${dest}" && zip -qrX "${zip}" . -x "*.DS_Store"`);

const mb = (n) => (n / 1024 / 1024).toFixed(2);
const bytes = files.reduce((n, f) => n + fs.statSync(f).size, 0);
console.log(`\nsite/: ${files.length} files, ${mb(bytes)} MB  →  site.zip ${mb(fs.statSync(zip).size)} MB, for ${origin}`);
if (problems.length) {
  console.error("Problems:\n  " + problems.join("\n  "));
  process.exitCode = 1;
}
