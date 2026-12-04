import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

const root = process.cwd();

function read(path: string) {
  return readFileSync(join(root, path), "utf8");
}

test("pricing page renders merchant JSON-LD for every locale route", () => {
  const page = read("app/[locale]/(basic-layout)/pricing/page.tsx");
  const home = read("app/[locale]/(basic-layout)/page.tsx");
  const site = read("config/site.ts");

  assert.match(page, /pricingStructuredDataJsonLd/);
  assert.match(page, /application\/ld\+json/);
  assert.match(home, /organizationStructuredDataJsonLd/);
  assert.match(home, /application\/ld\+json/);
  assert.match(site, /const GITHUB_URL = ''/);
  assert.match(site, /const TWITTER_URL = ''/);
  assert.match(site, /const YOUTUBE_URL = ''/);
  assert.doesNotMatch(site, /MkFastHQ|TanStarter|mksaas\.link/);
});
