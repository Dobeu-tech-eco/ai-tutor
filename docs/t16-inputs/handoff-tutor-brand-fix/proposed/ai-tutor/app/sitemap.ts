import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: "https://tutor.dobeu.net", lastModified: new Date("2026-12-01"), priority: 1 },
  ];
}
