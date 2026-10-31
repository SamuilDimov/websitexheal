import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import Icon from "@/components/ui/Icon";
import JsonLd from "@/components/JsonLd";
import ScrollReveal from "@/components/ui/ScrollReveal";
import ResponsiveImage from "@/components/ui/ResponsiveImage";
import WorkspaceVideo from "@/components/professionals/WorkspaceVideo";
import { PROFESSIONAL_PATH } from "@/lib/audience";
import { absoluteUrl } from "@/lib/site";
import { proFeatureHref, proFeatures, sharedFaqQuestions, type ProFeatureContent } from "@/data/pro-features";
import type { ProFeatureMedia } from "@/data/pro-features/types";

const DEMO_HREF = `${PROFESSIONAL_PATH}#book-demo`;

function Media({ media, sizes, eager = false, labels }: { media: ProFeatureMedia; sizes: string; eager?: boolean; labels: { play: string; pause: string } }) {
  return (
    <figure>
      {media.kind === "video" ? (
        <WorkspaceVideo src={media.src} poster={media.poster} label={media.alt} play={labels.play} pause={labels.pause} sizes={sizes} eager={eager} />
      ) : (
        // Never upscale: small dialogs and strips stay at their captured size.
        <div className="pro-shot mx-auto" style={{ maxWidth: media.width }}>
          <ResponsiveImage
            src={media.src}
            alt={media.alt}
            width={media.width}
            height={media.height}
            sizes={sizes}
            loading={eager ? "eager" : "lazy"}
            fetchPriority={eager ? "high" : undefined}
            className="h-auto w-full"
          />
        </div>
      )}
      {media.caption && <figcaption className="mt-3 t-caption text-xtertiary">{media.caption}</figcaption>}
    </figure>
  );
}

/**
 * One Provider Workspace feature, in the professionals page's language:
 * the claim and the real screen first, then the workflow beside the screens
 * it happens on, the limits a buyer should know, questions, and the demo.
 * Content lives in src/data/pro-features; this file owns the layout.
 */
export default async function ProFeaturePage({ feature, locale }: { feature: ProFeatureContent; locale: string }) {
  const t = await getTranslations({ locale, namespace: "Pro" });
  const labels = { play: t("videoPlay"), pause: t("videoPause") };
  const self = proFeatures.find((item) => item.slug === feature.slug)!;
  const related = feature.related
    .map((slug) => proFeatures.find((item) => item.slug === slug))
    .filter((item) => item !== undefined);

  const ownFaqs = feature.faqs.filter((item) => !sharedFaqQuestions.has(item.q));
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Provider Workspace", item: absoluteUrl(PROFESSIONAL_PATH) },
        { "@type": "ListItem", position: 2, name: self.title, item: absoluteUrl(proFeatureHref(feature.slug)) },
      ],
    },
    ...(ownFaqs.length ? [{
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: ownFaqs.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    }] : []),
  ];

  return (
    <div className="pro-view relative" data-pro-feature={feature.slug}>
      <JsonLd data={jsonLd} />

      {/* Hero: the claim, the ask, then the real screen at a readable width. */}
      <section aria-labelledby="pro-feature-heading" className="pro-hero relative overflow-hidden pt-[72px]">
        <div className="x-container relative pt-12 pb-16 md:pt-20 md:pb-24">
          <nav aria-label="Breadcrumb" className="mb-8">
            <ol role="list" className="flex flex-wrap items-center gap-2 t-caption text-xtertiary">
              <li><Link href={PROFESSIONAL_PATH} className="hover:text-xprimary">Provider Workspace</Link></li>
              <li aria-hidden="true"><Icon name="chevron_right" size={14} /></li>
              <li aria-current="page" className="text-xsecondary">{self.title}</li>
            </ol>
          </nav>
          <div className="flex flex-col items-start gap-5">
            <p className="t-eyebrow text-xtertiary">{feature.eyebrow}</p>
            <h1 id="pro-feature-heading" className="t-display1 text-xprimary max-w-[18ch]">{feature.heading}</h1>
            <p className="t-lead text-xsecondary max-w-[58ch]">{feature.lead}</p>
            <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Link href={DEMO_HREF} className="x-btn x-btn--primary" data-magnetic>
                <span data-magnetic-inner>{t("heroCta")}</span>
              </Link>
              <Link href={PROFESSIONAL_PATH} className="x-link">
                Explore Provider Workspace <Icon name="arrow_forward" size={16} />
              </Link>
            </div>
          </div>
          <div className="mt-12 md:mt-16">
            <Media media={feature.hero} labels={labels} eager sizes="(max-width: 1280px) 92vw, 1200px" />
          </div>
        </div>
      </section>

      {/* At a glance */}
      <section aria-labelledby="pro-feature-glance" className="border-t x-hairline bg-xbg">
        <div className="x-container py-14 md:py-20">
          <h2 id="pro-feature-glance" className="sr-only">At a glance</h2>
          <ul role="list" className="grid grid-cols-1 gap-x-8 gap-y-8 md:grid-cols-3">
            {feature.highlights.map((item, index) => (
              <li key={item.title}>
                <ScrollReveal delay={index * 70}>
                  <div className="flex flex-col gap-3 border-t border-xborder-subtle pt-5">
                    <Icon name={item.icon} size={22} className="text-xbrand" />
                    <h3 className="t-h4 text-xprimary">{item.title}</h3>
                    <p className="t-body2 text-xsecondary">{item.body}</p>
                  </div>
                </ScrollReveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Workflow: text beside the screen it happens on, alternating sides. */}
      <section aria-labelledby="pro-feature-workflow" className="border-y x-hairline bg-xbg">
        <div className="x-container x-section">
          <ScrollReveal>
            <div className="flex flex-col gap-4">
              <h2 id="pro-feature-workflow" className="t-display2 text-xprimary max-w-[24ch]">{feature.workflow.heading}</h2>
              <p className="t-lead text-xsecondary max-w-[60ch]">{feature.workflow.lead}</p>
            </div>
          </ScrollReveal>
          <ol role="list" className="mt-12 flex flex-col gap-14 md:mt-16 md:gap-20">
            {feature.workflow.steps.map((step, index) => {
              const flip = index % 2 === 1;
              return (
                <li key={step.title} className="grid items-center gap-8 border-t x-hairline pt-8 md:grid-cols-12 md:gap-10">
                  <div className={`flex flex-col gap-4 ${step.media ? "md:col-span-4" : "md:col-span-8"} ${flip && step.media ? "md:order-2 md:col-start-9" : ""}`}>
                    <span className="t-data text-xtertiary">{String(index + 1).padStart(2, "0")}</span>
                    <h3 className="t-h3 text-xprimary">{step.title}</h3>
                    <p className="t-body1 text-xsecondary">{step.body}</p>
                  </div>
                  {step.media && (
                    <ScrollReveal className={`md:col-span-8 ${flip ? "md:order-1 md:col-start-1" : ""}`}>
                      <Media media={step.media} labels={labels} sizes="(max-width: 767px) 92vw, (max-width: 1280px) 62vw, 820px" />
                    </ScrollReveal>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {feature.details && (
        <section aria-labelledby="pro-feature-details" className="bg-xbg">
          <div className="x-container x-section flex flex-col gap-12">
            <ScrollReveal>
              <h2 id="pro-feature-details" className="t-display2 text-xprimary max-w-[24ch]">{feature.details.heading}</h2>
            </ScrollReveal>
            <ul role="list" className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
              {feature.details.items.map((item, index) => (
                <li key={item.title}>
                  <ScrollReveal delay={index * 60}>
                    <div className="flex flex-col gap-2 border-t border-xborder-subtle pt-5">
                      <h3 className="t-h5 text-xprimary">{item.title}</h3>
                      <p className="t-body2 text-xsecondary">{item.body}</p>
                    </div>
                  </ScrollReveal>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* What a buyer should know before relying on it. */}
      <section aria-labelledby="pro-feature-boundaries" className="bg-xbg-2">
        <div className="x-container x-section grid gap-10 md:grid-cols-12 md:gap-8">
          <ScrollReveal className="md:col-span-5">
            <h2 id="pro-feature-boundaries" className="t-display2 text-xprimary max-w-[18ch]">{feature.boundaries.heading}</h2>
          </ScrollReveal>
          <ul role="list" className="flex flex-col gap-6 md:col-span-7">
            {feature.boundaries.items.map((item) => (
              <li key={item} className="flex gap-4">
                <span aria-hidden="true" className="mt-1.5 w-[3px] flex-shrink-0 self-stretch rounded-full bg-xbrand" />
                <p className="t-body1 text-xsecondary">{item}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Questions: native disclosure, same pattern as the professionals page. */}
      <section aria-labelledby="pro-feature-faq">
        <div className="x-container x-section">
          <div className="grid gap-10 md:grid-cols-12 md:gap-8">
            <ScrollReveal className="md:col-span-4">
              <div className="flex flex-col gap-4 md:sticky md:top-[14vh]">
                <p className="t-eyebrow text-xtertiary">{t("faqEyebrow")}</p>
                <h2 id="pro-feature-faq" className="t-display2 text-xprimary max-w-[18ch]">Before you book a demo.</h2>
              </div>
            </ScrollReveal>
            <div className="md:col-span-8">
              {feature.faqs.map((item) => (
                <details key={item.q} className="faq group border-t x-hairline last:border-b">
                  <summary className="faq__summary flex cursor-pointer list-none items-center justify-between gap-6 py-5 md:py-6">
                    <span className="t-h4 text-xprimary">{item.q}</span>
                    <span className="faq__icon inline-flex h-8 w-8 flex-none items-center justify-center rounded-full border x-hairline text-xtertiary">
                      <Icon name="expand_more" size={16} />
                    </span>
                  </summary>
                  <div className="faq__body">
                    <p className="t-body1 text-xsecondary max-w-[60ch] pb-6">{item.a}</p>
                  </div>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section aria-labelledby="pro-feature-related" className="border-t x-hairline bg-xbg">
          <div className="x-container py-16 md:py-20 flex flex-col gap-8">
            <h2 id="pro-feature-related" className="t-h3 text-xprimary">More of Provider Workspace</h2>
            <ul role="list" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <li key={item.slug}>
                  <Link href={proFeatureHref(item.slug)} prefetch={false} className="pro-feature-card group flex h-full items-center gap-4 p-5">
                    <span className="nav-features__icon"><Icon name={item.icon} size={18} /></span>
                    <span className="t-h5 flex-1 text-xprimary">{item.title}</span>
                    <Icon name="arrow_forward" size={18} className="text-xtertiary transition-transform duration-200 group-hover:translate-x-0.5" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* The ask. The demo form lives on the professionals page. */}
      <section aria-labelledby="pro-feature-closing" className="border-t x-hairline bg-xbg">
        <div className="x-container flex flex-col items-center gap-6 py-24 text-center md:py-32">
          <h2 id="pro-feature-closing" className="t-display2 text-xprimary max-w-[22ch]">See it with your practice&rsquo;s workflow.</h2>
          <p className="t-lead text-xsecondary max-w-[48ch]">Book a demo to walk through Provider Workspace and discuss how your team works today.</p>
          <Link href={DEMO_HREF} className="x-btn x-btn--primary" data-magnetic>
            <span data-magnetic-inner>{t("heroCta")}</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
