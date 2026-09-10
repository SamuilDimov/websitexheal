"use client";

import { useEffect, useState } from "react";
import LeadForm from "@/components/LeadForm";

export default function ClinicRequest() {
  const [request, setRequest] = useState<{ listing: string; role: "visitor" | "practice" }>({ listing: "", role: "visitor" });
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const slug = params.get("listing") || "";
    const frame = requestAnimationFrame(() => setRequest({ listing: /^[a-z0-9-]{1,120}$/.test(slug) ? slug : "", role: params.get("role") === "practice" ? "practice" : "visitor" }));
    return () => cancelAnimationFrame(frame);
  }, []);
  return <LeadForm key={request.role} kind="clinic" listing={request.listing} initialRole={request.role} />;
}
