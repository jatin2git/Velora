
"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useCart } from "./CartContext";
import { supabase } from "../lib/supabase";
import { AnimatePresence, motion } from "motion/react";
import { Heart, Search, ShoppingBag, UserRound, X } from "lucide-react";

type SearchProduct = {
  id: number;
  name: string;
  image: string | null;
  price: number;
};

const categories = [
  { label: "HOME", href: "/" },
  { label: "BEDSHEET", href: "/bedsheet" },
  { label: "PLAIN COMFORTER", href: "/comforter" },
  { label: "AC COMFORTER SET", href: "/ac-comforter-set" },
  { label: "PILLOW COVER", href: "/pillow-covers" },
  { label: "DUVET COVER", href: "/duvet-cover" },
  { label: "BULK ORDER", href: "/bulk-order" },
];

const announcements = [
  "FREE SHIPPING ON ORDERS ABOVE ₹999",
  "PREMIUM QUALITY HOME TEXTILES",
  "CUSTOMER SUPPORT AVAILABLE",
];

export default function Header() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState<SearchProduct[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [debouncedTerm, setDebouncedTerm] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const { cartCount } = useCart();
  const pathname = usePathname();
  const navRef = useRef<HTMLElement>(null);

  // On small screens the category bar scrolls sideways: keep the active one in view.
  useEffect(() => {
    const nav = navRef.current;
    const active = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!nav || !active || nav.scrollWidth <= nav.clientWidth) return;
    nav.scrollTo({
      left: active.offsetLeft - nav.clientWidth / 2 + active.offsetWidth / 2,
      behavior: "instant",
    });
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Wait for the user to pause typing before querying.
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedTerm(searchTerm), 250);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    if (!searchOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeSearch();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [searchOpen]);

  useEffect(() => {
    if (!searchOpen || debouncedTerm.trim().length < 2) {
      setSearchResults([]);
      setSearchLoading(false);
      return;
    }

    let cancelled = false;

    const searchProducts = async () => {
      setSearchLoading(true);

      const { data, error } = await supabase
        .from("products")
        .select("id, name, image, price")
        .eq("is_active", true)
        .ilike("name", `%${debouncedTerm.trim()}%`)
        .limit(6);

      if (!cancelled) {
        if (error) {
          console.error("Search error:", error.message);
          setSearchResults([]);
        } else {
          setSearchResults(data || []);
        }

        setSearchLoading(false);
      }
    };

    searchProducts();

    return () => {
      cancelled = true;
    };
  }, [debouncedTerm, searchOpen]);

  function closeSearch() {
    setSearchOpen(false);
    setSearchTerm("");
    setDebouncedTerm("");
  }

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname?.startsWith(href);

  const iconButton =
    "relative flex h-9 w-9 items-center justify-center rounded-full transition-colors duration-300 hover:bg-[#303a32]/[0.07]";

  return (
    <header
      className={`sticky top-0 z-50 w-full text-[#303a32] transition-shadow duration-500 ${
        scrolled
          ? "shadow-[0_6px_24px_rgba(48,58,50,0.10)]"
          : "shadow-none"
      }`}
    >
      <div className="announcement-bar overflow-hidden bg-[#303a32] py-[9px] text-white">
        <div className="announcement-track">
          {[1, 2].map((group) => (
            <div className="announcement-group" key={group}>
              {announcements.map((message) => (
                <span key={`${group}-${message}`}>
                  {message}
                  <span className="announcement-star">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-[#f4f5f0]">
        <div className="mx-auto flex h-[62px] max-w-[1500px] items-center justify-between gap-2 px-4 sm:h-[94px] sm:px-8 md:px-10">
          <Link
            href="/"
            aria-label="MuskCrave Home"
            className="flex h-[56px] w-[84px] shrink-0 items-center justify-center transition-transform duration-500 hover:scale-[1.03] sm:h-[84px] sm:w-[120px] md:w-[135px]"
          >
            <Image
              src="/muskcrave-logo.png"
              alt="MuskCrave"
              width={659}
              height={520}
              preload
              sizes="140px"
              className="block h-auto max-h-full w-auto max-w-full object-contain"
            />
          </Link>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2 md:gap-3">
            <button
              type="button"
              aria-label="Search"
              onClick={() => (searchOpen ? closeSearch() : setSearchOpen(true))}
              aria-expanded={searchOpen}
              className={iconButton}
            >
              <Search size={19} strokeWidth={1.5} />
            </button>

            <Link
              href="/cart"
              aria-label="Cart"
              className={iconButton}
            >
              <ShoppingBag size={19} strokeWidth={1.5} />

              <AnimatePresence>
                {cartCount > 0 && (
                  <motion.span
                    key={cartCount}
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: [1.35, 1], opacity: 1 }}
                    exit={{ scale: 0.4, opacity: 0, transition: { duration: 0.08 } }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#303a32] px-1 text-[9px] font-medium text-white"
                  >
                    {cartCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>

            <Link
              href="/account"
              aria-label="Profile"
              className={iconButton}
            >
              <UserRound size={19} strokeWidth={1.5} />
            </Link>

            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className={iconButton}
            >
              <Heart size={19} strokeWidth={1.5} />
            </Link>
          </div>
        </div>
      </div>

      <div className="border-b border-[#303a32]/15 bg-[#f4f5f0]">
        <div className="relative">
        <nav ref={navRef} className="relative mx-auto flex max-w-[1500px] items-center justify-start gap-5 overflow-x-auto px-4 py-2.5 scrollbar-hide [&>*:first-child]:ml-auto [&>*:last-child]:mr-auto sm:gap-8 sm:px-8 sm:py-[15px] md:gap-10">
          {categories.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.label}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`group relative shrink-0 whitespace-nowrap py-1 text-[11px] font-medium tracking-[0.08em] transition-colors duration-300 sm:text-[13px] sm:tracking-[0.12em] md:text-[14px] ${
                  active ? "text-[#303a32]" : "text-[#303a32]/75 hover:text-[#303a32]"
                }`}
              >
                {item.label}
                {active ? (
                  <motion.span
                    layoutId="nav-underline"
                    className="absolute -bottom-px left-0 h-[1.5px] w-full bg-[#303a32]"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                ) : (
                  <span className="absolute -bottom-px left-1/2 h-[1px] w-0 -translate-x-1/2 bg-[#303a32]/60 transition-all duration-300 group-hover:w-full" />
                )}
              </Link>
            );
          })}
        </nav>
        <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#f4f5f0] to-transparent lg:hidden" />
        </div>
      </div>

      <AnimatePresence>
        {searchOpen && (
          <motion.button
            key="search-backdrop"
            type="button"
            aria-label="Close search"
            tabIndex={-1}
            onClick={closeSearch}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute left-0 right-0 top-full z-[55] h-screen cursor-default bg-[#1f231f]/40"
          />
        )}
        {searchOpen && (
        <motion.div
          key="search-panel"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="absolute left-0 right-0 top-full z-[60] max-h-[75vh] overflow-y-auto border-b border-[#d9ddd4] bg-[#f4f5f0] px-4 py-5 shadow-[0_20px_40px_rgba(31,35,31,0.12)] sm:px-8 sm:py-7"
        >
          <div className="mx-auto max-w-3xl">
            <div className="flex items-center gap-3 border-b border-[#b7beb2] pb-3 transition-colors focus-within:border-[#303a32]">
              <Search size={20} strokeWidth={1.5} />

              <input
                autoFocus
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search bedsheets, comforters..."
                className="w-full bg-transparent text-sm outline-none placeholder:text-[#92998e] focus-visible:outline-none sm:text-base"
              />

              <button
                type="button"
                onClick={closeSearch}
                aria-label="Close search"
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#60685e] transition hover:rotate-90 hover:bg-[#303a32]/[0.07] hover:text-black"
              >
                <X size={20} strokeWidth={1.5} />
              </button>
            </div>

            <div className="mt-5">
              {searchTerm.trim().length < 2 ? (
                <p className="text-sm text-[#7b8378]">
                  Type at least 2 letters to search products.
                </p>
              ) : searchLoading || debouncedTerm !== searchTerm ? (
                <div className="space-y-3" aria-busy="true">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="flex items-center gap-4 pb-3">
                      <div className="skeleton h-16 w-14 shrink-0" />
                      <div className="flex-1 space-y-2">
                        <div className="skeleton h-3 w-2/3 rounded-full" />
                        <div className="skeleton h-3 w-1/4 rounded-full" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : searchResults.length === 0 ? (
                <p className="text-sm text-[#7b8378]">
                  No matching products found.
                </p>
              ) : (
                <div className="space-y-1">
                  {searchResults.map((product, index) => (
                    <motion.div
                      key={product.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, delay: index * 0.04, ease: [0.22, 1, 0.36, 1] }}
                    >
                    <Link
                      href={`/product/${product.id}`}
                      onClick={closeSearch}
                      className="group flex items-center gap-4 rounded-lg border-b border-[#dfe3db] p-2 transition-colors hover:bg-white"
                    >
                      <div className="h-16 w-14 shrink-0 overflow-hidden rounded bg-[#e7e9e2]">
                        {product.image && (
                          <img
                            src={product.image}
                            alt={product.name}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                          />
                        )}
                      </div>

                      <div>
                        <p className="text-sm font-medium">{product.name}</p>
                        <p className="mt-1 text-sm text-[#687064]">
                          ₹{Number(product.price).toLocaleString("en-IN")}
                        </p>
                      </div>
                    </Link>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </motion.div>
        )}
      </AnimatePresence>

      <style jsx>{`
        .announcement-track {
          display: flex;
          width: max-content;
          animation: announcement-scroll 20s linear infinite;
        }

        .announcement-group {
          display: flex;
          flex-shrink: 0;
          align-items: center;
        }

        .announcement-group > span {
          display: inline-flex;
          align-items: center;
          gap: 45px;
          padding: 0 22px;
          white-space: nowrap;
          font-size: 10px;
          letter-spacing: 0.18em;
        }

        .announcement-star {
          color: #c6a36b;
          font-size: 13px;
        }

        .announcement-bar:hover .announcement-track {
          animation-play-state: paused;
        }

        @keyframes announcement-scroll {
          from {
            transform: translateX(-50%);
          }
          to {
            transform: translateX(0);
          }
        }

        @media (max-width: 640px) {
          .announcement-group > span {
            gap: 25px;
            padding: 0 12px;
            font-size: 9px;
            letter-spacing: 0.12em;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .announcement-track {
            animation: none;
          }
        }
      `}</style>
    </header>
  );
}
