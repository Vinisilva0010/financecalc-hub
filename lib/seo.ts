import type { Metadata } from "next";

/** Canonical production origin. Note: no hyphen (financecalc-hub.* does not resolve). */
export const SITE_URL = "https://financecalchub.zanvexis.com";
export const SITE_NAME = "FinanceCalc Hub";
/** Date of the SEO metadata/internal-linking revision; used as sitemap lastmod. */
export const SEO_LAST_MODIFIED = "2026-12-29";
export const DEFAULT_OG_IMAGE = "/previews/calc1.png";

export function localizedUrl(locale: string, path = ""): string {
  return `${SITE_URL}/${locale}${path}`;
}

/** Self-canonical + reciprocal hreflang (en/pt) + x-default -> English version. */
export function localizedAlternates(locale: string, path = "") {
  return {
    canonical: localizedUrl(locale, path),
    languages: {
      en: localizedUrl("en", path),
      pt: localizedUrl("pt", path),
      "x-default": localizedUrl("en", path),
    },
  };
}

interface BuildMetadataArgs {
  locale: string;
  /** Locale-less path, "" for home, e.g. "/tools/debt-payoff". */
  path?: string;
  title: string;
  description: string;
  type?: "website" | "article";
  image?: string;
  publishedTime?: string;
  modifiedTime?: string;
  keywords?: string[];
}

export function buildMetadata({
  locale,
  path = "",
  title,
  description,
  type = "website",
  image,
  publishedTime,
  modifiedTime,
  keywords,
}: BuildMetadataArgs): Metadata {
  const isPt = locale === "pt";
  const url = localizedUrl(locale, path);
  const ogImage = image
    ? image.startsWith("http")
      ? image
      : `${SITE_URL}${image}`
    : `${SITE_URL}${DEFAULT_OG_IMAGE}`;

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    ...(keywords?.length ? { keywords } : {}),
    alternates: localizedAlternates(locale, path),
    robots: { index: true, follow: true },
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      locale: isPt ? "pt_BR" : "en_US",
      alternateLocale: isPt ? ["en_US"] : ["pt_BR"],
      type,
      images: [{ url: ogImage, alt: title }],
      ...(type === "article"
        ? { publishedTime, modifiedTime, authors: [`${SITE_URL}/${locale}/author/vinicius-pontual`] }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}
