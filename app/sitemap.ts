
import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";

// Regenerate hourly so newly added products get listed without a redeploy.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://muskcrave.com";

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );

  const pages: MetadataRoute.Sitemap = [
    "",
    "/bedsheet",
    "/comforter",
    "/ac-comforter-set",
    "/pillow-covers",
    "/duvet-cover",
    "/bulk-order",
    "/shipping-policy",
    "/return-refund-policy",
    "/privacy-policy",
    "/terms-and-conditions",
  ].map((page) => ({
    url: `${baseUrl}${page}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: page === "" ? 1 : page.includes("policy") || page.includes("terms") ? 0.3 : 0.8,
  }));

  const { data: products, error } = await supabase
    .from("products")
    .select("id, created_at")
    .eq("is_active", true);

  if (error) {
    console.error("Sitemap product fetch error:", error);
    return pages;
  }

  const productPages: MetadataRoute.Sitemap = (products || []).map(
    (product) => ({
      url: `${baseUrl}/product/${product.id}`,
      lastModified: product.created_at
        ? new Date(product.created_at)
        : new Date(),
      changeFrequency: "weekly",
      priority: 0.7,
    })
  );

  return [...pages, ...productPages];
}
