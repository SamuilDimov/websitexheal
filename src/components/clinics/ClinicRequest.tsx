"use client";

import LeadForm from "@/components/LeadForm";
import { useAudience } from "@/components/AudienceProvider";
import type { Clinic } from "@/lib/clinics";

export default function ClinicRequest({ providers }: { providers: Pick<Clinic, "slug" | "name" | "website">[] }) {
  const { search } = useAudience();
  const slug = new URLSearchParams(search).get("listing");
  const listing = providers.find((provider) => provider.slug === slug);
  return <LeadForm key={listing?.slug ?? "new"} kind="clinic" listing={listing} />;
}
