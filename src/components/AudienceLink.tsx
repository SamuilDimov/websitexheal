"use client";

import type { ComponentProps } from "react";
import { Link as BaseLink } from "@/i18n/base-navigation";
import { audienceHref } from "@/lib/audience";
import { useAudience } from "@/components/AudienceProvider";

type Props = Omit<ComponentProps<typeof BaseLink>, "href"> & { href: string; preserveAudience?: boolean };

/** Real hrefs preserve audience in new tabs as well as client-side navigation. */
export default function AudienceLink({ href, preserveAudience = true, ...props }: Props) {
  const { audience, homeHref } = useAudience();
  const destination = preserveAudience ? audienceHref(href === "/" ? homeHref : href, audience) : href;
  return <BaseLink {...props} href={destination} />;
}
