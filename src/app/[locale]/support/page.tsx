"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

import PageHeader from "@/components/ui/PageHeader";
const faqKeys = [
  "faq1", "faq2", "faq3", "faq4", "faq5", "faq6", "faq7", "faq8", "faq9",
] as const;

const tasks = [
  { question: "How do I add a lab report?", answer: "Start with a readable PDF or photo of a report you already have. Open Timeline, use the add-file action and review the preview and any usage allowance before continuing.", href: "/guides/advanced-features/document-upload", action: "Follow the record-upload guide" },
  { question: "How do I check the information extracted from a document?", answer: "Find the record in Timeline and compare its date, values and units with the original document. Use the available correction controls or contact support if you find an error.", href: "/guides/advanced-features/document-upload", action: "See how to check an uploaded record" },
  { question: "How do I connect Apple Health?", answer: "Follow the Apple Health connection prompts in xHeal. Review the requested data categories and choose the permissions you want to grant.", href: "/guides/getting-started/connecting-apple-health", action: "Read the Apple Health guide" },
  { question: "How do I prepare an appointment summary?", answer: "Gather the relevant records, dated changes and questions you want to discuss. Check the summary against the original sources and ask your practice how it prefers to receive information.", href: "/specialist-ready-reports#example-summary", action: "See an example appointment summary" },
  { question: "How does sharing with a clinic work?", answer: "At an xHeal-connected clinic, continue in xHeal to review the recipient, appointment and sharing choice before confirming. Browsing a listing or uploading a record does not give a clinic access.", href: "/how-we-handle-data", action: "Read how data sharing works" },
  { question: "Where can I check my plan and feature access?", answer: "Check your current plan and purchase screens in the app for included features, usage allowances and subscription terms. Review the price and renewal terms before confirming a paid option.", href: "/guides/account-rewards/subscription-plans", action: "Read the subscription guide" },
];

function FAQItem({
  question,
  answer,
  href,
  action,
}: {
  question: string;
  answer: string;
  href?: string;
  action?: string;
}) {
  return (
    <details className="border-b border-xborder group">
      <summary className="w-full text-left py-6 flex justify-between items-start gap-5 cursor-pointer">
        <h3 className="t-h4 text-xprimary group-hover:text-xbrand transition-colors duration-200">
          {question}
        </h3>
        <span
          aria-hidden="true"
          className="text-xbrand text-[24px] font-light leading-none flex-shrink-0 mt-1 transition-transform duration-300 group-open:rotate-45"
        >
          +
        </span>
      </summary>
      <div className="pb-6">
        <p className="t-body1 text-xsecondary">{answer}</p>
        {href && <Link href={href} className="x-link mt-4">{action} →</Link>}
      </div>
    </details>
  );
}

export default function SupportPage() {
  const t = useTranslations("Support");

  return (
    <>
      <PageHeader title="Help using xHeal" lead="Find help adding records, connecting information and preparing for your next appointment." />

      {/* FAQ Section */}
      <section className="bg-xbg">
        <div className="x-container pb-24 pt-4">
          <div className="w-full max-w-[760px]">
            <h2 className="t-h3 text-xprimary mb-5">Start with what you want to do</h2>
            <p className="t-body1 text-xsecondary mb-10">
              {t("faqDescription")}{" "}
              <a
                href={`mailto:${t("faqEmail")}`}
                className="text-xbrand hover:underline"
              >
                {t("faqEmail")}
              </a>
            </p>

            <div className="flex flex-col">
              {tasks.map((task) => <FAQItem key={task.question} {...task} />)}
            </div>
            <h2 className="t-h3 text-xprimary mt-16 mb-5">xHeal features explained</h2>
            <div className="flex flex-col">
              {faqKeys.map((key) => (
                <FAQItem
                  key={key}
                  question={t(`${key}Question`)}
                  answer={t(`${key}Answer`)}
                />
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
