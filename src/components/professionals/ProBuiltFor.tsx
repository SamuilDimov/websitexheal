import { useTranslations } from "next-intl";
import ScrollReveal from "@/components/ui/ScrollReveal";

/**
 * Who the workspace is for.
 *
 * The consumer page runs `WorksWithSection` here — the sources xHeal reads.
 * Its professional counterpart names the rooms the workspace belongs in.
 * These are practice types, not customers: nothing on this page claims a
 * logo we have not earned.
 */
export default function ProBuiltFor() {
  const t = useTranslations("Pro");
  const items = [1, 2, 3, 4, 5].map((n) => t(`builtFor${n}`));

  return (
    <section aria-labelledby="pro-built-for" className="border-y x-hairline bg-xbg">
      <div className="x-container grid gap-6 py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:items-start lg:gap-12 lg:py-14">
        <h2
          id="pro-built-for"
          className="t-h4 text-xprimary max-w-[26ch]"
        >
          {t("builtForHeading")}
        </h2>
        <ScrollReveal className="min-w-0">
          <ul role="list" className="flex flex-wrap gap-x-3 gap-y-3">
            {items.map((item) => (
              <li key={item} className="pro-chip t-data max-w-full">
                {item}
              </li>
            ))}
          </ul>
        </ScrollReveal>
      </div>
    </section>
  );
}
