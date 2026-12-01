import type { MetadataRoute } from "next";

export const dynamic = 'force-static';


const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://timeline.johan.cl";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${base}/sitemap.xml`,
  };
}
