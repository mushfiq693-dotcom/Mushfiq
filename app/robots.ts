import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";

// Built once at build time (also lets the site be exported as static files).
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: new URL("/sitemap.xml", siteUrl).toString(),
  };
}
