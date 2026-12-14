import { strict as assert } from "node:assert";
import { after, before, test } from "node:test";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { createServer } from "vite";

const recipients = {
  "Clinical evaluation": "sales@atheon.xyz",
  "Request a dataset": "sales@atheon.xyz",
  "Hospital partnership": "partnerships@atheon.xyz",
  "RL environment": "sales@atheon.xyz",
  "Customer support": "support@atheon.xyz",
  "General inquiry": "hello@atheon.xyz",
};
const topics = Object.keys(recipients);

let vite;
before(async () => {
  vite = await createServer({
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
    appType: "custom",
  });
});
after(() => vite?.close());

test("inquiry drafts label the selected topic and encode project text only in the body", async () => {
  const { inquiryMailto, inquiryRoutes } = await vite.ssrLoadModule("/src/inquiryRoutes.ts");
  assert.deepEqual(Object.keys(inquiryRoutes), topics);

  const brief = "  Draft A & B + 2? % #\n&bcc=another@example.org  ";
  for (const topic of topics) {
    const draft = new URL(inquiryMailto(topic, brief));
    assert.equal(draft.protocol, "mailto:");
    assert.equal(draft.pathname, recipients[topic]);
    assert.deepEqual(Array.from(draft.searchParams.entries()), [
      ["subject", "[Atheon web] " + topic],
      ["body", brief.trim()],
    ]);
  }
});

test("the inquiry offers an independent booking link with no draft context or referral", async () => {
  const { Inquiry } = await vite.ssrLoadModule("/src/Inquiry.tsx");
  const example = "Sample details that must stay inside the email";
  const html = renderToString(
    createElement(Inquiry, { initialTopic: "Request a dataset", example }),
  );
  assert.match(html, /<option value="Customer support">Customer support<\/option>/);
  assert.match(html, /leave out patient information/i);
  const booking = html.match(/<a[^>]+href="https:\/\/calendar\.app\.google\/[^"]+"[^>]*>/)?.[0];
  assert.match(booking ?? "", /href="https:\/\/calendar\.app\.google\/ZzBsJW8UTpTfVTHC6"/);
  assert.match(booking, /target="_blank"/);
  assert.match(booking, /rel="[^"]*\bnoreferrer\b[^"]*"/);
  assert.doesNotMatch(booking, /[?#]|sample/i);
});
