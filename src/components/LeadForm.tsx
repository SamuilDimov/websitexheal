"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { Link } from "@/i18n/navigation";
import { leadEmail, leadTarget, submitLead, type LeadKind } from "@/lib/leads";
import { marketingEvent } from "@/lib/marketing-events";

const subscribe = () => () => {};

export default function LeadForm({ kind, listing = "", compact = false }: { kind: LeadKind; listing?: string; compact?: boolean }) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "draft" | "error">("idle");
  const [draft, setDraft] = useState("");
  const [role, setRole] = useState("visitor");
  const submitting = useRef(false);
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  const configured = Boolean(leadTarget(kind));
  const id = `lead-${kind}`;
  const submitLabel = kind === "newsletter" ? "Subscribe" : kind === "professional" ? "Book a Demo" : "Send listing request";
  const emailLabel = kind === "newsletter" ? "Email subscription request" : kind === "professional" ? "Email demo request" : "Email listing request";

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    const data = new FormData(event.currentTarget);
    if (data.get("company_url")) return;
    const details = {
      email: String(data.get("email") || "").trim(),
      ...(kind !== "newsletter" ? { company: String(data.get("company") || "").trim() } : {}),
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
      await submitLead(kind, details);
      setStatus("sent");
      marketingEvent({ event: "lead_request_accepted", form_type: kind });
    } catch {
      setStatus("error");
    } finally {
      submitting.current = false;
    }
  }

  if (status === "sent") return <p role="status" className="t-body2 text-xprimary">{kind === "newsletter" ? "Your subscription request was received." : kind === "professional" ? "Your demo request was received. We'll contact you to arrange a time." : "Your listing request was received."}</p>;

  return <form method="post" onSubmit={submit} className="flex flex-col gap-4" aria-label={submitLabel}>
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
    {kind !== "newsletter" && <div>
      <label htmlFor={`${id}-company`} className="t-body3 block mb-2">{kind === "clinic" && role === "visitor" ? "Provider or practice name (optional)" : "Practice or business name (optional)"}</label>
      <input id={`${id}-company`} name="company" autoComplete="organization" maxLength={160} className="pro-field" />
    </div>}
    <div>
      <label htmlFor={`${id}-email`} className={compact ? "sr-only" : "t-body3 block mb-2"}>{kind === "newsletter" || (kind === "clinic" && role === "visitor") ? "Email" : "Work email"}</label>
      <input id={`${id}-email`} name="email" type="email" required autoComplete="email" placeholder="Email address" maxLength={254} className="pro-field" />
    </div>
    {kind === "clinic" && <>
      <div><label htmlFor={`${id}-website`} className="t-body3 block mb-2">Official website (optional)</label><input id={`${id}-website`} name="website" type="url" placeholder="https://" maxLength={500} className="pro-field" /></div>
      <div><label htmlFor={`${id}-message`} className="t-body3 block mb-2">Your request</label><textarea id={`${id}-message`} name="message" required rows={4} maxLength={4000} aria-describedby={`${id}-message-help`} className="pro-field" /><p id={`${id}-message-help`} className="t-caption text-xsecondary mt-2">Include the public detail or official source you want us to review. Please keep personal health information out of this listing request.</p></div>
      {listing && <p className="t-caption text-xsecondary">About listing: {listing}</p>}
    </>}
    <div className="hidden" aria-hidden="true"><label>Leave this empty<input name="company_url" tabIndex={-1} autoComplete="off" /></label></div>
    <label className="flex items-start gap-2 t-caption text-xsecondary"><input type="checkbox" required className="mt-1 accent-[#4764ff]" />
      <span>{kind === "newsletter" ? "Send me the xHeal newsletter. I can unsubscribe at any time. " : "xHeal may use these details to respond to my request. "}<Link href="/privacy-policy" className="underline underline-offset-4">Privacy Policy</Link>.</span>
    </label>
    <button type="submit" disabled={!hydrated || status === "sending"} className="x-btn x-btn--primary justify-center disabled:opacity-60">{status === "sending" ? "Sending…" : configured ? submitLabel : emailLabel}</button>
    <noscript><p className="t-body3">To send a request without JavaScript, <a href="mailto:support@xheal.ai" className="underline">email support@xheal.ai</a>.</p></noscript>
    {!configured && status !== "draft" && <p className="t-caption text-xtertiary">Opens an email draft. Send it to complete your request.</p>}
    {status === "draft" && <p role="status" className="t-body3 text-xsecondary">Your request has not been sent by this website. <a href={draft} className="underline">Open the email draft</a> and send it to support@xheal.ai.</p>}
    {status === "error" && <p role="alert" className="t-body3 text-xprimary">We couldn’t confirm receipt. Your details are still here — try again, or <a href="mailto:support@xheal.ai" className="underline">email support@xheal.ai</a>.</p>}
  </form>;
}
