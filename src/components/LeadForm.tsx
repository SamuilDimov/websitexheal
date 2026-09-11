"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Link } from "@/i18n/navigation";
import { leadEmail, leadTarget, submitLead, type LeadKind } from "@/lib/leads";
import { marketingEvent } from "@/lib/marketing-events";
import { clinicPath, type Clinic } from "@/lib/clinics";

const subscribe = () => () => {};

export default function LeadForm({ kind, listing, compact = false }: { kind: LeadKind; listing?: Pick<Clinic, "slug" | "name" | "website">; compact?: boolean }) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "preview" | "draft" | "error">("idle");
  const [draft, setDraft] = useState("");
  const submitting = useRef(false);
  const confirmation = useRef<HTMLDivElement>(null);
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  const configured = Boolean(leadTarget(kind));
  const isProfessional = kind === "professional";
  const isClinic = kind === "clinic";
  const id = `lead-${kind}`;
  const submitLabel = kind === "newsletter" ? "Subscribe" : kind === "professional" ? "Book a Demo" : "Send provider details";
  const emailLabel = kind === "newsletter" ? "Email subscription request" : submitLabel;

  useEffect(() => {
    if (status === "sent" && isClinic && confirmation.current) {
      confirmation.current.scrollIntoView({ block: "center", behavior: "instant" });
      confirmation.current.focus({ preventScroll: true });
    }
  }, [isClinic, status]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    if (!event.currentTarget.reportValidity()) return;
    const data = new FormData(event.currentTarget);
    if (data.get("company_url")) return;
    const details = {
      email: String(data.get("email") || "").trim(),
      ...(kind !== "newsletter" ? { company: String(data.get("company") || "").trim() } : {}),
      ...(isProfessional ? { message: String(data.get("message") || "").trim() } : {}),
      ...(isClinic ? { website: String(data.get("website") || "").trim(), message: [listing && `Listing: ${listing.slug}`, String(data.get("message") || "").trim() || "Please review this provider for the xHeal map."].filter(Boolean).join("\n") } : {}),
    };
    if (!configured) {
      const href = leadEmail(kind, details);
      setDraft(href);
      setStatus("draft");
      window.location.href = href;
      return;
    }
    submitting.current = true;
    setStatus("sending");
    try {
      const receipt = await submitLead(kind, details);
      setStatus(receipt.localPreview ? "preview" : "sent");
      if (!receipt.localPreview && !receipt.alreadyAccepted) marketingEvent({ event: "lead_request_accepted", form_type: kind });
    } catch {
      setStatus("error");
    } finally {
      submitting.current = false;
    }
  }

  if (status === "sent" && isProfessional) return <div role="status" className="x-card flex flex-col items-start gap-3 p-6 text-left md:p-8">
    <p className="t-h4 text-xprimary">Your demo request was received.</p>
    <p className="t-body2 text-xsecondary">We&apos;ll contact you to arrange a time.</p>
  </div>;
  if (status === "sent" && isClinic) return <div ref={confirmation} role="status" tabIndex={-1} className="flex scroll-mt-24 flex-col items-start gap-4 focus:outline-none">
    <p className="t-h4 text-xprimary">Your provider details were received.</p>
    <p className="t-body2 text-xsecondary">We&apos;ll review them and email you if we need anything else.</p>
    <Link href="/clinics" className="x-link">Back to providers →</Link>
  </div>;
  if (status === "sent") return <p role="status" className="t-body2 text-xprimary">Your subscription request was received.</p>;
  if (status === "preview") return <p role="status" className="t-body2 text-xprimary">Your request was saved in this local preview. No email was sent.</p>;

  return <form method="post" onSubmit={submit} className={`flex flex-col ${isProfessional ? "pro-demo-form gap-5" : isClinic ? "provider-request-form gap-5" : "gap-4"}`} aria-label={submitLabel} aria-busy={status === "sending"}>
    {isClinic && listing && <p className="t-body3 text-xsecondary">Updating <Link href={clinicPath(listing)} className="underline underline-offset-4">{listing.name}</Link>. Add your changes in the note below.</p>}
    {kind !== "newsletter" && <div className={isProfessional ? "flex flex-col gap-2" : undefined}>
      <label htmlFor={`${id}-company`} className={isProfessional ? "t-body3 text-xprimary" : "t-body3 block mb-2"}>{isProfessional ? "Practice name" : "Provider or practice name"}</label>
      <input id={`${id}-company`} name="company" autoComplete="organization" required disabled={status === "sending"} pattern={".*\\S.*"} title={isProfessional ? "Enter your practice name." : "Enter the provider or practice name."} defaultValue={isClinic ? listing?.name : undefined} placeholder={isProfessional ? "Your practice name" : "Provider or practice name"} maxLength={160} className="pro-field" />
    </div>}
    {isClinic && <div>
      <label htmlFor={`${id}-website`} className="t-body3 block mb-2">Official website</label>
      <input id={`${id}-website`} name="website" type="url" inputMode="url" autoCapitalize="none" autoCorrect="off" placeholder="https://provider.com" required disabled={status === "sending"} defaultValue={listing?.website} maxLength={500} pattern="https?://.+" title="Use the provider's website, starting with https://." onBlur={(event) => {
        const value = event.currentTarget.value.trim();
        event.currentTarget.value = value && !/^[a-z][a-z\d+.-]*:/i.test(value) ? `https://${value}` : value;
      }} className="pro-field" />
    </div>}
    <div className={isProfessional ? "flex flex-col gap-2" : undefined}>
      <label htmlFor={`${id}-email`} className={compact ? "sr-only" : isProfessional ? "t-body3 text-xprimary" : "t-body3 block mb-2"}>{isProfessional ? "Work email" : isClinic ? "Your email" : "Email"}</label>
      <input id={`${id}-email`} name="email" type="email" required disabled={status === "sending"} autoComplete="email" placeholder={isProfessional ? "you@practice.com" : "you@example.com"} maxLength={254} className="pro-field" />
    </div>
    {isProfessional && <div className="flex flex-col gap-2">
      <label htmlFor={`${id}-message`} className="t-body3 text-xprimary">Message (optional)</label>
      <textarea id={`${id}-message`} name="message" rows={4} maxLength={2000} disabled={status === "sending"} placeholder="Tell us about your practice or what you'd like to see." className="pro-field" />
    </div>}
    {isClinic && <div>
      <label htmlFor={`${id}-message`} className="t-body3 block mb-2">Note (optional)</label>
      <textarea id={`${id}-message`} name="message" rows={3} maxLength={4000} disabled={status === "sending"} placeholder="A location, a listing update or a question about connecting to xHeal." className="pro-field" />
    </div>}
    <div className="hidden" aria-hidden="true"><label>Leave this empty<input name="company_url" tabIndex={-1} autoComplete="off" /></label></div>
    <label className={`flex items-start text-xsecondary ${isProfessional || isClinic ? "gap-3 text-sm leading-6" : "gap-2 t-caption"}`}><input type="checkbox" required disabled={status === "sending"} className={`mt-1 accent-[#4764ff] ${isProfessional || isClinic ? "size-4 shrink-0" : ""}`} />
      <span>{kind === "newsletter" ? "Send me the xHeal newsletter. I can unsubscribe at any time. " : kind === "professional" ? "xHeal may use these details to respond to my demo request. " : "xHeal may use these details to respond to my request. "}<Link href="/privacy-policy" className="underline underline-offset-4">Privacy Policy</Link>.</span>
    </label>
    <button type="submit" disabled={!hydrated || status === "sending"} className="x-btn x-btn--primary justify-center disabled:opacity-60">{status === "sending" ? "Sending…" : configured ? submitLabel : emailLabel}</button>
    {isProfessional && configured && <p className="t-body3 text-xsecondary text-center">We&apos;ll contact you to arrange a time.</p>}
    <noscript><p className="t-body3">To send a request without JavaScript, <a href="mailto:support@xheal.ai" className="underline">email support@xheal.ai</a>.</p></noscript>
    {!configured && status !== "draft" && <p className="t-caption text-xtertiary">{kind === "professional" ? "Opens an email draft. Send it to request your demo." : "Opens an email draft. Send it to complete your request."}</p>}
    {status === "draft" && <p role="status" className="t-body3 text-xsecondary">Your request has not been sent by this website. <a href={draft} className="underline">Open the email draft</a> and send it to support@xheal.ai.</p>}
    {status === "error" && <p role="alert" className="t-body3 text-xprimary">We couldn’t confirm receipt. Your details are still here. Please try again or <a href="mailto:support@xheal.ai" className="underline">email support@xheal.ai</a>.</p>}
  </form>;
}
