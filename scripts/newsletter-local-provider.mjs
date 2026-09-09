import { createHubspotSubmit } from "../infra/aws/lambda/newsletter/hubspot.mjs";

export function createLocalNewsletterProvider({ live = false, testEmail, ledger, store, fetchImpl = fetch }) {
  const recipient = testEmail?.trim().toLowerCase();
  if (live && (!recipient || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient))) {
    throw new Error("Live mode requires NEWSLETTER_TEST_EMAIL set to your controlled test address.");
  }
  const liveSubmit = live ? createHubspotSubmit({ ledger, fetchImpl }) : undefined;
  return {
    mode: live ? "hubspot-live" : "mock",
    testEmail: live ? recipient : undefined,
    async submit(signup) {
      if (live) {
        if (signup.email !== recipient) throw new Error("Use the configured NEWSLETTER_TEST_EMAIL for this local test.");
        return liveSubmit(signup);
      }
      return createHubspotSubmit({ ledger, fetchImpl: async (_url, options) => {
        await store.submit({ ...signup, hubspotPayload: JSON.parse(options.body) });
        return new Response("{}", { status: 200 });
      } })(signup);
    },
  };
}
