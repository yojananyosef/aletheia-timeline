import type { MetadataRoute } from "next";

export const dynamic = 'force-static';


const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://timeline.johan.cl";
const lastModified = new Date();

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${base}/es/`, lastModified, changeFrequency: "monthly", priority: 1 },
    { url: `${base}/en/`, lastModified, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/es/timeline/`, lastModified, changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/en/timeline/`, lastModified, changeFrequency: "monthly", priority: 0.7 },
  ];
}
