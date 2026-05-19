import type { MetadataRoute } from "next";

const BASE = "https://shorzy.app";

// Public pages with their relative paths (locale-agnostic)
const pages: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] }[] = [
  { path: "",                 priority: 1.0, changeFrequency: "weekly" },
  { path: "/mentions-legales", priority: 0.3, changeFrequency: "yearly" },
  { path: "/privacy",          priority: 0.4, changeFrequency: "yearly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];

  for (const { path, priority, changeFrequency } of pages) {
    // French (default locale — no prefix)
    entries.push({
      url: `${BASE}${path || "/"}`,
      lastModified: new Date(),
      changeFrequency,
      priority,
    });

    // English
    entries.push({
      url: `${BASE}/en${path}`,
      lastModified: new Date(),
      changeFrequency,
      priority: priority * 0.9, // Slightly lower priority for non-default locale
    });
  }

  return entries;
}
