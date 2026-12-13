
import type { Metadata } from "next";
import { supabase } from "../../lib/supabase";
import { breadcrumbJsonLd, JsonLd, returnPolicyJsonLd, SITE_URL } from "../../lib/seo";

const CATEGORY_INFO: Record<string, { name: string; path: string }> = {
  bedsheet: { name: "Bedsheets", path: "/bedsheet" },
  comforter: { name: "Plain Comforters", path: "/comforter" },
  "ac-comforter-set": { name: "AC Comforter Sets", path: "/ac-comforter-set" },
  "pillow-covers": { name: "Pillow Covers", path: "/pillow-covers" },
  "duvet-cover": { name: "Duvet Covers", path: "/duvet-cover" },
};
import ProductDetails from "./ProductDetails";

type Props = {
  params: Promise<{ id: string }>;
};

async function getProduct(id: string) {
  const productId = Number(id);

  if (!Number.isFinite(productId)) {
    return null;
  }

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("id", productId)
    .eq("is_active", true)
    .maybeSingle();

  if (error) {
    console.error("Product fetch error:", error);
    return null;
  }

  return data;
}

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    return {
      title: "Product Not Found",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const name = String(product.name || "Premium Home Textile");

  const category = CATEGORY_INFO[product.category]?.name;
  const details = [product.fabric, product.size, product.color]
    .filter(Boolean)
    .join(", ");
  const price = Number(product.price) > 0
    ? ` at ₹${Number(product.price).toLocaleString("en-IN")}`
    : "";

  const description = String(
    product.description
      ? `${product.description}${details ? ` ${details}.` : ""}`
      : `Buy ${name}${details ? ` (${details})` : ""} online${price} at MuskCrave. Premium ${category?.toLowerCase() || "home textiles"} with fast delivery across India.`
  )
    .replace(/\s+/g, " ")
    .slice(0, 160);

  const title = category && !name.toLowerCase().includes(category.toLowerCase().replace(/s$/, ""))
    ? `${name} - ${category.replace(/s$/, "")}`
    : name;

  return {
    title,
    description,
    alternates: {
      canonical: `/product/${id}`,
    },
    openGraph: {
      title: `${title} | MuskCrave`,
      description,
      url: `${SITE_URL}/product/${id}`,
      siteName: "MuskCrave",
      type: "website",
      images: product.image ? [{ url: product.image, alt: name }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | MuskCrave`,
      description,
      images: product.image ? [product.image] : [],
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  const product = await getProduct(id);

  const productImages = Array.isArray(product?.images)
    ? product.images.filter(
        (image: unknown) =>
          typeof image === "string" && image.length > 0
      )
    : [];

  const images =
    productImages.length > 0
      ? productImages
      : product?.image
        ? [product.image]
        : [];

  const jsonLd = product
    ? {
        "@context": "https://schema.org",
        "@type": "Product",
        name: product.name,
        description: product.description || "",
        image: images,
        sku: String(product.id),
        url: `${SITE_URL}/product/${id}`,
        ...(CATEGORY_INFO[product.category] && {
          category: CATEGORY_INFO[product.category].name,
        }),
        ...(product.fabric && { material: product.fabric }),
        ...(product.color && { color: product.color }),
        ...(product.size && { size: product.size }),
        brand: {
          "@type": "Brand",
          name: "MuskCrave",
        },
        ...(Number(product.price) > 0 && { offers: {
          "@type": "Offer",
          url: `${SITE_URL}/product/${id}`,
          seller: { "@type": "Organization", name: "MuskCrave", url: SITE_URL },
          hasMerchantReturnPolicy: returnPolicyJsonLd,
          priceCurrency: "INR",
          price: String(product.price),
          availability:
            Number(product.stock) > 0
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
          itemCondition: "https://schema.org/NewCondition",
        } }),
      }
    : null;

  const categoryInfo = product ? CATEGORY_INFO[product.category] : undefined;
  const breadcrumbs = product
    ? breadcrumbJsonLd([
        { name: "Home", path: "/" },
        ...(categoryInfo ? [categoryInfo] : []),
        { name: String(product.name), path: `/product/${id}` },
      ])
    : null;

  return (
    <>
      {jsonLd && breadcrumbs && <JsonLd data={[jsonLd, breadcrumbs]} />}

      <ProductDetails />
    </>
  );
}
