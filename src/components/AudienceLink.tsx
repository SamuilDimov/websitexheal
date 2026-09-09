"use client";

import type { ComponentProps, MouseEvent } from "react";
import { Link as BaseLink } from "@/i18n/base-navigation";
import { audienceHref } from "@/lib/audience";
import { useAudience } from "@/components/AudienceProvider";

type Props = Omit<ComponentProps<typeof BaseLink>, "href"> & { href: string; preserveAudience?: boolean };

/** Real hrefs preserve audience in new tabs as well as client-side navigation. */
export default function AudienceLink({ href, preserveAudience = true, onClick, ...props }: Props) {
  const { audience, homeHref } = useAudience();
  const destination = preserveAudience ? audienceHref(href === "/" ? homeHref : href, audience) : href;

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (event.defaultPrevented || props.scroll === false || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const link = event.currentTarget;
    if ((link.target && link.target.toLowerCase() !== "_self") || link.hasAttribute("download") || !link.hash || link.href !== window.location.href) return;

    let id: string;
    try {
      id = decodeURIComponent(link.hash.slice(1));
    } catch {
      return;
    }
    const target = document.getElementById(id);
    if (!target) return;

    // Next treats the current URL as a no-op. Revisit its anchor explicitly,
    // after the mobile menu closes, using the CSS scroll offset and motion preference.
    event.preventDefault();
    window.requestAnimationFrame(() => target.scrollIntoView({ block: "start" }));
  }

  return <BaseLink {...props} href={destination} onClick={handleClick} />;
}
