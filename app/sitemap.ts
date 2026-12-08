import type { MetadataRoute } from "next";
import { doors } from "@/content/doors";
import { siteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => new URL(path, siteUrl).toString();
  return [
    { url: url("/"), changeFrequency: "monthly", priority: 1 },
    ...doors.map((d) => ({ url: url(`/work/${d.id}`), changeFrequency: "monthly" as const, priority: 0.8 })),
  ];
}
