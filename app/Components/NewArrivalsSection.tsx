"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabase";

interface NewArrivalProduct {
  id: number;
  name: string;
  image: string;
  price: number;
  mrp: number | null;
}

const ITEMS_PER_SLIDE = 3;

export default function NewArrivalsSection() {
  const [products, setProducts] = useState<NewArrivalProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    let isMounted = true;

    async function fetchNewArrivals() {
      const { data, error } = await supabase
        .from("products")
        .select("id, name, image, images, price, mrp")
        .eq("is_active", true)
        .order("created_at", { ascending: false })
        .limit(12);

      if (!isMounted) return;

      if (!error && data) {
        const formatted: NewArrivalProduct[] = data.map((item) => ({
          id: Number(item.id),
          name: item.name || "",
          image:
            item.image ||
            item.images?.[0] ||
            "/MuskCrave-luxury-bedroom-hero.webp",
          price: Number(item.price || 0),
          mrp: item.mrp ? Number(item.mrp) : null,
        }));
        setProducts(formatted);
      }
      setLoading(false);
    }

    fetchNewArrivals();

    return () => {
      isMounted = false;
    };
  }, []);

  const totalSlides = Math.max(1, Math.ceil(products.length / ITEMS_PER_SLIDE));

  const visibleProducts = products.slice(
    activeSlide * ITEMS_PER_SLIDE,
    activeSlide * ITEMS_PER_SLIDE + ITEMS_PER_SLIDE
  );

  const handlePrev = () => {
    setActiveSlide((prev) => (prev === 0 ? totalSlides - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveSlide((prev) => (prev === totalSlides - 1 ? 0 : prev + 1));
  };

  return (
    <section className="relative w-full bg-[#F8F8F8] py-14 sm:py-20 px-6 sm:px-12 lg:px-20 overflow-hidden select-none">
      {/* Minimal Centered Heading */}
      <div className="text-center mb-10 sm:mb-14">
        <h2 className="text-2xl sm:text-[32px] font-light tracking-[0.24em] text-[#1A1A1A] uppercase">
          NEW ARRIVALS
        </h2>
      </div>

      {/* Left Vertical Pagination Dots (Desktop) */}
      {!loading && totalSlides > 1 && (
        <div className="hidden md:flex flex-col items-center gap-3 absolute left-6 lg:left-10 top-1/2 -translate-y-1/2 z-10">
          {Array.from({ length: totalSlides }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveSlide(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`rounded-full transition-all duration-300 ${
                activeSlide === idx
                  ? "w-2 h-2 bg-[#1A1A1A] scale-110"
                  : "w-1.5 h-1.5 border border-[#8E8E8E] bg-transparent hover:border-[#1A1A1A]"
              }`}
            />
          ))}
        </div>
      )}

      {/* 3-Column Editorial Product Showcase */}
      <div className="max-w-[1380px] mx-auto">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-16">
            {[1, 2, 3].map((n) => (
              <div key={n} className="flex flex-col items-center animate-pulse">
                <div className="w-full aspect-square max-w-[360px] bg-stone-200/70 rounded-lg" />
                <div className="h-4 w-56 bg-stone-200 rounded mt-6" />
                <div className="h-3 w-32 bg-stone-200 rounded mt-2.5" />
              </div>
            ))}
          </div>
        ) : visibleProducts.length === 0 ? (
          <p className="text-center text-xs tracking-widest text-stone-500 uppercase py-12">
            New collection arriving soon.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-16 items-end">
            {visibleProducts.map((product) => (
              <Link
                key={product.id}
                href={`/product/${product.id}`}
                className="group flex flex-col items-center text-center"
              >
                {/* Clean Borderless Studio Image */}
                <div className="w-full aspect-[4/3.8] max-w-[390px] flex items-center justify-center overflow-hidden">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-500 ease-out"
                  />
                </div>

                {/* Uppercase Minimal Title */}
                <h3 className="mt-6 text-[13px] sm:text-[15px] font-normal tracking-[0.12em] text-[#1A1A1A] uppercase line-clamp-1 max-w-[330px] group-hover:opacity-70 transition">
                  {product.name}
                </h3>

                {/* Strikethrough MRP + Clean Selling Price */}
                <div className="mt-2 flex items-center justify-center gap-2 text-xs sm:text-[13px] tracking-wide">
                  {product.mrp && product.mrp > product.price && (
                    <span className="text-[#8E8E8E] line-through">
                      ₹
                      {product.mrp.toLocaleString("en-IN", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </span>
                  )}
                  <span className="font-semibold text-[#1A1A1A]">
                    ₹
                    {product.price.toLocaleString("en-IN", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Minimal Navigation Controls */}
      {!loading && totalSlides > 1 && (
        <div className="mt-10 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous products"
            className="w-9 h-9 rounded-full border border-[#D4D4D4] bg-white/80 hover:border-[#1A1A1A] flex items-center justify-center text-[#1A1A1A] transition"
          >
            ‹
          </button>

          {/* Mobile Dots */}
          <div className="flex md:hidden items-center gap-2">
            {Array.from({ length: totalSlides }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveSlide(idx)}
                className={`rounded-full transition-all ${
                  activeSlide === idx
                    ? "w-2 h-2 bg-[#1A1A1A]"
                    : "w-1.5 h-1.5 bg-[#BDBDBD]"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Next products"
            className="w-9 h-9 rounded-full border border-[#D4D4D4] bg-white/80 hover:border-[#1A1A1A] flex items-center justify-center text-[#1A1A1A] transition"
          >
            ›
          </button>
        </div>
      )}
    </section>
  );
}