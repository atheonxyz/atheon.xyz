import { strict as assert } from "node:assert";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { onRequest } from "../functions/_middleware.js";

const read = (file) => readFileSync("dist/" + file, "utf8");
const base = "https://atheon.xyz";
const paths = Array.from(
  read("sitemap.xml").matchAll(/<loc>(.*?)<\/loc>/g),
  ([, url]) => new URL(url),
);
const pageName = (path) =>
  path.endsWith("/") ? path + "index.html" : path + ".html";

test("www redirects to the canonical hostname and retains the path and query", () => {
  const request = new Request("https://www.atheon.xyz/blogs/intro?ref=test");
  const response = onRequest({ request });
  assert.equal(response.status, 301);
  assert.equal(
    response.headers.get("location"),
    base + "/blogs/intro?ref=test",
  );
  for (const url of [base, "https://atheon-xyz.pages.dev/"]) {
    assert.equal(
      onRequest({ request: new Request(url), next: () => "pass" }),
      "pass",
    );
  }
});

test("the production HTML includes all destinations before React runs", () => {
  const page = read("index.html");
  let previous = -1;
  for (const id of ["labs", "clinical-case", "comparison", "datasets", "hospitals", "faq"]) {
    const position = page.indexOf('id="' + id + '"');
    assert.ok(position > previous, id);
    previous = position;
  }
  assert.match(page, /<h1>Test medical AI as cases unfold\.<\/h1>/);
  assert.match(page, /href="#clinical-case"[^>]*>Explore an evaluation/);
  assert.match(page, /<button[^>]*>Talk to us/);
  assert.doesNotMatch(page, /Real patient histories for medical AI/);
  for (const capability of ["Atheon Evals", "Atheon Data", "Atheon Environments"]) {
    assert.ok(page.includes(capability), capability);
  }
  const org = JSON.parse(
    page.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1],
  );
  assert.equal(org.url, base + "/");
  assert.equal(org["@type"], "Organization");
  assert.equal(org.legalName, "Atheon Labs, Inc.");
  assert.equal(org.address.addressLocality, "San Francisco");
  assert.equal(org.address.addressRegion, "CA");
  assert.match(org.description, /evaluation/i);
  assert.ok(org.sameAs.includes("https://github.com/atheonxyz"));
  assert.ok(existsSync("dist/images/share.jpg"));
});

test("the landing page and shared case label the exercise as an example", () => {
  for (const name of ["index.html", "case.html"]) {
    const page = read(name);
    assert.match(page, />Example case</);
    assert.match(page, /Illustrative runs on the example MRI case/);
    assert.doesNotMatch(page, /synthetic|usetrinity|\btrinity\b/i);
  }
});

test("the example comparison distinguishes sample runs from measured model performance", () => {
  const page = read("index.html");
  assert.match(page, /Illustrative runs/);
  assert.match(page, /Run A/);
  assert.match(page, /Run B/);
  assert.match(page, /Day 04/);
  assert.ok(page.includes('href="https://github.com/atheonxyz/clinical-evals"'));
});

test("profile cards retain the case URL even when a service discards query strings and hashes", () => {
  const page = read("case.html");
  assert.ok(page.includes(`rel="canonical" href="${base}/case"`));
  assert.ok(page.includes(`property="og:url" content="${base}/case"`));
  assert.match(page, /<meta name="robots" content="noindex/);
  assert.match(page, /<title>[^<]*MRI/);
  assert.match(page, /id="clinical-case"/);
  assert.match(page, /id="comparison"/);
  assert.doesNotMatch(read("index.html"), /name="robots" content="noindex/);
});

test("clinical previews ship as WebP images without EXIF or XMP metadata", () => {
  for (const name of ["axial-t1", "chest-frontal", "chest-lateral", "slide"]) {
    const file = readFileSync(`dist/images/${name}.webp`);
    assert.equal(file.toString("ascii", 8, 12), "WEBP", name);
    for (let i = 12; i < file.length; ) {
      const chunk = file.toString("ascii", i, i + 4);
      assert.ok(chunk !== "EXIF" && chunk !== "XMP ", name);
      const size = file.readUInt32LE(i + 4);
      i += 8 + size + (size % 2);
    }
  }
});

test("Google and Bing can verify the static homepage", () => {
  const head = read("index.html").split("</head>")[0];
  assert.match(head, /name="google-site-verification"\s+content="[\w-]+"/);
  assert.match(head, /name="msvalidate\.01"\s+content="[A-F0-9]{32}"/);
});

test("all pages use Atheon's local fonts and omit the retired About section", () => {
  for (const url of paths) {
    const page = read(pageName(url.pathname));
    assert.doesNotMatch(page, /id="about"|#about\b|About Atheon/i, url.pathname);
    assert.ok(page.includes('href="/fonts/atheon.css"'), url.pathname);
  }
  const fonts = read("fonts/atheon.css");
  for (const family of ["Coconat", "DM Sans", "Host Grotesk"]) {
    assert.ok(fonts.includes('font-family: "' + family + '"'), family);
  }
  for (const [, file] of fonts.matchAll(/url\("\/fonts\/([^"]+\.woff2)"\)/g)) {
    assert.ok(existsSync("dist/fonts/" + file), file);
  }
});

test("careers accepts inquiries without advertising old roles", () => {
  const page = read("hiring.html");
  assert.match(page, /accepting general inquiries only/i);
  assert.match(page, /mailto:hello@atheon\.xyz\?subject=%5BAtheon%20web%5D%20Careers%20at%20Atheon/);
  assert.doesNotMatch(page, /JobPosting|Apply now|Growth Lead|Senior Rust Engineer|Senior Cryptographer/i);
});

test("website mail links identify the source and keep security separate", () => {
  const privacy = read("privacy.html");
  assert.match(privacy, /mailto:hello@atheon\.xyz\?subject=%5BAtheon%20web%5D%20Website%20privacy/);
  assert.match(privacy, /mailto:security@atheon\.xyz\?subject=%5BAtheon%20web%5D%20Security%20report/);
  const documents = [...paths.map((url) => pageName(url.pathname)), "case.html", "404.html"];
  for (const file of documents) {
    for (const [, target] of read(file).matchAll(/href="(mailto:[^"]+)"/g)) {
      const mail = new URL(target.replaceAll("&amp;", "&"));
      assert.match(mail.searchParams.get("subject") ?? "", /^\[Atheon web\] .+/, file);
    }
  }
});

test("sitemap, articles, internal links and downloadable guides resolve in the build", () => {
  assert.ok(read("robots.txt").includes("Sitemap: " + base + "/sitemap.xml"));
  const routes = new Set(paths.map((url) => url.pathname));
  for (const path of [
    "/",
    "/hiring",
    "/privacy",
    "/terms",
    "/blogs/",
    "/blogs/intro",
    "/blogs/zook",
    "/blogs/sha256",
    "/research/clinical-timeline",
  ]) {
    assert.ok(routes.has(path), path);
  }
  for (const url of paths) {
    assert.equal(url.origin, base);
    const page = read(pageName(url.pathname));
    assert.ok(
      page.includes('rel="canonical" href="' + url.href + '"'),
      url.pathname,
    );
    for (const [, href] of page.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const target = new URL(href, url);
      if (target.origin !== base) continue;
      const file = routes.has(target.pathname)
        ? pageName(target.pathname)
        : target.pathname;
      assert.ok(existsSync("dist" + file), url.pathname + " → " + href);
      if (target.hash && file.endsWith(".html")) {
        assert.ok(
          read(file).includes(
            'id="' + decodeURIComponent(target.hash.slice(1)) + '"',
          ),
          href,
        );
      }
    }
  }
  assert.match(read("404.html"), /noindex/);
  for (const path of ["/rust", "/cryptographer", "/hiring/growth"]) {
    assert.ok(read("_redirects").includes(path + " /hiring 30"));
  }
});
