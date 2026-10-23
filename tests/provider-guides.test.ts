import assert from "node:assert/strict";
import test from "node:test";
import { providerCategories, providerGuides, providerJourney, getProviderGuide } from "../src/data/provider-guides.ts";
import { audienceForLocation, audienceHref, audienceSwitchHref } from "../src/lib/audience.ts";

test("the provider journey has unique routes and resolvable, acyclic prerequisites", () => {
  const keys = providerGuides.map((guide) => `${guide.category}/${guide.slug}`);
  assert.equal(new Set(keys).size, keys.length);
  for (const category of providerCategories) assert.ok(providerGuides.some((guide) => guide.category === category.slug));
  const visit = (key: string, ancestors: string[] = []) => {
    assert.ok(!ancestors.includes(key), `Prerequisite cycle: ${[...ancestors, key].join(" → ")}`);
    const guide = getProviderGuide(key);
    assert.ok(guide, `Missing prerequisite: ${key}`);
    for (const prerequisite of guide.prerequisites ?? []) visit(prerequisite, [...ancestors, key]);
  };
  keys.forEach((key) => visit(key));
  for (const step of providerJourney) assert.ok(getProviderGuide(step.guide), `Missing journey step: ${step.guide}`);
});

test("dedicated provider routes keep practice context without audience query parameters", () => {
  const path = "/professionals/guides/patients/clinic-managed-patient";
  assert.equal(audienceForLocation(path, ""), "practices");
  assert.equal(audienceForLocation("/professionals/guides", "audience=you"), "practices");
  assert.equal(audienceHref(path, "practices"), path);
  assert.equal(audienceForLocation("/professionals-other/guides", ""), "you");
  assert.equal(audienceHref("/guides?audience=practices", "practices"), "/guides");
  assert.equal(audienceHref("/guides/getting-started/welcome", "practices"), "/guides/getting-started/welcome");
  assert.equal(audienceForLocation("/guides", "?audience=practices"), "you");
  assert.equal(audienceHref("/support", "practices"), "/support?audience=practices");
});

test("public audience switching does not expose the unlisted guide collection", () => {
  assert.equal(audienceSwitchHref("/professionals/guides/patients/connect-patient", "", "", "you"), "/");
  assert.equal(audienceSwitchHref("/guides/getting-started/welcome", "", "", "practices"), "/guides/getting-started/welcome");
  assert.equal(audienceSwitchHref("/blog", "tag=health", "#latest", "practices"), "/blog?tag=health&audience=practices#latest");
});
