import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

// Root cause of the EN/PT duplicate-metadata problem: this config used to
// ignore next-intl's requestLocale and instead guess the locale from
// `x-pathname` / `x-invoke-path` headers, which Next.js does not set.
// It therefore always fell back to the default locale ("en"), so
// getTranslations({locale: "pt"}) still returned English messages and
// every /pt page shipped the English title/description/OG tags of its
// /en twin -- Google treated the pair as duplicates and picked its own
// canonical. Use the locale next-intl actually resolved for the request.
export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale =
    requested && routing.locales.includes(requested as "en" | "pt")
      ? requested
      : routing.defaultLocale;

  const messages = (await import(`../../messages/${locale}.json`)).default;

  return {
    locale,
    messages,
    timeZone: "UTC",
    now: new Date(),
  };
});
