
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Header from "./Header";
import ProductCard from "./productcard";
import { Product } from "../data/products";
import { supabase } from "../lib/supabase";

type CategoryPageProps = {
  category: string;
  title: string;
  description: string;
};

const categories = [
  { name: "Bedsheets", href: "/bedsheet" },
  { name: "Pillow Covers", href: "/pillow-covers" },
  { name: "Plain Comforter", href: "/comforter" },
  { name: "AC Comforter Set", href: "/ac-comforter-set" },
];

export default function CategoryPage({
  category,
  title,
  description,
}: CategoryPageProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const [availability, setAvailability] = useState("all");
  const [fabric, setFabric] = useState("all");

  const [inStockSelected, setInStockSelected] = useState(false);
  const [outStockSelected, setOutStockSelected] = useState(false);
  const [plainSelected, setPlainSelected] = useState(false);
  const [cottonSelected, setCottonSelected] = useState(false);

  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("1199");

  const [sort, setSort] = useState("newest");
  const [search, setSearch] = useState("");

  const isBedsheet = category === "bedsheet";
  const selectedMaxPrice = Number(maxPrice);

  
useEffect(() => {
  async function loadProducts() {
    setLoading(true);

    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Products loading error:", error);
      setProducts([]);
      setLoading(false);
      return;
    }

    const normalizeCategory = (value: string) =>
      value.toLowerCase().trim().replace(/[\s_-]/g, "").replace(/s$/, "");

    const matchingProducts = (data || []).filter(
      (item) =>
        normalizeCategory(item.category || "") ===
        normalizeCategory(category)
    );

    console.log("Selected category:", category);
    console.log("Products received:", data);
    console.log("Matching products:", matchingProducts);
    console.log("Product price:", matchingProducts.map((p) => p.price));

    const formattedProducts: Product[] = matchingProducts.map((item) => ({
      id: Number(item.id),
      name: item.name,
      category: item.category,
      image: item.image || item.images?.[0] || "",
      images: item.images || (item.image ? [item.image] : []),
      price: Number(item.price || 0),
      mrp: item.mrp ? Number(item.mrp) : null,
      fabric: item.fabric || "",
      size: item.size || "",
      color: item.color || "",
      description: item.description || "",
      stock: Number(item.stock || 0),
    }));

    setProducts(formattedProducts);
    setLoading(false);
  }

  loadProducts();
}, [category]);


  const fabrics = useMemo(
    () =>
      Array.from(
        new Set(
          products
            .map((product) => product.fabric)
            .filter((value): value is string => Boolean(value))
        )
      ),
    [products]
  );

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (isBedsheet) {
      if (inStockSelected && !outStockSelected) {
        result = result.filter((product) => product.stock > 0);
      }

      if (outStockSelected && !inStockSelected) {
        result = result.filter((product) => product.stock <= 0);
      }

      if (plainSelected || cottonSelected) {
        result = result.filter((product) => {
          const productFabric = (product.fabric || "").toLowerCase();

          return (
            (plainSelected && productFabric.includes("plain")) ||
            (cottonSelected && productFabric.includes("cotton"))
          );
        });
      }

      
    } else {
      if (availability === "in") {
        result = result.filter((product) => product.stock > 0);
      }

      if (availability === "out") {
        result = result.filter((product) => product.stock <= 0);
      }

      if (fabric !== "all") {
        result = result.filter((product) => product.fabric === fabric);
      }

      if (minPrice.trim()) {
        result = result.filter(
          (product) => product.price >= Number(minPrice)
        );
      }

      if (maxPrice.trim()) {
        result = result.filter(
          (product) => product.price <= Number(maxPrice)
        );
      }
    }

    if (search.trim()) {
      const query = search.toLowerCase();

      result = result.filter((product) =>
        [
          product.name,
          product.fabric,
          product.color,
          product.size,
        ]
          .filter(Boolean)
          .some((value) => value!.toLowerCase().includes(query))
      );
    }

    if (sort === "low") {
      result.sort((a, b) => a.price - b.price);
    } else if (sort === "high") {
      result.sort((a, b) => b.price - a.price);
    } else if (sort === "name") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [
    products,
    isBedsheet,
    availability,
    fabric,
    minPrice,
    maxPrice,
    selectedMaxPrice,
    inStockSelected,
    outStockSelected,
    plainSelected,
    cottonSelected,
    search,
    sort,
  ]);

  const clearFilters = () => {
    setAvailability("all");
    setFabric("all");
    setMinPrice("");
    setMaxPrice("1199");
    setInStockSelected(false);
    setOutStockSelected(false);
    setPlainSelected(false);
    setCottonSelected(false);
    setSearch("");
    setSort("newest");
  };

  const filterControls = (
    <div className="space-y-6">
      {isBedsheet ? (
        <>
          <div>
            <p className="mb-3 text-[10px] font-semibold tracking-[0.12em] text-[#292820]">
              AVAILABILITY
            </p>

            <div className="space-y-3">
              <label className="flex cursor-pointer items-center gap-3 text-xs text-[#514b42]">
                <input
                  type="checkbox"
                  checked={inStockSelected}
                  onChange={(e) => setInStockSelected(e.target.checked)}
                  className="h-4 w-4 accent-[#292820]"
                />
                In Stock
              </label>

              <label className="flex cursor-pointer items-center gap-3 text-xs text-[#514b42]">
                <input
                  type="checkbox"
                  checked={outStockSelected}
                  onChange={(e) => setOutStockSelected(e.target.checked)}
                  className="h-4 w-4 accent-[#292820]"
                />
                Out of Stock
              </label>
            </div>
          </div>

          <div className="border-t border-[#e9e5de] pt-5">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-[10px] font-semibold tracking-[0.12em] text-[#292820]">
                PRICE RANGE
              </p>

              <span className="text-xs text-[#514b42]">
                ₹1 - ₹{selectedMaxPrice.toLocaleString("en-IN")}
              </span>
            </div>

            <input
              type="range"
              min="1"
              max="1199"
              step="1"
              value={selectedMaxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="h-1.5 w-full cursor-pointer accent-[#292820]"
            />

            <div className="mt-2 flex justify-between text-[10px] text-[#898174]">
              <span>₹1</span>
              <span>₹1199</span>
            </div>
          </div>

          <div className="border-t border-[#e9e5de] pt-5">
            <p className="mb-3 text-[10px] font-semibold tracking-[0.12em] text-[#292820]">
              PRODUCT TYPE
            </p>

            <div className="space-y-3">
              <label className="flex cursor-pointer items-center gap-3 text-xs text-[#514b42]">
                <input
                  type="checkbox"
                  checked={plainSelected}
                  onChange={(e) => setPlainSelected(e.target.checked)}
                  className="h-4 w-4 accent-[#292820]"
                />
                Plain
              </label>

              <label className="flex cursor-pointer items-center gap-3 text-xs text-[#514b42]">
                <input
                  type="checkbox"
                  checked={cottonSelected}
                  onChange={(e) => setCottonSelected(e.target.checked)}
                  className="h-4 w-4 accent-[#292820]"
                />
                Cotton
              </label>
            </div>
          </div>
        </>
      ) : (
        <>
          <div>
            <p className="mb-3 text-[10px] font-semibold tracking-[0.12em] text-[#292820]">
              AVAILABILITY
            </p>

            <select
              value={availability}
              onChange={(e) => setAvailability(e.target.value)}
              className="w-full border border-[#e5e0d8] bg-white px-3 py-3 text-xs text-[#514b42] outline-none focus:border-[#a18456]"
            >
              <option value="all">All Products</option>
              <option value="in">In Stock</option>
              <option value="out">Out of Stock</option>
            </select>
          </div>

          <div className="border-t border-[#e9e5de] pt-5">
            <p className="mb-3 text-[10px] font-semibold tracking-[0.12em] text-[#292820]">
              PRICE RANGE
            </p>

            <div className="flex items-center gap-2">
              <input
                type="number"
                min="0"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="Min ₹"
                className="w-full min-w-0 border border-[#e5e0d8] bg-white px-3 py-3 text-xs outline-none focus:border-[#a18456]"
              />

              <span className="text-xs text-[#958873]">to</span>

              <input
                type="number"
                min="0"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="Max ₹"
                className="w-full min-w-0 border border-[#e5e0d8] bg-white px-3 py-3 text-xs outline-none focus:border-[#a18456]"
              />
            </div>
          </div>

          <div className="border-t border-[#e9e5de] pt-5">
            <p className="mb-3 text-[10px] font-semibold tracking-[0.12em] text-[#292820]">
              PRODUCT TYPE
            </p>

            <select
              value={fabric}
              onChange={(e) => setFabric(e.target.value)}
              className="w-full border border-[#e5e0d8] bg-white px-3 py-3 text-xs text-[#514b42] outline-none focus:border-[#a18456]"
            >
              <option value="all">All Types</option>
              {fabrics.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        </>
      )}

      <button
        type="button"
        onClick={clearFilters}
        className="w-full border border-[#292820] bg-white px-4 py-3 text-[10px] font-semibold tracking-[0.15em] text-[#292820] transition hover:bg-[#292820] hover:text-white"
      >
        RESET
      </button>
    </div>
  );

  return (
    <main className="min-h-screen bg-[#faf8f3] text-[#292820]">
      <Header />

      <section className="border-b border-[#e9e4da] bg-[#f3f0e8] px-5 py-8 sm:px-8">
        <div className="mx-auto max-w-[1500px]">
          <p className="text-[9px] tracking-[0.25em] text-[#a17a43]">
            MUSKCRAVE COLLECTION
          </p>

          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#292820] sm:text-4xl">
            {title}
          </h1>

          <p className="mt-3 max-w-2xl text-xs leading-6 text-[#777064] sm:text-sm">
            {description}
          </p>
        </div>
      </section>

      <section className="sticky top-0 z-20 border-b border-[#e9e4da] bg-[#faf8f3]">
        <div className="mx-auto flex max-w-[1500px] items-center gap-6 overflow-x-auto px-5 py-4 sm:px-8">
          {categories.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`shrink-0 text-[10px] font-medium tracking-wide transition hover:text-[#a17a43] ${
                item.href ===
                categories.find((categoryItem) => categoryItem.name === title)?.href
                  ? "border-b-2 border-[#a17a43] pb-1 text-[#292820]"
                  : "text-[#777064]"
              }`}
            >
              {item.name}
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1500px] px-4 py-7 sm:px-7 sm:py-9 lg:px-10">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <p className="text-[10px] font-semibold tracking-[0.12em]">
              SHOP {title.toUpperCase()}
            </p>
            <span className="text-[10px] text-[#999187]">
              ({filteredProducts.length} products)
            </span>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="product-search" className="sr-only">
              Search products
            </label>

            <input
              id="product-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products"
              className="w-36 border border-[#e5e0d8] bg-white px-3 py-2.5 text-[10px] outline-none focus:border-[#a18456] sm:w-48"
            />

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="max-w-[145px] border border-[#e5e0d8] bg-white px-2 py-2.5 text-[10px] outline-none focus:border-[#a18456] sm:max-w-none sm:px-3"
            >
              <option value="newest">Newest First</option>
              <option value="low">Price: Low to High</option>
              <option value="high">Price: High to Low</option>
              <option value="name">Name: A to Z</option>
            </select>
          </div>
        </div>

        <div className="mb-5 lg:hidden">
          <details className="border border-[#e5e0d8] bg-white">
            <summary className="cursor-pointer px-4 py-3 text-[10px] font-semibold tracking-[0.12em]">
              FILTER PRODUCTS
            </summary>
            <div className="border-t border-[#e9e5de] p-4">
              {filterControls}
            </div>
          </details>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[200px_minmax(0,1fr)] xl:grid-cols-[220px_minmax(0,1fr)]">
          <aside className="sticky top-20 hidden border border-[#e9e5de] bg-white p-4 lg:block">
            <div className="mb-5 flex items-center justify-between">
              <p className="text-[10px] font-bold tracking-[0.12em]">
                FILTERS
              </p>
              <span className="text-[9px] text-[#a17a43]">
                {filteredProducts.length} RESULTS
              </span>
            </div>

            {filterControls}
          </aside>

          <div className="min-w-0">
            {loading ? (
              <div className="flex min-h-[300px] items-center justify-center">
                <p className="text-xs tracking-[0.15em] text-[#81786d]">
                  LOADING COLLECTION...
                </p>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="flex min-h-[300px] flex-col items-center justify-center bg-white px-5 text-center">
                <p className="font-serif text-2xl text-[#292820]">
                  No Products Found
                </p>
                <p className="mt-3 text-xs text-[#81786d]">
                  Try changing your filters or search.
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-5 border border-[#292820] px-6 py-3 text-[10px] tracking-wider text-[#292820] transition hover:bg-[#292820] hover:text-white"
                >
                  RESET
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    compact
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <footer className="border-t border-[#494438] bg-[#292820] text-[#f5f3ed]">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 md:px-12">
          <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-4">
            <div className="md:col-span-2">
              <Link
                href="/"
                className="inline-block text-3xl font-semibold tracking-[0.12em] transition hover:opacity-70"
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
                {categories.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="block transition hover:text-white"
                  >
                    {item.name}
                  </Link>
                ))}
                <Link href="/" className="block transition hover:text-white">
                  Home
                </Link>
              </div>
            </div>

            <div>
              <p className="text-[9px] tracking-[0.3em] text-[#d0c5b2]">
                CONTACT US
              </p>

              <div className="mt-5 space-y-4 text-sm text-[#ded8cc]">
                <a
                  href="https://wa.me/919306674303"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block transition hover:text-[#c6a36b]"
                >
                  WhatsApp: +91 93066 74303
                </a>

                <a
                  href="mailto:MuskCrave082026@gmail.com"
                  className="block break-all transition hover:text-[#c6a36b]"
                >
                  MuskCrave082026@gmail.com
                </a>

                <p>Panipat, Haryana, India</p>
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
    </main>
  );
}
