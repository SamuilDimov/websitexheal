"use client";

import { useEffect, useId, useState } from "react";
import { handoffUrl, isConnected, type ClinicSummary } from "@/lib/clinics";
import { Link } from "@/i18n/navigation";
import { marketingEvent } from "@/lib/marketing-events";

export default function ClinicHandoff({ clinic, appOrigin = process.env.NEXT_PUBLIC_XHEAL_APP_ORIGIN }: { clinic: ClinicSummary; appOrigin?: string }) {
  const [availability, setAvailability] = useState<{ connected: boolean; url: string | null } | null>(null);
  const [opened, setOpened] = useState(false);
  const headingId = useId();
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const refresh = () => {
      clearTimeout(timer);
      setAvailability({ connected: isConnected(clinic), url: handoffUrl(clinic, appOrigin) });
      const remaining = Date.parse(clinic.connection?.validUntil ?? "") - Date.now();
      if (remaining > 0) timer = setTimeout(refresh, Math.min(remaining + 20, 86_400_000));
    };
    const frame = requestAnimationFrame(refresh);
    window.addEventListener("focus", refresh);
    return () => { cancelAnimationFrame(frame); clearTimeout(timer); window.removeEventListener("focus", refresh); };
  }, [clinic, appOrigin]);
  const connected = availability?.connected ?? isConnected(clinic);
  const url = availability?.url;

  if (!connected) return <div className="x-card p-6"><h2 className="t-h4">Contact this provider directly.</h2><p className="t-body2 text-xsecondary mt-3">{clinic.connection ? "This sharing connection needs to be rechecked. Use the official contact details to arrange a visit while it is unavailable." : "Explore this provider's published services and contact details. Health sharing through xHeal is not available for this listing."}</p><Link href={`/clinics/submit?listing=${clinic.slug}`} className="x-link mt-4">{clinic.connection ? "Ask about this connection" : "Ask xHeal about connecting this provider"} →</Link></div>;
  return <section className="x-card p-6" aria-labelledby={headingId}><h2 id={headingId} className="t-h4">Share your health picture</h2>
    <p className="t-body2 text-xsecondary mt-3">This provider can receive health context through xHeal. Continue to {clinic.name} and review your sharing choice in the app before granting access. Opening the link does not share your information.</p>
    {url ? <a href={url} target="_blank" rel="noopener noreferrer" className="x-btn x-btn--primary mt-5" onClick={(event) => {
      if (!handoffUrl(clinic, appOrigin)) { event.preventDefault(); setAvailability({ connected: isConnected(clinic), url: null }); return; }
      setOpened(true); marketingEvent({ event: "clinic_action_clicked", listing_slug: clinic.slug, action: "sharing" });
    }}>Share your health picture ↗</a> : <p role="status" className="t-body2 mt-4">{availability ? <>The sharing link is temporarily unavailable. Contact the clinic or <a href="mailto:support@xheal.ai" className="underline">xHeal support</a> to continue.</> : "Checking sharing availability…"}</p>}
    {opened && <p className="t-body3 mt-4" role="status">Opened xHeal in a new tab. If sign-in takes you away from this provider, return here and select “Share your health picture” again. You’ll review the sharing choice before confirming.</p>}
    <p className="t-caption text-xsecondary mt-4">Connection checked {clinic.connection?.checkedAt}. xHeal checks provider availability and access in the app. <Link href="/how-we-handle-data" className="underline">How sharing works</Link>.</p>
  </section>;
}
