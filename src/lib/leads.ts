export type LeadKind = "newsletter" | "professional" | "clinic";
export type LeadDetails = { email: string; company?: string; website?: string; message?: string };
export type LeadTarget = { url: string; provider: "hubspot" | "endpoint"; subscriptionTypeId?: number };

export function leadTarget(kind: LeadKind): LeadTarget | null {
  const endpoint = kind === "newsletter" ? process.env.NEXT_PUBLIC_NEWSLETTER_ENDPOINT
    : kind === "professional" ? process.env.NEXT_PUBLIC_EARLY_ACCESS_ENDPOINT
    : process.env.NEXT_PUBLIC_CLINIC_REQUEST_ENDPOINT;
  if (endpoint) return { url: endpoint, provider: "endpoint" };
  const portal = process.env.NEXT_PUBLIC_HUBSPOT_PORTAL_ID;
  const form = kind === "newsletter" ? process.env.NEXT_PUBLIC_HUBSPOT_NEWSLETTER_FORM_ID
    : kind === "professional" ? process.env.NEXT_PUBLIC_HUBSPOT_PROFESSIONAL_FORM_ID
    : process.env.NEXT_PUBLIC_HUBSPOT_CLINIC_FORM_ID;
  if (!portal || !form) return kind === "professional" ? { url: "/api/demo", provider: "endpoint" }
    : kind === "clinic" ? { url: "/api/provider-request", provider: "endpoint" } : null;
  return {
    url: `https://api.hsforms.com/submissions/v3/integration/submit/${encodeURIComponent(portal)}/${encodeURIComponent(form)}`,
    provider: "hubspot",
    subscriptionTypeId: kind === "newsletter" ? Number(process.env.NEXT_PUBLIC_HUBSPOT_NEWSLETTER_SUBSCRIPTION_ID) || undefined : undefined,
  };
}

export function leadEmail(kind: LeadKind, details: LeadDetails) {
  const subject = { newsletter: "Subscribe to the xHeal newsletter", professional: "Book a Provider Workspace demo", clinic: "Provider listing request" }[kind];
  const body = [`Email: ${details.email}`, details.company && `${kind === "clinic" ? "Provider" : "Practice"}: ${details.company}`, details.website && `Website: ${details.website}`, details.message,
    kind === "newsletter" && "I would like to receive the xHeal newsletter. I can unsubscribe at any time."].filter(Boolean).join("\n");
  return `mailto:support@xheal.ai?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export async function submitLead(kind: LeadKind, details: LeadDetails, target = leadTarget(kind)) {
  if (!target) throw new Error("Delivery is not configured");
  const consent = "I agree that xHeal may process my details to respond to this request, as described in its Privacy Policy.";
  const fields = Object.entries(details).filter(([, value]) => Boolean(value)).map(([name, value]) => ({ objectTypeId: "0-1", name, value }));
  const payload = target.provider === "hubspot" ? {
    fields,
    context: { pageUri: `${window.location.origin}${window.location.pathname}`, pageName: document.title },
    legalConsentOptions: { consent: { consentToProcess: true, text: consent,
      ...(target.subscriptionTypeId ? { communications: [{ value: true, subscriptionTypeId: target.subscriptionTypeId, text: "I agree to receive the xHeal newsletter. I can unsubscribe at any time." }] } : {}),
    } },
  } : { ...details, source: kind === "professional" ? "professionals" : kind, ...(kind === "professional" ? { practice: details.company, consent: true } : kind === "clinic" ? { consent: true } : {}) };
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(target.url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload), signal: controller.signal });
    if (!response.ok) throw new Error("Request rejected");
    // A static host's HTML fallback or an empty response must never count as receipt.
    const receipt = await response.json();
    if (!receipt || typeof receipt !== "object" || Array.isArray(receipt) || receipt.errors?.length
      || (target.provider === "endpoint" && receipt.accepted !== true)
      || (target.provider === "hubspot" && typeof receipt.inlineMessage !== "string" && typeof receipt.redirectUri !== "string")) throw new Error("Receipt not confirmed");
    return { localPreview: receipt.localPreview === true, alreadyAccepted: receipt.alreadyAccepted === true };
  } finally {
    window.clearTimeout(timer);
  }
}
