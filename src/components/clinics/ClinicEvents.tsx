"use client";

import { useEffect } from "react";
import { marketingEvent } from "@/lib/marketing-events";

export default function ClinicEvents({ slug }: { slug: string }) {
  useEffect(() => {
    marketingEvent({ event: "clinic_profile_opened", listing_slug: slug });
    const handle = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const anchor = event.target.closest<HTMLAnchorElement>("main a[href]");
      if (!anchor) return;
      const action = anchor.dataset.clinicAction;
      if (action === "website" || action === "directions" || action === "phone" || action === "email") marketingEvent({ event: "clinic_action_clicked", listing_slug: slug, action });
    };
    document.addEventListener("click", handle);
    return () => document.removeEventListener("click", handle);
  }, [slug]);
  return null;
}
