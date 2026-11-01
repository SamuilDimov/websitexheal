import { Fragment } from "react";
import { hasLocale } from "next-intl";
import { setRequestLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Manrope } from "next/font/google";
import { routing } from "@/i18n/routing";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MagneticHover from "@/components/ui/MagneticHover";
import PointerTilt from "@/components/ui/PointerTilt";
import ClientMessagesProvider from "@/components/ClientMessagesProvider";
import { buildMetadata } from "@/lib/site";
import JsonLd from "@/components/JsonLd";
import { siteIdentity } from "@/lib/structured-data";
import MarketingInteractions from "@/components/MarketingInteractions";
import AudienceProvider from "@/components/AudienceProvider";
import { themeScript } from "@/lib/theme-script";

// One typeface and three weights throughout the English-only site.
const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-manrope",
  display: "swap",
});

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata" });

  return {
    ...buildMetadata({
      locale,
      title: t("home.title"),
      description: t("home.description"),
      translated: true,
    }),
    icons: {
      icon: { url: "/favicon.png", type: "image/png", sizes: "48x48" },
      apple: { url: "/apple-touch-icon.png", sizes: "180x180" },
    },
  };
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;

  // Validate that the incoming locale is supported
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  // Enable static rendering
  setRequestLocale(locale);

  return (
    <html
      lang={locale}
      className={manrope.variable}
      data-surface="light"
      data-scroll-behavior="smooth"
      // The theme script may switch data-surface before hydration.
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {/*
          One-time cleanup of legacy cookie-consent storage from the old
          deploy. The site is now cookieless and no longer reads or writes
          these keys; this purges them on first visit so returning users
          aren't left with stale data. Safe to remove after a few months.
        */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                localStorage.removeItem('xheal_cookie_consent');
                document.cookie = 'xheal_consent=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
              } catch (e) {}
            `,
          }}
        />
      </head>
      <body className="bg-xbg text-xprimary antialiased">
        <JsonLd data={siteIdentity} />
        <MagneticHover />
        <PointerTilt />
        <MarketingInteractions />
        <ClientMessagesProvider
          locale={locale}
          namespaces={[
            "Navbar",
            "ProNavbar",
            "AudienceSwitch",
            "Footer",
            "Newsletter",
            "Closing",
            "Compliance",
          ]}
        >
          <AudienceProvider>
            <Navbar />
            <main className="main-wrapper">
              {/* The page arrives as a lazy RSC reference. If it resolves
                  mid-hydration, React 19 replays the fiber that suspended; for
                  a host element like <main> that re-claims an already-claimed
                  DOM node and throws #418, re-rendering the whole document
                  (hero animations restart, a saved dark theme reverts). A keyed
                  Fragment takes the suspension instead: replaying it claims no
                  DOM node, and it renders no markup. A Suspense boundary would
                  also work but defers the page in the static HTML. */}
              <Fragment key="page">{children}</Fragment>
            </main>
            <Footer />
          </AudienceProvider>
        </ClientMessagesProvider>
      </body>
    </html>
  );
}
