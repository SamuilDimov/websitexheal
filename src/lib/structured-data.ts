import { absoluteUrl, APP_STORE_URL, PLAY_STORE_URL } from "@/lib/site";

export const organizationId = absoluteUrl("/#organization");
export const websiteId = absoluteUrl("/#website");
export const appId = absoluteUrl("/#app");

export const siteIdentity = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization", "@id": organizationId, name: "xHeal",
      url: absoluteUrl("/"), logo: absoluteUrl("/images/logo.svg"),
      sameAs: ["https://www.linkedin.com/company/xheal-ai/", "https://instagram.com/xheal.ai", "https://www.youtube.com/@xheal-ai"],
      contactPoint: { "@type": "ContactPoint", email: "support@xheal.ai", contactType: "customer support" },
    },
    {
      "@type": "WebSite", "@id": websiteId, name: "xHeal",
      url: absoluteUrl("/"), inLanguage: "en", publisher: { "@id": organizationId },
      about: { "@id": appId },
    },
  ],
};

export function breadcrumbs(items: { name: string; path: string }[]) {
  return { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items.map((item, index) => ({
    "@type": "ListItem", position: index + 1, name: item.name, item: absoluteUrl(item.path),
  })) };
}

export const consumerAppIdentity = {
  "@id": appId, url: absoluteUrl("/"), downloadUrl: [APP_STORE_URL, PLAY_STORE_URL],
  publisher: { "@id": organizationId }, image: absoluteUrl("/images/logo.svg"),
};
