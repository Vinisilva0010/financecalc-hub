import { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/blog";
import { SITE_URL, SEO_LAST_MODIFIED, localizedUrl } from "@/lib/seo";

const LOCALES = ["en", "pt"] as const;

const TOOLS = [
  "affordability",
  "debt-payoff",
  "investment-return",
  "personal-loan-calculator",
  "compound-interest",
  "credit-card-payoff",
  "savings-goal",
  "mortgage-calculator",
];

const STATIC_PAGES = [
  "",
  "/tools",
  "/blog",
  "/about",
  "/contact",
  "/author/vinicius-pontual",
  "/disclaimer",
  "/privacy",
  "/terms",
];

function entry(
  locale: string,
  path: string,
  priority: number,
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"]
): MetadataRoute.Sitemap[number] {
  return {
    url: localizedUrl(locale, path),
    // Every URL below had its metadata/internal linking revised on this
    // date, so this is a truthful lastmod (previously `new Date()` at
    // build time, which went stale between deploys).
    lastModified: SEO_LAST_MODIFIED,
    changeFrequency,
    priority,
    alternates: {
      languages: {
        en: localizedUrl("en", path),
        pt: localizedUrl("pt", path),
        "x-default": localizedUrl("en", path),
      },
    },
  };
}

export default function sitemap(): MetadataRoute.Sitemap {
  const routes: MetadataRoute.Sitemap = [];

  for (const locale of LOCALES) {
    for (const path of STATIC_PAGES) {
      routes.push(
        entry(
          locale,
          path,
          path === "" ? 1.0 : path === "/tools" || path === "/blog" ? 0.9 : 0.5,
          path === "" ? "daily" : "weekly"
        )
      );
    }
    for (const tool of TOOLS) {
      routes.push(entry(locale, `/tools/${tool}`, 0.9, "weekly"));
    }
    // All blog posts for this locale (28 EN + 28 PT at time of writing).
    for (const post of getAllPosts(locale)) {
      routes.push(entry(locale, `/blog/${post.slug}`, 0.8, "monthly"));
    }
  }

  return routes;
}
