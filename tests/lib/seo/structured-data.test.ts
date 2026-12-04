import assert from "node:assert/strict";
import { describe, test } from "node:test";

import {
  MERCHANT_PRODUCT_IMAGE_PATH,
  organizationStructuredData,
  pricingStructuredData,
} from "../../../lib/seo/structured-data";

const TEMPLATE_SOCIAL = [
  "github.com/MkFastHQ",
  "mksaas.link/discord",
  "x.com/TanStarter",
  "youtube.com/@TanStarter",
];

function products(graph: Array<Record<string, unknown>>) {
  return graph.filter((node) => node["@type"] === "Product");
}

describe("organization structured data", () => {
  test("omits sameAs when the site has no genuine social profiles", () => {
    const organization = organizationStructuredData();

    assert.equal(organization["@type"], "Organization");
    assert.equal(organization["@id"], "https://onecustomsong.com/#organization");
    assert.equal(organization.name, "One Custom Song");
    assert.equal(organization.logo, "https://onecustomsong.com/logo.png");
    assert.equal("sameAs" in organization, false);
  });
});

describe("pricing merchant listings", () => {
  test("emits the four live products with crawlable images and unchanged prices", () => {
    const data = pricingStructuredData("en");
    const graph = data["@graph"] as Array<Record<string, unknown>>;
    const items = products(graph);

    assert.equal(items.length, 4);
    assert.deepEqual(
      items.map((item) => item["@id"]),
      [
        "https://onecustomsong.com/pricing#single",
        "https://onecustomsong.com/pricing#pro",
        "https://onecustomsong.com/pricing#pack5",
        "https://onecustomsong.com/pricing#pack",
      ],
    );
    assert.deepEqual(
      items.map((item) => item.name),
      ["Single Song", "Pro", "5 Song Pack", "10 Song Pack"],
    );
    assert.deepEqual(
      items.map((item) => {
        const offers = item.offers as Array<Record<string, unknown>>;
        return offers[0].price;
      }),
      ["3.99", "6.99", "10.99", "19.99"],
    );

    const image = `https://onecustomsong.com${MERCHANT_PRODUCT_IMAGE_PATH}`;
    for (const item of items) {
      assert.equal(item.image, image);
      const offer = (item.offers as Array<Record<string, unknown>>)[0];
      assert.equal(offer["@type"], "Offer");
      assert.equal(offer.priceCurrency, "USD");
      assert.equal(offer.availability, "https://schema.org/InStock");
      assert.equal(offer.url, "https://onecustomsong.com/pricing");
      assert.equal(typeof offer.priceValidUntil, "string");
      assert.match(String(offer.priceValidUntil), /^\d{4}-\d{2}-\d{2}$/);
      assert.deepEqual(offer.seller, {
        "@id": "https://onecustomsong.com/#organization",
      });
    }
  });

  test("uses the same product images on Spanish and Japanese pricing pages", () => {
    const image = `https://onecustomsong.com${MERCHANT_PRODUCT_IMAGE_PATH}`;

    const es = products(
      pricingStructuredData("es")["@graph"] as Array<Record<string, unknown>>,
    );
    const ja = products(
      pricingStructuredData("ja")["@graph"] as Array<Record<string, unknown>>,
    );

    assert.deepEqual(
      es.map((item) => item.name),
      ["Single Song", "Pro", "Pack de 5 canciones", "Pack de 10 canciones"],
    );
    assert.deepEqual(
      ja.map((item) => item.name),
      ["Single Song", "Pro", "5曲パック", "10曲パック"],
    );

    for (const item of [...es, ...ja]) {
      assert.equal(item.image, image);
    }

    assert.equal(
      (es[0].offers as Array<Record<string, unknown>>)[0].url,
      "https://onecustomsong.com/es/pricing",
    );
    assert.equal(
      (ja[0].offers as Array<Record<string, unknown>>)[0].url,
      "https://onecustomsong.com/ja/pricing",
    );
  });

  test("does not emit template social profiles", () => {
    const payload = JSON.stringify([
      organizationStructuredData(),
      pricingStructuredData("en"),
      pricingStructuredData("es"),
      pricingStructuredData("ja"),
    ]);

    for (const url of TEMPLATE_SOCIAL) {
      assert.equal(payload.includes(url), false, `found template social ${url}`);
    }
  });
});
