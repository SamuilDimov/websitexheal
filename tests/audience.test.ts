import assert from "node:assert/strict";
import test from "node:test";
import { audienceForLocation, audienceHref, audienceSwitchHref } from "../src/lib/audience.ts";

test("practice routes keep practice context without audience query parameters", () => {
  assert.equal(audienceForLocation("/professionals", ""), "practices");
  assert.equal(audienceForLocation("/professionals/xheal-ai", "audience=you"), "practices");
  assert.equal(audienceHref("/professionals#book-demo", "practices"), "/professionals#book-demo");
  assert.equal(audienceForLocation("/professionals-other", ""), "you");
});

test("consumer guides drop the audience parameter; shared topics keep it", () => {
  assert.equal(audienceHref("/guides?audience=practices", "practices"), "/guides");
  assert.equal(audienceHref("/guides/getting-started/welcome", "practices"), "/guides/getting-started/welcome");
  assert.equal(audienceForLocation("/guides", "?audience=practices"), "you");
  assert.equal(audienceHref("/support", "practices"), "/support?audience=practices");
});

test("audience switching opens a landing page", () => {
  assert.equal(audienceSwitchHref("you"), "/");
  assert.equal(audienceSwitchHref("practices"), "/professionals");
});
