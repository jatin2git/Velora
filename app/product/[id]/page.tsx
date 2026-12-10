
import type { Metadata } from "next";
import { supabase } from "../../lib/supabase";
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
      title: "Product Not Found | MuskCrave",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const name = String(product.name || "Premium Home Textile");

  const description = String(
    product.description ||
      `Shop ${name} at MuskCrave. Explore premium home textiles for your bedroom.`
  ).slice(0, 160);

  return {
    title: `${name} | MuskCrave`,
    description,
    alternates: {
      canonical: `/product/${id}`,
    },
    openGraph: {
      title: `${name} | MuskCrave`,
      description,
      url: `https://muskcrave.com/product/${id}`,
      siteName: "MuskCrave",
      type: "website",
      images: product.image ? [{ url: product.image }] : [],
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
        brand: {
          "@type": "Brand",
          name: "MuskCrave",
        },
        offers: {
          "@type": "Offer",
          url: `https://muskcrave.com/product/${id}`,
          priceCurrency: "INR",
          price: String(product.price),
          availability:
            Number(product.stock) > 0
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
          itemCondition: "https://schema.org/NewCondition",
        },
      }
    : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
      )}

      <ProductDetails />
    </>
  );
}
