import type { NextConfig } from "next";
import path from "node:path";

// `npm run build:artifact` builds a static, single-document copy for a
// Claude artifact: plain files, relative paths, rooms by hash. It builds
// into its own folders so it never touches the real site's build.
const artifact = process.env.NEXT_PUBLIC_ARTIFACT === "1";
// `npm run build:site -- https://your-domain` builds the real site as plain
// files for shared hosting (Hostinger): no server, so no image resizing
// (the images in public/ are already web-sized WebP/JPEG).
const staticSite = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  // A stray ~/package-lock.json exists; pin the project root explicitly.
  outputFileTracingRoot: path.join(__dirname),
  // Always defined, so the flag is inlined as a constant and the real site's
  // build drops every artifact-only branch (an unset NEXT_PUBLIC_ var is not
  // inlined, and its code would ship).
  env: { NEXT_PUBLIC_ARTIFACT: artifact ? "1" : "" },
  ...(staticSite && {
    output: "export",
    distDir: ".next-site",
    images: { unoptimized: true },
  }),
  ...(artifact && {
    output: "export",
    distDir: ".next-artifact",
    // placeholder: scripts/build-artifact.mjs rewrites it to relative paths
    assetPrefix: "/__artifact__",
    images: { unoptimized: true },
  }),
};

export default nextConfig;
