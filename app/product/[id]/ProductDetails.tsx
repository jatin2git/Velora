
"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import Header from "../../Components/Header";
import { Product, SetOption } from "../../data/products";
import { useCart } from "../../Components/CartContext";
import { supabase } from "../../lib/supabase";
import Image from "next/image";
import { canOptimize } from "../../lib/image";

export default function ProductPage() {
  const params = useParams();
  const router = useRouter();
  const { addToCart } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [selectedSet, setSelectedSet] = useState<SetOption | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState("");
  const [added, setAdded] = useState(false);
  const [zoomImage, setZoomImage] = useState("");

  useEffect(() => {
    async function loadProduct() {
      setLoading(true);

      const productId = Number(params.id);

      if (!Number.isFinite(productId)) {
        setProduct(null);
        setSelectedSet(null);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("id", productId)
        .eq("is_active", true)
        .maybeSingle();

      if (error) {
        console.error("Product loading error:", error.message);
        setProduct(null);
        setSelectedSet(null);
      } else if (data) {
        const setOptions: SetOption[] = Array.isArray(data.set_options)
          ? data.set_options.map((option: any) => ({
              id: String(option.id),
              name: String(option.name),
              mrp: Number(option.mrp) || 0,
              price: Number(option.price) || 0,
            }))
          : [];

        const formattedProduct: Product = {
          id: Number(data.id),
          name: data.name,
          category: data.category,
          image: data.image || data.images?.[0] || "",
          images: data.images || (data.image ? [data.image] : []),
          price: Number(data.price || 0),
          mrp: data.mrp ? Number(data.mrp) : null,
          fabric: data.fabric || "",
          size: data.size || "",
          color: data.color || "",
          description: data.description || "",
          stock: Number(data.stock || 0),
          setOptions,
        };

        setProduct(formattedProduct);
        setSelectedSet(setOptions[0] || null);
        setSelectedImage(
          formattedProduct.images?.[0] || formattedProduct.image
        );
      } else {
        setProduct(null);
        setSelectedSet(null);
      }

      setLoading(false);
    }

    loadProduct();
  }, [params.id]);

  const handleAddToCart = () => {
    if (!product || product.stock <= 0) return;
    if (product.setOptions?.length && !selectedSet) return;

    addToCart(product, selectedSet || undefined);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  const handleBuyNow = () => {
    if (!product || product.stock <= 0) return;
    if (product.setOptions?.length && !selectedSet) return;

    addToCart(product, selectedSet || undefined);
    router.push("/checkout");
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#faf9f6] text-[#292820]">
        <Header />
        <div
          className="mx-auto grid max-w-[1400px] gap-8 px-4 py-8 sm:px-8 md:grid-cols-2 md:gap-12 md:py-12"
          aria-busy="true"
          aria-label="Loading product"
        >
          <div className="skeleton aspect-square rounded-xl" />
          <div className="space-y-4 pt-2">
            <div className="skeleton h-3 w-1/4 rounded-full" />
            <div className="skeleton h-8 w-3/4 rounded-full" />
            <div className="skeleton h-6 w-1/3 rounded-full" />
            <div className="space-y-2 pt-4">
              <div className="skeleton h-3 w-full rounded-full" />
              <div className="skeleton h-3 w-11/12 rounded-full" />
              <div className="skeleton h-3 w-4/5 rounded-full" />
            </div>
            <div className="grid grid-cols-2 gap-3 pt-6">
              <div className="skeleton h-12 rounded-sm" />
              <div className="skeleton h-12 rounded-sm" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="min-h-screen bg-[#faf9f6] text-[#292820]">
        <Header />
        <section className="flex min-h-[60vh] items-center justify-center px-6 text-center">
          <div>
            <p className="text-xs tracking-[0.35em] text-[#a17a43]">
              MUSKCRAVE
            </p>
            <h1 className="mt-4 font-serif text-4xl sm:text-5xl">
              Product Not Found
            </h1>
            <p className="mt-4 text-sm text-[#81786d]">
              This product is unavailable at the moment.
            </p>
            <Link
              href="/"
              className="mt-8 inline-block bg-[#292820] px-8 py-4 text-sm text-white transition hover:bg-[#a17a43]"
            >
              Back to Home
            </Link>
          </div>
        </section>
      </main>
    );
  }

  const productImages = product.images?.length
    ? product.images
    : product.image
      ? [product.image]
      : [];

  const galleryImages = selectedImage
    ? [
        selectedImage,
        ...productImages.filter((image) => image !== selectedImage),
      ]
    : productImages;

  const sellingPrice = Number(selectedSet?.price ?? product.price ?? 0);
  const mrp = Number(selectedSet?.mrp ?? product.mrp ?? 0);

  const hasDiscount = mrp > sellingPrice && mrp > 0;

  const discountPercentage = hasDiscount
    ? Math.round(((mrp - sellingPrice) / mrp) * 100)
    : 0;

  const savings = hasDiscount ? mrp - sellingPrice : 0;

  const categoryLinks: Record<string, string> = {
    bedsheet: "/bedsheet",
    comforter: "/comforter",
    "plain-comforter": "/comforter",
    "pillow-covers": "/pillow-covers",
    "ac-comforter-set": "/ac-comforter-set",
    "duvet-cover": "/duvet-cover",
  };

  const backLink = categoryLinks[product.category] || "/";

  const hasSetOptions = Boolean(product.setOptions?.length);
  const canPurchase =
    product.stock > 0 && (!hasSetOptions || Boolean(selectedSet));

  return (
    <main className="min-h-screen bg-[#faf9f6] text-[#292820]">
      <Header />

      <section className="mx-auto max-w-[1500px] px-4 py-6 sm:px-7 sm:py-9 lg:px-12 lg:py-10">
        <div className="mb-7 flex items-center justify-between">
          <Link
            href={backLink}
            className="text-[11px] tracking-wide text-[#81786d] transition hover:text-[#a17a43]"
          >
            ← Back to Collection
          </Link>

          <p className="hidden text-[9px] tracking-[0.2em] text-[#a17a43] sm:block">
            MUSKCRAVE / THE ART OF TEXTILES
          </p>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[1.35fr_0.9fr] lg:gap-12 xl:gap-16">
          <div className="min-w-0">
            <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
              {galleryImages.length > 0 ? (
                galleryImages.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    onClick={() => {
                      setSelectedImage(image);
                      setZoomImage(image);
                    }}
                    aria-label={`Select product image ${index + 1}`}
                    className={`group relative aspect-square overflow-hidden rounded-xl bg-[#eeeae2] text-left ${
                      galleryImages.length === 1
                        ? "col-span-2 sm:aspect-[4/3]"
                        : index === 0
                          ? "col-span-2 sm:col-span-1"
                          : ""
                    } ${
                      selectedImage === image
                        ? "ring-1 ring-[#a17a43] ring-offset-2 ring-offset-[#faf9f6]"
                        : ""
                    }`}
                  >
                    <Image
                      src={image}
                      alt={`${product.name} view ${index + 1}`}
                      fill
                      unoptimized={!canOptimize(image)}
                      loading={index === 0 ? "eager" : "lazy"}
                      fetchPriority={index === 0 ? "high" : "auto"}
                      sizes={
                        galleryImages.length === 1 || index === 0
                          ? "(min-width: 1024px) 45vw, (min-width: 640px) 50vw, 100vw"
                          : "(min-width: 1024px) 30vw, 50vw"
                      }
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                    />

                    {index === 0 && hasDiscount && (
                      <span className="absolute left-3 top-3 bg-[#292820] px-3 py-1.5 text-[9px] tracking-wider text-white">
                        {discountPercentage}% OFF
                      </span>
                    )}
                  </button>
                ))
              ) : (
                <div className="col-span-2 flex aspect-[4/3] items-center justify-center rounded-xl bg-[#eeeae2]">
                  <p className="font-serif text-3xl tracking-widest text-[#b8aea2]">
                    MuskCrave
                  </p>
                </div>
              )}
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-[#e8e1d6] pt-4">
              <p className="text-[9px] tracking-[0.2em] text-[#81786d]">
                PRODUCT GALLERY
              </p>
              <p className="text-[10px] text-[#81786d]">
                {productImages.length} IMAGES
              </p>
            </div>
          </div>

          <div className="lg:sticky lg:top-52">
            <p className="text-[10px] font-medium tracking-[0.28em] text-[#a17a43]">
              MUSKCRAVE COLLECTION
            </p>

            <h1 className="mt-4 font-serif text-[27px] leading-[1.25] tracking-wide text-[#292820] sm:text-3xl lg:text-[34px]">
              {product.name}
            </h1>

            <div className="mt-5 flex items-center gap-3">
              <div className="h-px w-10 bg-[#b88d50]" />
              <span className="text-[9px] tracking-[0.18em] text-[#958873]">
                THOUGHTFULLY CRAFTED
              </span>
            </div>

            {product.description && (
              <div className="mt-6 rounded-xl border border-[#e9e2d7] bg-white p-4 sm:p-5">
                <p className="text-[9px] font-medium tracking-[0.2em] text-[#a17a43]">
                  ABOUT THIS PRODUCT
                </p>
                <p className="mt-3 text-[13px] leading-7 text-[#716b60]">
                  {product.description}
                </p>
              </div>
            )}

            {hasSetOptions && (
              <div className="mt-7">
                <p className="mb-3 text-[10px] font-medium tracking-[0.16em] text-[#81786d]">
                  SELECT YOUR SET
                </p>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {product.setOptions?.map((option) => {
                    const isSelected = selectedSet?.id === option.id;

                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => {
                          setSelectedSet(option);
                          setAdded(false);
                        }}
                        className={`rounded-xl border px-4 py-4 text-left transition ${
                          isSelected
                            ? "border-[#8c6d4b] bg-[#f1ece3] ring-1 ring-[#8c6d4b]"
                            : "border-[#ded5c6] bg-white hover:border-[#a17a43]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-medium text-[#292820]">
                            {option.name}
                          </span>

                          <span
                            className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                              isSelected
                                ? "border-[#8c6d4b] bg-[#8c6d4b] text-white"
                                : "border-[#c9bead]"
                            }`}
                          >
                            {isSelected && (
                              <span className="text-[10px]">✓</span>
                            )}
                          </span>
                        </div>

                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <span className="text-sm font-medium text-[#292820]">
                            ₹{option.price.toLocaleString("en-IN")}
                          </span>

                          {option.mrp > option.price && (
                            <span className="text-[11px] text-[#999187] line-through">
                              ₹{option.mrp.toLocaleString("en-IN")}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mt-7 border-b border-[#e8e1d6] pb-6">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-[27px] font-medium tracking-tight text-[#292820] sm:text-3xl">
                  ₹{sellingPrice.toLocaleString("en-IN")}
                </span>

                {hasDiscount && (
                  <>
                    <span className="text-sm text-[#999187] line-through">
                      ₹{mrp.toLocaleString("en-IN")}
                    </span>

                    <span className="rounded-md bg-[#292820] px-3 py-1.5 text-[10px] font-semibold tracking-wide text-white">
                      {discountPercentage}% OFF
                    </span>
                  </>
                )}
              </div>

              {hasDiscount && (
                <p className="mt-2 text-[11px] text-[#856b45]">
                  You save ₹{savings.toLocaleString("en-IN")} on this product
                </p>
              )}

              <p className="mt-2 text-[10px] text-[#898174]">
                Inclusive of all taxes
              </p>
            </div>

            <div className="mt-6 space-y-6">
              {product.color && (
                <div>
                  <p className="mb-3 text-[10px] tracking-[0.16em] text-[#81786d]">
                    COLOUR
                  </p>

                  <div className="inline-flex items-center gap-3 rounded-lg border border-[#ded5c6] bg-white px-4 py-3">
                    <span className="h-7 w-7 rounded-full border border-[#d9d0c3] bg-[#d8c5ad]" />
                    <span className="text-xs font-medium text-[#292820]">
                      {product.color}
                    </span>
                  </div>
                </div>
              )}

              {product.size && (
                <div>
                  <p className="mb-3 text-[10px] tracking-[0.16em] text-[#81786d]">
                    SIZE / DIMENSIONS
                  </p>

                  <div className="flex min-h-[76px] items-center gap-4 rounded-xl border border-[#ded5c6] bg-white px-4 py-3">
                    <div className="flex h-11 w-14 items-center justify-center rounded-md bg-[#f1eee8]">
                      <svg
                        viewBox="0 0 64 44"
                        width="48"
                        height="34"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      >
                        <path d="M6 35V14H20V9H48V14H58V35H6Z" />
                        <path d="M6 25H58M20 14V25" />
                      </svg>
                    </div>

                    <div>
                      <p className="text-xs font-medium text-[#292820]">
                        {product.size}
                      </p>
                      <p className="mt-1 text-[9px] text-[#898174]">
                        Product size information
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {product.fabric && (
                <div>
                  <p className="mb-3 text-[10px] tracking-[0.16em] text-[#81786d]">
                    FABRIC
                  </p>

                  <div className="inline-flex items-center gap-3 rounded-lg border border-[#ded5c6] bg-white px-4 py-3">
                    <span className="text-lg text-[#a17a43]">✦</span>
                    <span className="text-xs font-medium text-[#292820]">
                      {product.fabric}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-7 flex items-center justify-between border-y border-[#e8e1d6] py-4">
              <div className="flex items-center gap-2">
                <span
                  className={`h-2 w-2 rounded-full ${
                    product.stock > 0 ? "bg-[#66835d]" : "bg-[#b34b42]"
                  }`}
                />
                <span className="text-[11px] text-[#716b60]">
                  {product.stock > 0 ? "Available for purchase" : "Out of Stock"}
                </span>
              </div>

              {product.stock > 0 && (
                <span className="text-[9px] tracking-wide text-[#66835d]">
                  IN STOCK
                </span>
              )}
            </div>

            <div className="mt-7 space-y-3">
              <button
                type="button"
                onClick={handleBuyNow}
                disabled={!canPurchase}
                className="group flex w-full items-center justify-between bg-[#292820] px-6 py-[18px] text-white transition-all duration-300 hover:bg-[#a18456] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <span className="text-[10px] font-medium tracking-[0.2em]">
                  BUY NOW
                </span>
                <span className="text-lg transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </button>

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!canPurchase}
                className={`group flex w-full items-center justify-between border px-6 py-[17px] transition-all duration-300 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40 ${
                  added
                    ? "border-[#68765d] bg-[#68765d] text-white"
                    : "border-[#b9a27f] bg-transparent text-[#51432f] hover:border-[#292820] hover:bg-[#292820] hover:text-white"
                }`}
              >
                <span className="text-[10px] font-medium tracking-[0.2em]">
                  {added ? "ADDED TO CART" : "ADD TO CART"}
                </span>

                <span className="text-xl transition-transform duration-300 group-hover:rotate-90">
                  {added ? "✓" : "+"}
                </span>
              </button>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="flex items-center gap-2 rounded-lg bg-[#f0ede6] px-3 py-3">
                <span className="text-base text-[#9a8058]">✦</span>
                <span className="text-[9px] tracking-wide text-[#716b60]">
                  PREMIUM QUALITY
                </span>
              </div>

              <div className="flex items-center gap-2 rounded-lg bg-[#f0ede6] px-3 py-3">
                <span className="text-base text-[#9a8058]">◇</span>
                <span className="text-[9px] tracking-wide text-[#716b60]">
                  COMFORT & STYLE
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#494438] bg-[#292820] text-[#f5f3ed]">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 md:px-12">
          <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-4">
            <div className="md:col-span-2">
              <Link
                href="/"
                className="font-serif text-3xl tracking-[0.2em] transition hover:opacity-70"
              >
                MuskCrave
              </Link>

              <p className="mt-2 text-[8px] tracking-[0.4em] text-[#d0c5b2]">
                THE ART OF TEXTILES
              </p>

              <p className="mt-5 max-w-md text-sm leading-7 text-[#ded8cc]">
                Thoughtfully selected home textiles designed to bring comfort,
                softness and timeless elegance into everyday living.
              </p>
            </div>

            <div>
              <p className="text-[9px] tracking-[0.3em] text-[#d0c5b2]">
                EXPLORE
              </p>

              <div className="mt-5 space-y-3 text-sm text-[#ded8cc]">
                <Link href="/" className="block transition hover:text-white">Home</Link>
                <Link href="/bedsheet" className="block transition hover:text-white">Bedsheets</Link>
                <Link href="/pillow-covers" className="block transition hover:text-white">Pillow Covers</Link>
                <Link href="/comforter" className="block transition hover:text-white">Plain Comforter</Link>
                <Link href="/ac-comforter-set" className="block transition hover:text-white">AC Comforter Set</Link>
                <Link href="/duvet-cover" className="block transition hover:text-white">Duvet Cover</Link>
              </div>
            </div>

            <div>
              <p className="text-[9px] tracking-[0.3em] text-[#d0c5b2]">
                CUSTOMER CARE
              </p>

              <div className="mt-5 space-y-3 text-sm text-[#ded8cc]">
                <Link href="/contact" className="block transition hover:text-white">Contact Us</Link>
                <p>Shipping Information</p>
                <p>Returns & Refunds</p>
                <p>Privacy Policy</p>
              </div>
            </div>
          </div>

          <div className="mt-10 border-t border-[#514c40] pt-6 text-center">
            <p className="text-[9px] tracking-[0.2em] text-[#d0c5b2]">
              © 2026 MuskCrave. ALL RIGHTS RESERVED.
            </p>
          </div>
        </div>
      </footer>

      {zoomImage && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4"
          onClick={() => setZoomImage("")}
        >
          <button
            type="button"
            onClick={() => setZoomImage("")}
            aria-label="Close image"
            className="absolute right-5 top-5 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-3xl text-white transition hover:bg-white/20"
          >
            ×
          </button>

          <img
            src={zoomImage}
            alt={`${product.name} enlarged`}
            onClick={(event) => event.stopPropagation()}
            className="max-h-[90vh] max-w-full object-contain"
          />
        </div>
      )}
    </main>
  );
}
