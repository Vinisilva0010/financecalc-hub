import { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import ToolsClient from "./ToolsClient";
import JsonLd from "@/components/JsonLd";
import { buildMetadata, localizedUrl } from "@/lib/seo";

interface Props {
  params: Promise<{ locale: string }>;
}

const TOOL_PATHS = [
  "/tools/mortgage-calculator",
  "/tools/personal-loan-calculator",
  "/tools/credit-card-payoff",
  "/tools/compound-interest",
  "/tools/savings-goal",
  "/tools/debt-payoff",
  "/tools/investment-return",
  "/tools/affordability",
];
const TOOL_KEYS = [
  "mortgage",
  "personalLoan",
  "creditCard",
  "compoundInterest",
  "savingsGoal",
  "debtPayoff",
  "investmentReturn",
  "affordability",
];

// This route used to be a client component with no metadata at all, so
// /en/tools and /pt/tools both shipped the layout's static English title
// with no canonical/hreflang ("duplicate without canonical" in GSC).
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  const isPt = locale === "pt";
  return buildMetadata({
    locale,
    path: "/tools",
    title: isPt
      ? "Calculadoras Financeiras Grátis | FinanceCalc Hub"
      : "Free Financial Calculators | FinanceCalc Hub",
    description: `${t("tools.subtitle")} ${TOOL_KEYS.map((key) => t(`tools.${key}`)).join(", ")}.`,
  });
}

export default async function ToolsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  const isPt = locale === "pt";

  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: t("tools.title"),
    url: localizedUrl(locale, "/tools"),
    inLanguage: isPt ? "pt-BR" : "en-US",
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: TOOL_PATHS.length,
      itemListElement: TOOL_PATHS.map((path, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: t(`tools.${TOOL_KEYS[index]}`),
        description: t(`tools.${TOOL_KEYS[index]}Desc`),
        url: localizedUrl(locale, path),
      })),
    },
  };

  return (
    <>
      <JsonLd data={itemListSchema} />
      <ToolsClient />
    </>
  );
}
