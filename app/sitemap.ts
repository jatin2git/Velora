
import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://muskcrave.com";

  const pages = [
    "",
    "/bedsheet",
    "/comforter",
    "/ac-comforter-set",
    "/pillow-covers",
    "/duvet-cover",
    "/bulk-order",
    "/account",
  ];

  return pages.map((page) => ({
    url: `${baseUrl}${page}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: page === "" ? 1 : 0.8,
  }));
}

