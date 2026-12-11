
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Product } from "../data/products";
import { useCart } from "./CartContext";

type ProductCardProps = {
  product: Product;
  compact?: boolean;
};

export default function ProductCard({
  product,
  compact = false,
}: ProductCardProps) {
  const productImage = product.images?.[0] || product.image;
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [added, setAdded] = useState(false);

  const router = useRouter();
  const { addToCart } = useCart();

  const needsSetSelection =
    Array.isArray(product.setOptions) &&
    product.setOptions.length > 0;

  const mrp = Number(product.mrp || 0);
  const sellingPrice = Number(product.price);
  const hasDiscount = mrp > sellingPrice && mrp > 0;

  const discountPercentage = hasDiscount
    ? Math.round(((mrp - sellingPrice) / mrp) * 100)
    : 0;

  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("MuskCrave-wishlist") || "[]"
      );

      setIsWishlisted(
        saved.map(Number).includes(Number(product.id))
      );
    } catch {
      setIsWishlisted(false);
    }
  }, [product.id]);

  const toggleWishlist = () => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("MuskCrave-wishlist") || "[]"
      );

      const ids = saved.map(Number);

      const updated = ids.includes(Number(product.id))
        ? ids.filter((id: number) => id !== Number(product.id))
        : [...ids, Number(product.id)];

      setIsWishlisted(updated.includes(Number(product.id)));

      localStorage.setItem(
        "MuskCrave-wishlist",
        JSON.stringify(updated)
      );
    } catch {
      localStorage.setItem(
        "MuskCrave-wishlist",
        JSON.stringify([Number(product.id)])
      );

      setIsWishlisted(true);
    }
  };

  const handleAddToCart = () => {
    if (needsSetSelection) {
      router.push(`/product/${product.id}`);
      return;
    }

    addToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const handleBuyNow = () => {
    if (needsSetSelection) {
      router.push(`/product/${product.id}`);
      return;
    }

    addToCart(product);
    router.push("/checkout");
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#eae5dc] bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#c9b18b] hover:shadow-[0_10px_24px_rgba(41,40,32,0.08)]">
      <div className="relative aspect-[4/3.8] overflow-hidden bg-[#f4f0e9]">
        <Link
          href={`/product/${product.id}`}
          className="absolute inset-0"
          aria-label={`View ${product.name}`}
        >
          {productImage ? (
            <img
              src={productImage}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <span className="font-serif text-xl tracking-wider text-[#292820]">
                MuskCrave
              </span>
            </div>
          )}
        </Link>

        {hasDiscount ? (
          <div className="absolute left-2 top-2 bg-[#292820] px-2 py-1.5 text-[9px] font-medium tracking-wider text-white">
            {discountPercentage}% OFF
          </div>
        ) : (
          <div className="absolute left-2 top-2 bg-[#fffdf9] px-2 py-1.5 text-[8px] font-medium tracking-[0.1em] text-[#806744]">
            PREMIUM
          </div>
        )}

        <button
          type="button"
          onClick={toggleWishlist}
          aria-label={
            isWishlisted ? "Remove from wishlist" : "Add to wishlist"
          }
          className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white text-lg shadow-sm transition-all duration-300 hover:scale-110"
        >
          <span className={isWishlisted ? "text-[#a64d42]" : "text-[#292820]"}>
            {isWishlisted ? "♥" : "♡"}
          </span>
        </button>
      </div>

      <div className={`flex flex-1 flex-col ${compact ? "p-2" : "p-2.5 sm:p-3"}`}>
        <div>
          <p className="text-[8px] font-semibold uppercase tracking-[0.13em] text-[#a17a43]">
            {product.fabric || "MUSKCRAVE COLLECTION"}
          </p>

          <Link href={`/product/${product.id}`}>
            <h3 className="mt-1.5 line-clamp-2 text-[13px] font-medium leading-snug text-[#292820] transition-colors group-hover:text-[#987447] sm:text-sm">
              {product.name}
            </h3>

            {(product.size || product.color) && (
              <p className="mt-1 text-[10px] text-[#89847a]">
                {[product.size, product.color].filter(Boolean).join(" · ")}
              </p>
            )}
          </Link>
        </div>

        <div className="mt-2.5 border-t border-[#eeeae3] pt-2">
          {needsSetSelection ? (
            <p className="text-xs font-medium text-[#806744]">
              Select set to view price
            </p>
          ) : (
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
              <span className="text-base font-semibold text-[#292820]">
                ₹{sellingPrice.toLocaleString("en-IN")}
              </span>

              {hasDiscount && (
                <span className="text-[10px] text-[#999187] line-through">
                  ₹{mrp.toLocaleString("en-IN")}
                </span>
              )}

              {hasDiscount && (
                <span className="text-[9px] font-medium text-[#71805f]">
                  {discountPercentage}% OFF
                </span>
              )}
            </div>
          )}
        </div>

        <div className="mt-auto grid grid-cols-2 gap-1 pt-2.5">
          <button
            type="button"
            onClick={handleAddToCart}
            className={`flex min-h-7 items-center justify-center rounded-sm border px-1 py-1 text-[7px] font-semibold tracking-normal transition-all duration-300 sm:text-[8px] ${
              added
                ? "border-[#68765d] bg-[#68765d] text-white"
                : "border-[#c9b18b] bg-[#f5f0e7] text-[#51432f] hover:bg-[#e9dfcf]"
            }`}
          >
            {added ? "ADDED ✓" : "ADD TO CART"}
          </button>

          <button
            type="button"
            onClick={handleBuyNow}
            className="flex min-h-7 items-center justify-center rounded-sm border border-[#292820] bg-[#292820] px-1 py-1 text-[7px] font-semibold tracking-normal text-white transition-all duration-300 hover:border-[#a17a43] hover:bg-[#a17a43] sm:text-[8px]"
          >
            BUY NOW
          </button>
        </div>

        <div className="mt-2 text-center text-[7px] font-medium tracking-[0.12em] text-[#a18c6e]">
          ✦ THOUGHTFULLY CRAFTED ✦
        </div>
      </div>
    </article>
  );
}
