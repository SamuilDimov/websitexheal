"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import Icon from "@/components/ui/Icon";
import { featureMeta } from "@/data/cross-links";
import { proFeatureHref, proFeatures } from "@/data/pro-features/registry";

const FEATURE_ORDER = [
  "chat-with-your-health",
  "health-timeline",
  "specialist-ready-reports",
  "health-awareness",
  "flare-up-trigger-patterns",
  "log-life-events",
  "nutrition",
  "workouts",
  "mindfulness",
] as const;

type FeatureLink = { href: string; title: string; icon: string };

const consumerFeatures: FeatureLink[] = FEATURE_ORDER.map((slug) => ({ href: `/${slug}`, ...featureMeta[slug] }));
const practiceFeatures: FeatureLink[] = proFeatures.map(({ slug, title, icon }) => ({ href: proFeatureHref(slug), title, icon }));

/** Each audience's feature pages: the consumer app, or Provider Workspace. */
export function featureLinks(isPro: boolean) {
  return isPro ? practiceFeatures : consumerFeatures;
}

function isFeaturePath(features: FeatureLink[], pathname: string) {
  return features.some((feature) => feature.href === pathname);
}

/**
 * An audience's feature pages as a disclosure, not a hover menu: it opens on
 * click or keyboard, closes on Escape, outside interaction or navigation,
 * and every entry is a real page link.
 */
export function FeaturesDropdown({ pathname, features }: { pathname: string; features: FeatureLink[] }) {
  const t = useTranslations("Navbar");
  // Keyed to the page it was opened on, so any navigation closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const rootRef = useRef<HTMLLIElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const outside = (event: Event) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpenOn(null);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpenOn(null);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <li ref={rootRef} className="nav-features">
      <button
        ref={buttonRef}
        type="button"
        className="nav-capsule__link nav-features__trigger t-nav"
        aria-expanded={open}
        aria-controls={panelId}
        data-current={isFeaturePath(features, pathname) ? "true" : undefined}
        onClick={() => setOpenOn(open ? null : pathname)}
      >
        {t("features")}
        <Icon name="expand_more" size={16} className="nav-features__chevron" />
      </button>
      <div id={panelId} className="nav-features__panel" hidden={!open}>
        <ul role="list" className="nav-features__grid">
          {features.map((feature) => (
            <li key={feature.href}>
              <Link
                href={feature.href}
                prefetch={false}
                className="nav-features__item"
                aria-current={pathname === feature.href ? "page" : undefined}
                onClick={() => setOpenOn(null)}
              >
                <span className="nav-features__icon"><Icon name={feature.icon} size={18} /></span>
                <span>{feature.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}

/** The same pages as an expandable group inside the mobile sheet. */
export function FeaturesSheetGroup({ pathname, features, tabIndex, onNavigate }: { pathname: string; features: FeatureLink[]; tabIndex: number; onNavigate: () => void }) {
  const t = useTranslations("Navbar");
  const [expanded, setExpanded] = useState(false);
  const listId = useId();

  return (
    <li>
      <button
        type="button"
        className="nav-sheet__link nav-sheet__toggle t-h3"
        aria-expanded={expanded}
        aria-controls={listId}
        data-current={isFeaturePath(features, pathname) ? "true" : undefined}
        tabIndex={tabIndex}
        onClick={() => setExpanded((value) => !value)}
      >
        {t("features")}
        <Icon name="expand_more" size={22} className="nav-features__chevron" />
      </button>
      <ul id={listId} role="list" className="nav-sheet__sublist" hidden={!expanded}>
        {features.map((feature) => (
          <li key={feature.href}>
            <Link
              href={feature.href}
              prefetch={false}
              className="nav-sheet__sublink"
              aria-current={pathname === feature.href ? "page" : undefined}
              tabIndex={tabIndex}
              onClick={onNavigate}
            >
              <span className="nav-features__icon"><Icon name={feature.icon} size={18} /></span>
              <span>{feature.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </li>
  );
}
