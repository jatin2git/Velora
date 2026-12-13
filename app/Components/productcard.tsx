
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Heart } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Product } from "../data/products";
import { useCart } from "./CartContext";
import { canOptimize } from "../lib/image";

type ProductCardProps = {
  product: Product;
  compact?: boolean;
};

export default function ProductCard({
  product,
  compact = false,
}: ProductCardProps) {
  const productImage = product.images?.[0] || product.image;
  const hoverImage = product.images?.[1];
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
    <motion.article
      className="group flex h-full flex-col"
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#eae5dc] bg-white transition-[transform,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1.5 group-hover:border-[#dccab0] group-hover:shadow-[0_22px_44px_-18px_rgba(41,40,32,0.25)]"
    >
      <div className="relative aspect-[4/3.8] overflow-hidden bg-[#f4f0e9]">
        <Link
          href={`/product/${product.id}`}
          className="absolute inset-0"
          aria-label={`View ${product.name}`}
        >
          {productImage ? (
            <>
              <Image
                src={productImage}
                alt={product.name}
                fill
                unoptimized={!canOptimize(productImage)}
                sizes="(min-width: 1280px) 22vw, (min-width: 640px) 33vw, 50vw"
                className={`object-cover transition-[transform,opacity] duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06] ${
                  hoverImage ? "group-hover:opacity-0" : ""
                }`}
              />
              {hoverImage && (
                <Image
                  src={hoverImage}
                  alt=""
                  aria-hidden="true"
                  fill
                  unoptimized={!canOptimize(hoverImage)}
                  sizes="(min-width: 1280px) 22vw, (min-width: 640px) 33vw, 50vw"
                  className="scale-[1.06] object-cover opacity-0 transition-[transform,opacity] duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-100 group-hover:opacity-100"
                />
              )}
              <span className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/10 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
            </>
          ) : (
            <div className="flex h-full items-center justify-center">
              <span className="font-serif text-xl tracking-wider text-[#292820]">
                MuskCrave
              </span>
            </div>
          )}
        </Link>

        {hasDiscount ? (
          <div className="absolute left-2 top-2 rounded-full bg-[#292820] px-2.5 py-1 text-[9px] font-medium tracking-wider text-white">
            {discountPercentage}% OFF
          </div>
        ) : (
          <div className="absolute left-2 top-2 rounded-full bg-[#fffdf9] px-2.5 py-1 text-[8px] font-medium tracking-[0.1em] text-[#806744]">
            PREMIUM
          </div>
        )}

        <motion.button
          type="button"
          onClick={toggleWishlist}
          aria-label={
            isWishlisted ? "Remove from wishlist" : "Add to wishlist"
          }
          className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-sm transition-colors duration-300 hover:bg-[#fbf7f0]"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.82 }}
        >
          <motion.span
            key={isWishlisted ? "on" : "off"}
            initial={{ scale: isWishlisted ? 0.4 : 1 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 500, damping: 14 }}
            className="flex"
          >
            <Heart
              size={15}
              strokeWidth={1.7}
              fill={isWishlisted ? "currentColor" : "none"}
              className={isWishlisted ? "text-[#a64d42]" : "text-[#292820]"}
            />
          </motion.span>
        </motion.button>
      </div>

      <div className={`flex flex-1 flex-col ${compact ? "p-2" : "p-2.5 sm:p-3"}`}>
        <div>
          <p className="text-[9px] font-semibold uppercase tracking-[0.13em] text-[#a17a43]">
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
          <motion.button
            type="button"
            onClick={handleAddToCart}
            whileTap={{ scale: 0.96 }}
            className={`relative flex min-h-9 items-center justify-center overflow-hidden rounded-lg border px-1 py-1 whitespace-nowrap text-[9px] font-semibold tracking-normal sm:tracking-[0.06em] transition-colors duration-300 sm:text-[8px] ${
              added
                ? "border-[#68765d] bg-[#68765d] text-white"
                : "border-[#c9b18b] bg-[#f5f0e7] text-[#51432f] hover:bg-[#e9dfcf]"
            }`}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={added ? "added" : "add"}
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -10, opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="flex items-center gap-1"
              >
                {added ? (
                  <>
                    ADDED <Check size={10} strokeWidth={2.5} />
                  </>
                ) : (
                  "ADD TO CART"
                )}
              </motion.span>
            </AnimatePresence>
          </motion.button>

          <motion.button
            type="button"
            onClick={handleBuyNow}
            whileTap={{ scale: 0.96 }}
            className="flex min-h-9 items-center justify-center rounded-lg border border-[#292820] bg-[#292820] px-1 py-1 whitespace-nowrap text-[9px] font-semibold tracking-normal sm:tracking-[0.06em] text-white transition-colors duration-300 hover:border-[#a17a43] hover:bg-[#a17a43] sm:text-[8px]"
          >
            BUY NOW
          </motion.button>
        </div>

        <div className="mt-2 text-center text-[8px] font-medium tracking-[0.12em] text-[#a18c6e]">
          ✦ THOUGHTFULLY CRAFTED ✦
        </div>
      </div>
      </div>
    </motion.article>
  );
}
