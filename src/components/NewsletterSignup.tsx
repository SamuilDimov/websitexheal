"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { marketingEvent } from "@/lib/marketing-events";

/** HubSpot signup, styled for the redesigned footer. */
export default function NewsletterSignup() {
  const t = useTranslations("Newsletter");
  const locale = useLocale();
  const pending = useRef(false);
  const [step, setStep] = useState(1);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [topics, setTopics] = useState<string[]>([]);
  const [consent, setConsent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(false);
  const [result, setResult] = useState<{ localPreview?: boolean; alreadyAccepted?: boolean } | null>(null);
  const [localMode, setLocalMode] = useState<{ mode: string; testEmail?: string } | null>(null);

  useEffect(() => {
    if (!["localhost", "127.0.0.1"].includes(window.location.hostname)) return;
    const controller = new AbortController();
    fetch("/__newsletter-mode", { signal: controller.signal })
      .then(response => response.ok ? response.json() : null)
      .then(data => { if (data?.mode === "mock" || data?.mode === "hubspot-live") setLocalMode(data); })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const modeNotice = localMode && <p className="t-caption text-xsecondary" data-testid="newsletter-local-mode">
    {t(localMode.mode === "hubspot-live" ? "localLiveMode" : "localMockMode", { email: localMode.testEmail ?? "" })}
  </p>;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current || !consent) return;
    pending.current = true;
    setSending(true);
    setError(false);
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ firstName, lastName, email, topics, locale, consent, consentVersion: "newsletter-2026-09-09" }),
        signal: AbortSignal.timeout(15_000),
      });
      if (!response.ok) throw new Error("Signup failed");
      const data = await response.json();
      if (data.accepted !== true) throw new Error("Signup not accepted");
      setResult(data);
      if (!data.localPreview && !data.alreadyAccepted) marketingEvent({ event: "lead_request_accepted", form_type: "newsletter" });
    } catch {
      setError(true);
    } finally {
      pending.current = false;
      setSending(false);
    }
  }

  if (result) return <div role="status" className="flex flex-col gap-3">
    {modeNotice}
    <p className="t-body2 text-xprimary">{t("successHeading")}</p>
    <p className="t-caption text-xsecondary">{t(result.localPreview ? "localPreviewSuccess" : result.alreadyAccepted ? "alreadyAccepted" : "successDescription")}</p>
  </div>;

  if (step === 1) return <form className="flex flex-col gap-3" onSubmit={(event) => { event.preventDefault(); setStep(2); }} aria-label={t("submit")}>
    {modeNotice}
    <input className="pro-field" aria-label={t("firstNamePlaceholder")} placeholder={t("firstNamePlaceholder")} autoComplete="given-name" maxLength={100} value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
    <input className="pro-field" aria-label={t("lastNamePlaceholder")} placeholder={t("lastNamePlaceholder")} autoComplete="family-name" maxLength={100} value={lastName} onChange={(e) => setLastName(e.target.value)} required />
    <input className="pro-field" type="email" aria-label={t("emailPlaceholder")} placeholder={t("emailPlaceholder")} autoComplete="email" maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} required />
    <button className="x-btn x-btn--primary justify-center" type="submit">{t("submit")}</button>
    <p className="t-caption text-xtertiary">{t.rich("consent", {
      terms: chunks => <Link href="/terms-conditions" className="underline">{chunks}</Link>,
      privacy: chunks => <Link href="/privacy-policy" className="underline">{chunks}</Link>,
    })}</p>
  </form>;

  return <form className="flex flex-col gap-4" onSubmit={submit} aria-busy={sending} aria-label={t("subscribe")}>
    {modeNotice}
    <fieldset disabled={sending} className="flex flex-col gap-3">
      <legend className="t-body3 mb-3 text-xprimary">{t("topicsHeading")}</legend>
      {([ ["chronic", "topicChronic"], ["optimize", "topicOptimize"], ["understand", "topicUnderstand"] ] as const).map(([id, label]) => <label key={id} className="flex items-start gap-2 t-caption text-xsecondary">
        <input type="checkbox" checked={topics.includes(id)} onChange={() => setTopics(prev => prev.includes(id) ? prev.filter(topic => topic !== id) : [...prev, id])} className="mt-1 accent-[#4764ff]" />
        {t(label)}
      </label>)}
    </fieldset>
    <label className="flex items-start gap-2 t-caption text-xsecondary">
      <input type="checkbox" required checked={consent} disabled={sending} onChange={(e) => setConsent(e.target.checked)} className="mt-1 accent-[#4764ff]" />
      {t("explicitConsent")}
    </label>
    {error && <p role="alert" className="t-caption text-xprimary">{t("error")}</p>}
    <div className="flex flex-wrap items-center justify-between gap-3">
      <button type="button" disabled={sending} className="x-link disabled:opacity-60" onClick={() => { setStep(1); setError(false); }}>{t("back")}</button>
      <button type="submit" disabled={sending} className="x-btn x-btn--primary justify-center disabled:opacity-60">{t(sending ? "submitting" : "subscribe")}</button>
    </div>
  </form>;
}
