import { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { buildMetadata } from "@/lib/seo";
import { getAllPosts } from "@/lib/blog";
import HomeClient from "./HomeClient";

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale });

  return buildMetadata({
    locale,
    path: "",
    title: t("metadata.title"),
    description: t("metadata.description"),
  });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const baseUrl = "https://financecalchub.zanvexis.com";

  const jsonLdOrganization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "FinanceCalc Hub",
    "url": baseUrl,
    "logo": `${baseUrl}/favicon.ico`,
    "founder": {
      "@type": "Person",
      "name": "Vinicius Pontual",
      "url": `${baseUrl}/${locale}/author/vinicius-pontual`
    },
    "sameAs": [
      "https://github.com/Vinisilva0010",
      "https://www.linkedin.com/in/vinicius-pontual-dev"
    ]
  };


  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdOrganization) }}
      />
      <HomeClient latestPosts={getAllPosts(locale).slice(0, 6).map((post) => ({ slug: post.slug, title: post.title, description: post.description }))} />
    </>
  );
}
