"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { storeUrl, useAppPlatform } from "@/lib/app-platform";
import Icon from "@/components/ui/Icon";
import AppleLogo from "@/components/ui/AppleLogo";
import GooglePlayLogo from "@/components/ui/GooglePlayLogo";
import AudienceSwitch from "@/components/ui/AudienceSwitch";
import { useAudience } from "@/components/AudienceProvider";
import { PROFESSIONAL_PATH } from "@/lib/audience";

/**
 * Capsule navigation (redesign phase 2).
 *
 * A fixed, transparent shell holds a centred capsule. After 48 px of scroll
 * the capsule gains a translucent card background, a blur and a hairline.
 * When a dark section (`data-surface="dark"`) sits under the capsule the
 * capsule itself switches to the dark token set so it stays legible.
 *
 * The capsule is audience-aware. `/professionals` is the same company seen
 * from the buying side, so the switch, the links and the call to action all
 * change with it: the consumer view asks for a download, the professional
 * view asks for a demo. Shared topics keep that audience in the URL.
 */
export default function Navbar() {
  const t = useTranslations("Navbar");
  const tPro = useTranslations("ProNavbar");
  const { pathname, hash, isPro, homeHref } = useAudience();
  const platform = useAppPlatform();
  const surfaceKey = `${pathname}:${isPro}`;
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [surface, setSurface] = useState<{ path: string; dark: boolean } | null>(null);
  const shellRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const overDark = surface?.path === surfaceKey ? surface.dark : isPro;

  const links = [
    { href: isPro ? `${PROFESSIONAL_PATH}#workspace` : "/#features", label: isPro ? tPro("workspace") : t("features") },
    { href: `${homeHref}#how-it-works`, label: t("howItWorks") },
    { href: isPro ? `${PROFESSIONAL_PATH}#pricing` : "/clinics", label: isPro ? tPro("pricing") : t("findProviders") },
  ];
  const isCurrent = (href: string) => href.includes("#")
    ? href === `${pathname}${hash === "#shared-context" ? "#how-it-works" : hash}`
    : pathname === href || pathname.startsWith(`${href}/`);

  // Observe page surfaces only. Observing the capsule or the hidden mobile
  // sheet made the header detect its own dark state and stay dark on light pages.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 48);
      const sampleY = (shellRef.current?.getBoundingClientRect().height ?? 72) / 2;
      const dark = isPro || Array.from(
        document.querySelectorAll<HTMLElement>("[data-nav-surface='dark']"),
      ).some((section) => {
        const rect = section.getBoundingClientRect();
        return rect.top <= sampleY && rect.bottom > sampleY;
      });
      setSurface((previous) =>
        previous?.path === surfaceKey && previous.dark === dark
          ? previous
          : { path: surfaceKey, dark },
      );
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [surfaceKey, isPro]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const overflow = document.body.style.overflow;
    const background = Array.from(
      document.querySelectorAll<HTMLElement>("main, main + [data-nav-surface]"),
    ).map((element) => ({ element, inert: element.inert }));
    document.body.style.overflow = "hidden";
    background.forEach(({ element }) => { element.inert = true; });
    const button = menuButtonRef.current;
    const frame = requestAnimationFrame(() => {
      const menu = menuRef.current;
      // Opening focus must not override a link already chosen by the user
      // before this frame, or Enter can activate the audience switch instead.
      if (menu && !menu.contains(document.activeElement)) {
        menu.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });
      }
    });
    const desktop = window.matchMedia("(min-width: 1200px)");
    const closeOnDesktop = () => { if (desktop.matches) setIsOpen(false); };
    desktop.addEventListener("change", closeOnDesktop);
    return () => {
      cancelAnimationFrame(frame);
      desktop.removeEventListener("change", closeOnDesktop);
      document.body.style.overflow = overflow;
      background.forEach(({ element, inert }) => { element.inert = inert; });
      button?.focus({ preventScroll: true });
    };
  }, [isOpen]);

  // The open sheet paints its own ground, so the capsule matches the sheet
  // rather than whatever section is scrolled under it. On the professional
  // view that ground is dark end to end.
  const sheetSurface = isPro ? "dark" : "light";
  const capsuleSurface = isOpen ? sheetSurface : overDark ? "dark" : "light";

  return (
    <>
      <header
        ref={shellRef}
        className="fixed inset-x-0 top-0 z-[1000] pointer-events-none"
        role="banner"
      >
        <div className="mx-auto flex h-[72px] w-full max-w-[1240px] items-center justify-center px-4 max-[479px]:px-3">
          <nav
            aria-label={t("primaryNavigation")}
            data-surface={capsuleSurface}
            data-scrolled={scrolled || isOpen ? "true" : "false"}
            className="nav-capsule pointer-events-auto"
          >
            <Link href={homeHref} onClick={() => setIsOpen(false)} className="nav-capsule__logo" aria-label="xHeal">
              <Image
                src="/images/logo.svg"
                alt=""
                width={120}
                height={34}
                className="nav-logo h-[26px] w-auto"
                priority
              />
            </Link>

            <AudienceSwitch onNavigate={() => setIsOpen(false)} />

            <ul className="nav-capsule__links hidden min-[1200px]:flex" role="list">
              {links.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} prefetch={false} aria-current={isCurrent(item.href) ? (item.href.includes("#") ? "location" : "page") : undefined} className="nav-capsule__link t-nav">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="ml-auto flex items-center gap-1.5 min-[1200px]:ml-1">
              {isPro ? (
                <Link
                  href={`${PROFESSIONAL_PATH}#book-demo`}
                  onClick={() => setIsOpen(false)}
                  className="nav-capsule__cta"
                >
                  <span>{tPro("cta")}</span>
                  <Icon name="arrow_forward" size={15} />
                </Link>
              ) : (
                <a
                  href={storeUrl(platform)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nav-capsule__cta"
                >
                  {platform === "android" ? <GooglePlayLogo size={14} className="nav-capsule__cta-icon" /> : <AppleLogo size={15} className="nav-capsule__cta-icon" />}
                  <span className="max-[359px]:sr-only">{t("getApp")}</span>
                </a>
              )}

              <button
                ref={menuButtonRef}
                type="button"
                className="nav-capsule__menu min-[1200px]:hidden"
                onClick={() => setIsOpen((open) => !open)}
                aria-label={isOpen ? t("closeMenu") : t("toggleMenu")}
                aria-expanded={isOpen}
                aria-controls="mobile-menu"
              >
                <Icon name={isOpen ? "close" : "menu"} size={20} />
              </button>
            </div>
          </nav>
        </div>
      </header>

      {/* Mobile sheet */}
      <div
        ref={menuRef}
        id="mobile-menu"
        data-surface={sheetSurface}
        className={`nav-sheet min-[1200px]:hidden ${isOpen ? "is-open" : ""}`}
        aria-hidden={!isOpen}
        inert={!isOpen}
      >
        <nav aria-label={t("primaryNavigation")} className="nav-sheet__inner">
          <AudienceSwitch
            variant="sheet"
            className="mb-6"
            onNavigate={() => setIsOpen(false)}
          />
          <ul role="list" className="nav-sheet__links">
            {links.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  prefetch={false}
                  onClick={() => setIsOpen(false)}
                  className="nav-sheet__link t-h3"
                  aria-current={isCurrent(item.href) ? (item.href.includes("#") ? "location" : "page") : undefined}
                  tabIndex={isOpen ? 0 : -1}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="nav-sheet__footer">
            {isPro ? (
              <Link
                href={`${PROFESSIONAL_PATH}#book-demo`}
                onClick={() => setIsOpen(false)}
                className="nav-sheet__cta"
                tabIndex={isOpen ? 0 : -1}
              >
                <span>{tPro("cta")}</span>
                <Icon name="arrow_forward" size={18} />
              </Link>
            ) : (
              <a
                href={storeUrl(platform)}
                target="_blank"
                rel="noopener noreferrer"
                className="nav-sheet__cta"
                tabIndex={isOpen ? 0 : -1}
              >
                {platform === "android" ? <GooglePlayLogo size={17} /> : <AppleLogo size={18} />}
                <span>{t("getApp")}</span>
              </a>
            )}
          </div>
        </nav>
      </div>
    </>
  );
}
