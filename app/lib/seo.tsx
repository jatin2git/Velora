import { supabase } from "./supabase";

export const SITE_URL = "https://muskcrave.com";
export const SITE_NAME = "MuskCrave";

export const BUSINESS = {
  phone: "+91-9306674303",
  email: "MuskCrave@gmail.com",
  city: "Panipat",
  region: "Haryana",
  country: "IN",
};

/** Renders a JSON-LD <script> safely (escapes "<" to avoid breaking out). */
export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}

export const returnPolicyJsonLd = {
  "@type": "MerchantReturnPolicy",
  applicableCountry: "IN",
  returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
  merchantReturnDays: 7,
  returnMethod: "https://schema.org/ReturnByMail",
  url: `${SITE_URL}/return-refund-policy`,
};

type CategorySeoProps = {
  category: string;
  name: string;
  path: string;
  description: string;
};

/**
 * Server-rendered structured data for a category page: breadcrumbs plus an
 * ItemList of the active products, so search engines see the products in
 * the initial HTML even though the visible grid loads on the client.
 */
export async function CategorySeo({ category, name, path, description }: CategorySeoProps) {
  const { data } = await supabase
    .from("products")
    .select("id, name, image, images, price")
    .eq("is_active", true)
    .eq("category", category)
    .order("created_at", { ascending: false })
    .limit(30);

  const products = data || [];

  const collection = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name,
    description,
    url: `${SITE_URL}${path}`,
    isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: products.length,
      itemListElement: products.map((product, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${SITE_URL}/product/${product.id}`,
        name: product.name,
        image: product.image || product.images?.[0] || undefined,
      })),
    },
  };

  return (
    <JsonLd
      data={[
        collection,
        breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name, path },
        ]),
      ]}
    />
  );
}
