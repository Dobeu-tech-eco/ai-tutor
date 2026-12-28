import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/structured-data";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, lastModified: new Date("2026-12-22"), priority: 1 },
  ];
}
