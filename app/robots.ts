import { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Keep crawl budget on indexable pages: API routes and Next.js
      // build assets (JS/CSS/font files were showing up in Search
      // Console as crawled-not-indexed) are not landing pages.
      disallow: ["/api/", "/_next/"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
