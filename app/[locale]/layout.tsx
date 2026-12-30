import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Script from "next/script";
import { NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { SITE_URL, SITE_NAME } from "@/lib/seo";
import { routing } from "@/lib/i18n/routing";
import { notFound } from "next/navigation";
import { readFileSync } from "fs";
import { join } from "path";
import { Link } from "@/lib/i18n/routing";
import NextLink from "next/link";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import "@/app/globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

// Localized fallback only: every page defines its own title/description/
// canonical/hreflang via buildMetadata (lib/seo.ts). Previously this static
// English metadata was inherited by /tools and /blog in BOTH locales.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isPt = locale === "pt";
  return {
    metadataBase: new URL(SITE_URL),
    title: isPt
      ? "FinanceCalc Hub - Calculadoras Financeiras Grátis"
      : "FinanceCalc Hub - Free Financial Calculators",
    description: isPt
      ? "Calculadoras financeiras gratuitas para hipoteca, empréstimos, investimentos, poupança e quitação de dívidas."
      : "Free financial calculators for mortgage, loans, investments, savings, and debt payoff.",
    robots: { index: true, follow: true },
    verification: {
      google: "QuRgiL70MlGbEKhROyOrhw9BfSM3evogJSsdU2a5G5s",
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as "en" | "pt")) {
    notFound();
  }
  setRequestLocale(locale);

  const messagesPath = join(process.cwd(), "messages", `${locale}.json`);
  const messages = JSON.parse(readFileSync(messagesPath, "utf-8"));

  return (
    <html lang={locale} className={`${inter.variable} font-sans`}>
      <body className="min-h-full flex flex-col bg-white text-black font-bold">
        {/* Google Analytics */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-9D1MNC2XSK"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-9D1MNC2XSK');
          `}
        </Script>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: SITE_NAME,
              url: `${SITE_URL}/${locale}`,
              inLanguage: locale === "pt" ? "pt-BR" : "en-US",
              publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
            }),
          }}
        />
        <NextIntlClientProvider messages={messages} locale={locale}>
          {/* Header / Navbar */}
          <header className="sticky top-0 z-50 border-b-[5px] border-black bg-white">
            <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
              <NextLink
                href={`/${locale}`}
                className="text-xl font-black uppercase tracking-tight text-black md:text-2xl"
              >
                FinanceCalc<span className="text-yellow-500">Hub</span>
              </NextLink>

              <div className="flex items-center gap-3">
                <nav className="hidden items-center gap-2 md:flex">
                  {[
                    { href: "/", label: "nav.home" },
                    { href: "/tools", label: "nav.tools" },
                    { href: "/blog", label: "nav.blog" },
                    { href: "/about", label: "nav.about" },
                    { href: "/contact", label: "nav.contact" },
                  ].map((item) => {
                    const navClassName =
                      "border-[3px] border-transparent px-3 py-1.5 text-xs font-black uppercase tracking-wider transition-all hover:border-black hover:bg-yellow-300 hover:shadow-[3px_3px_0_#000]";
                    const navLabel = messages.nav[item.label.split(".")[1]] || item.label;

                    if (item.href === "/") {
                      return (
                        <NextLink key={item.href} href={`/${locale}`} className={navClassName}>
                          {navLabel}
                        </NextLink>
                      );
                    }

                    return (
                      <Link key={item.href} href={item.href} className={navClassName}>
                        {navLabel}
                      </Link>
                    );
                  })}
                </nav>
                <LanguageSwitcher />
              </div>
            </div>
          </header>

          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}