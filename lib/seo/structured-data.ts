import { siteConfig } from "@/config/site";
import { DEFAULT_LOCALE, type Locale } from "@/i18n/routing";

export const MERCHANT_PRODUCT_IMAGE_PATH = "/images/products/prd3.webp";

type OrganizationNode = {
  "@type": "Organization";
  "@id": string;
  name: string;
  url: string;
  logo: string;
};

type OfferNode = {
  "@type": "Offer";
  price: string;
  priceCurrency: string;
  availability: string;
  url: string;
  priceValidUntil: string;
  seller: { "@id": string };
  shippingDetails: {
    "@type": "OfferShippingDetails";
    shippingRate: {
      "@type": "MonetaryAmount";
      value: string;
      currency: string;
    };
    deliveryTime: {
      "@type": "ShippingDeliveryTime";
      handlingTime: {
        "@type": "QuantitativeValue";
        minValue: number;
        maxValue: number;
        unitCode: string;
      };
      transitTime: {
        "@type": "QuantitativeValue";
        minValue: number;
        maxValue: number;
        unitCode: string;
      };
    };
  };
};

type ProductNode = {
  "@type": "Product";
  "@id": string;
  name: string;
  description: string;
  image: string;
  brand: { "@id": string };
  offers: OfferNode[];
};

type LocalizedCopy = Record<Locale, string>;

const MERCHANT_PRODUCTS: Array<{
  id: "single" | "pro" | "pack5" | "pack";
  price: "3.99" | "6.99" | "10.99" | "19.99";
  name: LocalizedCopy;
  description: LocalizedCopy;
}> = [
  {
    id: "single",
    price: "3.99",
    name: {
      en: "Single Song",
      es: "Single Song",
      ja: "Single Song",
    },
    description: {
      en: "One song, one occasion, no subscription.",
      es: "One song, one occasion, no subscription.",
      ja: "One song, one occasion, no subscription.",
    },
  },
  {
    id: "pro",
    price: "6.99",
    name: {
      en: "Pro",
      es: "Pro",
      ja: "Pro",
    },
    description: {
      en: "Monthly songs, videos, and wall art.",
      es: "Monthly songs, videos, and wall art.",
      ja: "Monthly songs, videos, and wall art.",
    },
  },
  {
    id: "pack5",
    price: "10.99",
    name: {
      en: "5 Song Pack",
      es: "Pack de 5 canciones",
      ja: "5曲パック",
    },
    description: {
      en: "5 songs that never expire. Half of the 10 Song Pack, paid once.",
      es: "5 canciones que no caducan. La mitad del pack de 10, con un solo pago.",
      ja: "5曲が期限なし。10曲パックの半分を、一度の支払いで。",
    },
  },
  {
    id: "pack",
    price: "19.99",
    name: {
      en: "10 Song Pack",
      es: "Pack de 10 canciones",
      ja: "10曲パック",
    },
    description: {
      en: "10 songs that never expire. Same as monthly Pro, paid once.",
      es: "10 canciones que no caducan. Igual que Pro mensual, con un solo pago.",
      ja: "10曲が期限なし。月額Proと同じ内容を、一度の支払いで。",
    },
  },
];

function siteOrigin() {
  return siteConfig.url.replace(/\/+$/, "");
}

function localizedPath(path: string, locale: Locale) {
  const prefix = locale === DEFAULT_LOCALE ? "" : `/${locale}`;
  return `${prefix}${path}`;
}

function offerPriceValidUntil(now = new Date()) {
  const expires = new Date(now);
  expires.setUTCFullYear(expires.getUTCFullYear() + 1);
  return expires.toISOString().slice(0, 10);
}

function digitalShippingDetails(): OfferNode["shippingDetails"] {
  const zeroDays = {
    "@type": "QuantitativeValue" as const,
    minValue: 0,
    maxValue: 0,
    unitCode: "DAY",
  };

  return {
    "@type": "OfferShippingDetails",
    shippingRate: {
      "@type": "MonetaryAmount",
      value: "0",
      currency: "USD",
    },
    deliveryTime: {
      "@type": "ShippingDeliveryTime",
      handlingTime: zeroDays,
      transitTime: zeroDays,
    },
  };
}

export function organizationStructuredData(): OrganizationNode {
  const origin = siteOrigin();

  return {
    "@type": "Organization",
    "@id": `${origin}/#organization`,
    name: siteConfig.name,
    url: `${origin}/`,
    logo: `${origin}/logo.png`,
  };
}

export function pricingStructuredData(locale: Locale) {
  const origin = siteOrigin();
  const organization = organizationStructuredData();
  const pricingUrl = `${origin}${localizedPath("/pricing", locale)}`;
  const image = `${origin}${MERCHANT_PRODUCT_IMAGE_PATH}`;
  const priceValidUntil = offerPriceValidUntil();
  const shippingDetails = digitalShippingDetails();

  const productNodes: ProductNode[] = MERCHANT_PRODUCTS.map((product) => ({
    "@type": "Product",
    "@id": `${pricingUrl}#${product.id}`,
    name: product.name[locale],
    description: product.description[locale],
    image,
    brand: { "@id": organization["@id"] },
    offers: [
      {
        "@type": "Offer",
        price: product.price,
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
        url: pricingUrl,
        priceValidUntil,
        seller: { "@id": organization["@id"] },
        shippingDetails,
      },
    ],
  }));

  return {
    "@context": "https://schema.org",
    "@graph": [organization, ...productNodes],
  };
}

export function jsonLdString(data: unknown) {
  return JSON.stringify(data).replaceAll("<", "\\u003c");
}

export function organizationStructuredDataJsonLd() {
  return jsonLdString({
    "@context": "https://schema.org",
    "@graph": [organizationStructuredData()],
  });
}

export function pricingStructuredDataJsonLd(locale: Locale) {
  return jsonLdString(pricingStructuredData(locale));
}
