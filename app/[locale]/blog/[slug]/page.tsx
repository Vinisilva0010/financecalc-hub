import { getPostBySlug, getAllPosts } from "@/lib/blog";
import { setRequestLocale } from "next-intl/server";
import { buildMetadata, localizedUrl, SITE_URL } from "@/lib/seo";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { MdxLink } from "@/components/mdx-link";
import { Link } from "@/lib/i18n/routing";
import Footer from "@/components/Footer";
import JsonLd from "@/components/JsonLd";
import { Calendar, Clock, ArrowLeft, Calculator, User } from "lucide-react";
import { Metadata } from "next";


interface BlogPostPageProps {
  params: Promise<{
    locale: string;
    slug: string;
  }>;
}

export function generateStaticParams() {
  return ["en", "pt"].flatMap((locale) =>
    getAllPosts(locale).map((post) => ({ locale, slug: post.slug }))
  );
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const post = getPostBySlug(slug, locale);

  if (!post) {
    return { title: "Post Not Found" };
  }

  // Was missing canonical/hreflang/Twitter entirely ("duplicate without
  // user-selected canonical" in Search Console). EN and PT posts share
  // the same slug, so the reciprocal hreflang pair is exact.
  return buildMetadata({
    locale,
    path: `/blog/${slug}`,
    title: `${post.frontmatter.title} | FinanceCalc Hub`,
    description: post.frontmatter.description,
    keywords: post.frontmatter.keywords,
    type: "article",
    image: post.frontmatter.image,
    publishedTime: post.frontmatter.date,
    modifiedTime: post.frontmatter.updatedAt,
  });
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const post = getPostBySlug(slug, locale);

  if (!post) {
    notFound();
  }

  const { frontmatter, content, readTime, author } = post;
  const isPt = locale === "pt";
  const relatedPosts = getAllPosts(locale)
    .filter((candidate) => candidate.slug !== slug)
    .slice(0, 6);

  // Schema JSON-LD para Google (Article + FAQPage)
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: frontmatter.title,
    description: frontmatter.description,
    datePublished: frontmatter.date,
    dateModified: frontmatter.updatedAt,
    author: {
      "@type": "Person",
      name: author.name,
      jobTitle: author.role,
      url: localizedUrl(locale, "/author/vinicius-pontual"),
    },
    publisher: { "@type": "Organization", name: "FinanceCalc Hub", url: SITE_URL },
    mainEntityOfPage: localizedUrl(locale, `/blog/${slug}`),
    inLanguage: locale === "pt" ? "pt-BR" : "en-US",
    ...(frontmatter.image
      ? { image: frontmatter.image.startsWith("http") ? frontmatter.image : `${SITE_URL}${frontmatter.image}` }
      : {}),
  };

  const faqSchema = frontmatter.faqs?.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: frontmatter.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      }
    : null;

  return (
    <main className="flex-1 bg-white flex flex-col justify-between min-h-screen">
      <JsonLd data={articleSchema} />
      {faqSchema && <JsonLd data={faqSchema} />}

      <div>
        {/* HEADER DO POST */}
        <section className="border-b-[6px] border-black bg-white py-12 md:py-16">
          <div className="mx-auto max-w-4xl px-4">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 border-[3px] border-black bg-yellow-300 px-3 py-1 text-xs font-black uppercase mb-6 shadow-[3px_3px_0_#000]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{isPt ? "Voltar aos Artigos" : "Back to Articles"}</span>
            </Link>

            <div className="flex items-center gap-4 text-xs font-black uppercase mb-4">
              <span className="border-[2px] border-black bg-black text-white px-2 py-0.5">
                {frontmatter.category}
              </span>
              <span className="flex items-center gap-1 text-black/70">
                <User className="w-3.5 h-3.5" />
                <Link href="/author/vinicius-pontual" className="hover:underline">{isPt ? "Por" : "By"} {author.name}</Link>
              </span>
              <span className="flex items-center gap-1 text-black/70">
                <Calendar className="w-3.5 h-3.5" />
                {isPt ? "Atualizado:" : "Updated:"} {frontmatter.updatedAt}
              </span>
              <span className="flex items-center gap-1 text-black/70">
                <Clock className="w-3.5 h-3.5" />
                {readTime}
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black uppercase leading-tight tracking-tight text-black mb-6">
  {frontmatter.title}
</h1>

{/* Imagem de capa do post */}
{frontmatter.image && (
  <div className="mb-8 border-[5px] border-black shadow-[6px_6px_0_#000] overflow-hidden">
    <img
      src={frontmatter.image}
      alt={frontmatter.title}
      className="w-full h-auto object-cover max-h-[420px]"
    />
  </div>
)}

<p className="text-lg font-bold text-black/80 leading-relaxed border-l-[6px] border-yellow-300 pl-4 py-1 bg-neutral-50">
  {frontmatter.description}
</p>
          </div>
        </section>

        {/* CONTEÚDO DO POST */}
        <section className="mx-auto max-w-4xl px-4 py-12">
          <article className="prose prose-lg max-w-none font-sans font-medium text-black prose-headings:font-black prose-headings:uppercase prose-h1:text-3xl prose-h2:text-2xl prose-h2:border-b-[4px] prose-h2:border-black prose-h2:pb-2 prose-h2:mt-10 prose-a:font-black prose-a:text-black prose-a:underline prose-blockquote:border-l-[6px] prose-blockquote:border-black prose-blockquote:bg-yellow-300 prose-blockquote:p-4 prose-blockquote:font-bold">
            <MDXRemote source={content} components={{ a: MdxLink }} />
          </article>

          {/* CTA INTERNO PARA A CALCULADORA DO CLUSTER */}
          {frontmatter.relatedTool && (
            <div className="mt-12 border-[6px] border-black bg-yellow-300 p-8 shadow-[8px_8px_0_#000] flex flex-col sm:flex-row items-center justify-between gap-6">
              <div>
                <h3 className="text-2xl font-black uppercase text-black mb-2">
                  {isPt ? "Pronto para calcular seus números?" : "Ready to calculate your numbers?"}
                </h3>
                <p className="font-bold text-sm text-black/80">
                  {isPt ? "Use nossa calculadora interativa com resultados instantâneos e privacidade total." : "Use our bank-grade interactive calculator with instant results and complete privacy."}
                </p>
              </div>
              <Link
                href={frontmatter.relatedTool}
                className="inline-flex items-center gap-2 border-[4px] border-black bg-black text-white px-8 py-4 text-sm font-black uppercase tracking-wider shrink-0 hover:bg-white hover:text-black transition-colors"
              >
                <Calculator className="w-5 h-5" />
                <span>{isPt ? "Abrir Calculadora" : "Open Calculator"}</span>
              </Link>
            </div>
          )}

          {/* SEÇÃO DE FAQ RENDERIZADA */}
          {frontmatter.faqs && frontmatter.faqs.length > 0 && (
            <div className="mt-16 border-[6px] border-black bg-white p-8 shadow-[8px_8px_0_#000]">
              <h2 className="text-3xl font-black uppercase mb-6 border-b-[4px] border-black pb-2">
                {isPt ? "Perguntas Frequentes" : "Frequently Asked Questions"}
              </h2>
              <div className="space-y-6">
                {frontmatter.faqs.map((faq, idx) => (
                  <div key={idx} className="border-b-[2px] border-neutral-200 pb-4">
                    <h3 className="text-lg font-black uppercase mb-2 text-black">
                      {faq.question}
                    </h3>
                    <p className="font-bold text-sm text-black/75 leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
          {/* INTERNAL LINKING: related guides + indexes, so no post is an orphan */}
          <div className="mt-16 border-[6px] border-black bg-white p-8 shadow-[8px_8px_0_#000]">
            <h2 className="text-3xl font-black uppercase mb-6 border-b-[4px] border-black pb-2">
              {isPt ? "Mais Guias Financeiros" : "More Financial Guides"}
            </h2>
            <ul className="space-y-5">
              {relatedPosts.map((related) => (
                <li key={related.slug}>
                  <Link href={`/blog/${related.slug}`} locale={locale} className="text-lg font-black uppercase tracking-tight hover:underline">
                    {related.title}
                  </Link>
                  <p className="font-bold text-sm text-black/75 leading-relaxed">{related.description}</p>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/blog" locale={locale} className="inline-flex items-center gap-2 border-[4px] border-black bg-yellow-300 px-5 py-2.5 text-xs font-black uppercase tracking-wider text-black hover:bg-black hover:text-white transition-colors">
                {isPt ? "Todos os Artigos" : "All Articles"}
              </Link>
              <Link href="/tools" locale={locale} className="inline-flex items-center gap-2 border-[4px] border-black bg-black px-5 py-2.5 text-xs font-black uppercase tracking-wider text-white hover:bg-yellow-300 hover:text-black transition-colors">
                {isPt ? "Todas as Calculadoras" : "All Calculators"}
              </Link>
            </div>
          </div>
        </section>
      </div>

      <Footer />
    </main>
  );
}
