"use client";

import { useEffect, useState } from "react";
import LeadForm from "@/components/LeadForm";

export default function ClinicRequest() {
  const [listing, setListing] = useState("");
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("listing") || "";
    const frame = requestAnimationFrame(() => setListing(/^[a-z0-9-]{1,120}$/.test(slug) ? slug : ""));
    return () => cancelAnimationFrame(frame);
  }, []);
  return <LeadForm kind="clinic" listing={listing} />;
}
