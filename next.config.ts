import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  // A stray ~/package-lock.json exists; pin the project root explicitly.
  outputFileTracingRoot: path.join(__dirname),
};

export default nextConfig;
