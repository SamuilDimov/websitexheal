import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { BlogCategory } from "@/types/content";

import { APP_STORE_URL } from "@/lib/site";
const nextSteps: Partial<Record<BlogCategory, { title: string; text: string; href: string; action: string }>> = {
  "doctor-specialist-visits": { title: "Put your next appointment in context.", text: "See how a record, a wearable trend and a dated note can become a useful summary. Start with the information you already have.", href: "/specialist-ready-reports#example-summary", action: "Read the example summary" },
  "lab-results-records": { title: "Start with one report.", text: "Add a record to your health timeline, check the extracted details and keep the original source in view.", href: "/guides/advanced-features/document-upload", action: "Follow the record-upload guide" },
  "chronic-condition-management": { title: "Keep a clearer symptom history.", text: "Record what happened and when. Review those notes beside your available trends before your next care conversation.", href: "/flare-up-trigger-patterns", action: "Explore symptom tracking" },
  "fitness-recovery": { title: "Bring today's context to your training.", text: "Explore workout guidance, logging and the information behind Body Today.", href: "/workouts", action: "See the workout flow" },
  "lifestyle-wellness": { title: "Remember what changed.", text: "Keep dated notes about your routine and review them alongside symptoms and wearable trends.", href: "/log-life-events", action: "Explore life-event logging" },
};

export default async function ArticleCTA({ category }: { category: BlogCategory }) {
  const t = await getTranslations("Blog");
  const step = nextSteps[category] ?? { title: "Start with what you have.", text: "Bring a report, a wearable trend or an everyday note into your health picture. See how that context can help you prepare for a visit.", href: "/specialist-ready-reports#example-summary", action: "Read the example summary" };

  return (
    <aside aria-label="Put this guide into practice" data-marketing-surface="article" className="cta-surface p-8 flex flex-col items-start gap-4 my-10">
      <h2 className="t-h3 text-xprimary">{step.title}</h2>
      <p className="t-body2 text-xsecondary max-w-[480px]">
        {step.text}
      </p>
      <Link href={step.href} className="x-link" data-marketing-action="article-next-step">{step.action} →</Link>
      <a
        href={APP_STORE_URL}
        target="_blank"
        rel="noopener noreferrer"
        data-magnetic
        className="mt-2"
      >
        <Image
          src="/images/app-store-badge.svg"
          alt={t("ctaAppStoreAlt")}
          width={160}
          height={53}
          className="hover:opacity-90 transition-opacity"
        />
      </a>
      <Link href="/how-we-handle-data" className="t-caption text-xsecondary underline underline-offset-4">How your information and sharing choices work</Link>
    </aside>
  );
}
