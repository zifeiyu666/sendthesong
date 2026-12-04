import HomeComponent from "@/components/home";
import { organizationStructuredDataJsonLd } from "@/lib/seo/structured-data";

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: organizationStructuredDataJsonLd(),
        }}
      />
      <HomeComponent />
    </>
  );
}
