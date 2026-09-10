"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { Link } from "@/i18n/navigation";
import { leadEmail, leadTarget, submitLead, type LeadKind } from "@/lib/leads";
import { marketingEvent } from "@/lib/marketing-events";

const subscribe = () => () => {};

export default function LeadForm({ kind, listing = "", compact = false, initialRole = "visitor" }: { kind: LeadKind; listing?: string; compact?: boolean; initialRole?: "visitor" | "practice" }) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "preview" | "draft" | "error">("idle");
  const [draft, setDraft] = useState("");
  const [role, setRole] = useState(initialRole);
  const submitting = useRef(false);
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  const configured = Boolean(leadTarget(kind));
  const isProfessional = kind === "professional";
  const id = `lead-${kind}`;
  const submitLabel = kind === "newsletter" ? "Subscribe" : kind === "professional" ? "Book a Demo" : "Send listing request";
  const emailLabel = kind === "newsletter" ? "Email subscription request" : kind === "professional" ? submitLabel : "Email listing request";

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
      ...(kind === "clinic" ? { website: String(data.get("website") || "").trim(), message: `${listing ? `Listing: ${listing}\n` : ""}Requester: ${role === "practice" ? "Practice representative" : "Member / visitor"}\nRequest: ${data.get("request") || "suggestion"}\n${data.get("message") || ""}` } : {}),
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
  if (status === "sent") return <p role="status" className="t-body2 text-xprimary">{kind === "newsletter" ? "Your subscription request was received." : "Your listing request was received."}</p>;
  if (status === "preview") return <p role="status" className="t-body2 text-xprimary">Your request was saved in this local preview. No email was sent.</p>;

  return <form method="post" onSubmit={submit} className={`flex flex-col ${isProfessional ? "pro-demo-form gap-5" : "gap-4"}`} aria-label={submitLabel} aria-busy={status === "sending"}>
    {kind === "clinic" && <>
      <fieldset className="flex flex-col gap-3">
        <legend className="t-body3 mb-3">I’m contacting xHeal as</legend>
        <label className="flex gap-2 items-center t-body3"><input type="radio" name="role" value="visitor" checked={role === "visitor"} onChange={() => setRole("visitor")} /> A member or visitor</label>
        <label className="flex gap-2 items-center t-body3"><input type="radio" name="role" value="practice" checked={role === "practice"} onChange={() => setRole("practice")} /> A practice representative</label>
      </fieldset>
      <p className="t-caption text-xsecondary">{role === "practice" ? "Request a listing, correct your profile or ask about connecting your practice. We'll check the business and follow up about the next steps." : "Suggest a provider or a correction, or ask us to explore a connection. You don't need to represent the practice."}</p>
      <div><label htmlFor={`${id}-request`} className="t-body3 block mb-2">What would you like to do?</label><select key={role} id={`${id}-request`} name="request" className="pro-field" defaultValue="suggestion">
        <option value="suggestion">Suggest a listing</option><option value="correction">Correct a detail</option><option value="connection">Ask about connecting a provider</option>{role === "practice" && <option value="claim">Request profile ownership verification</option>}
      </select></div>
    </>}
    {kind !== "newsletter" && <div className={isProfessional ? "flex flex-col gap-2" : undefined}>
      <label htmlFor={`${id}-company`} className={isProfessional ? "t-body3 text-xprimary" : "t-body3 block mb-2"}>{isProfessional ? "Practice name" : role === "visitor" ? "Provider or practice name (optional)" : "Practice or business name (optional)"}</label>
      <input id={`${id}-company`} name="company" autoComplete="organization" required={isProfessional} disabled={status === "sending"} pattern={isProfessional ? ".*\\S.*" : undefined} title={isProfessional ? "Enter your practice name." : undefined} placeholder={isProfessional ? "Your practice name" : undefined} maxLength={160} className="pro-field" />
    </div>}
    <div className={isProfessional ? "flex flex-col gap-2" : undefined}>
      <label htmlFor={`${id}-email`} className={compact ? "sr-only" : isProfessional ? "t-body3 text-xprimary" : "t-body3 block mb-2"}>{kind === "newsletter" || (kind === "clinic" && role === "visitor") ? "Email" : "Work email"}</label>
      <input id={`${id}-email`} name="email" type="email" required disabled={status === "sending"} autoComplete="email" placeholder={isProfessional ? "you@practice.com" : "Email address"} maxLength={254} className="pro-field" />
    </div>
    {isProfessional && <div className="flex flex-col gap-2">
      <label htmlFor={`${id}-message`} className="t-body3 text-xprimary">Message (optional)</label>
      <textarea id={`${id}-message`} name="message" rows={4} maxLength={2000} disabled={status === "sending"} placeholder="Tell us about your practice or what you'd like to see." className="pro-field" />
    </div>}
    {kind === "clinic" && <>
      <div><label htmlFor={`${id}-website`} className="t-body3 block mb-2">Official website (optional)</label><input id={`${id}-website`} name="website" type="url" placeholder="https://" maxLength={500} className="pro-field" /></div>
      <div><label htmlFor={`${id}-message`} className="t-body3 block mb-2">Your request</label><textarea id={`${id}-message`} name="message" required rows={4} maxLength={4000} aria-describedby={`${id}-message-help`} className="pro-field" /><p id={`${id}-message-help`} className="t-caption text-xsecondary mt-2">Include the public detail or official source you want us to review. Please keep personal health information out of this listing request.</p></div>
      {listing && <p className="t-caption text-xsecondary">About listing: {listing}</p>}
    </>}
    <div className="hidden" aria-hidden="true"><label>Leave this empty<input name="company_url" tabIndex={-1} autoComplete="off" /></label></div>
    <label className={`flex items-start text-xsecondary ${isProfessional ? "gap-3 text-sm leading-6" : "gap-2 t-caption"}`}><input type="checkbox" required disabled={status === "sending"} className={`mt-1 accent-[#4764ff] ${isProfessional ? "size-4 shrink-0" : ""}`} />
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
