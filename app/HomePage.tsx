"use client";
import NewArrivalsSection from "../components/home/NewArrivalsSection";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  RotateCcw,
  Sparkles,
  Truck,
} from "lucide-react";
import Header from "./Components/Header";
import ProductCard from "./Components/productcard";
import { Product } from "./data/products";
import { supabase } from "./lib/supabase";
import Reveal, { Stagger, StaggerItem } from "../components/ui/Reveal";
import ProductCardSkeleton from "../components/ui/ProductCardSkeleton";

const EASE = [0.22, 1, 0.36, 1] as const;

const heroText = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.15 } },
};

const heroItem = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
};

const categories = [
  {
    name: "Bedsheets",
    subtitle: "Timeless comfort",
    image: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=1400",
    href: "/bedsheet",
    layout: "col-span-2 md:col-span-3 aspect-[16/10] md:aspect-[16/11]",
  },
  {
    name: "Plain Comforters",
    subtitle: "Everyday softness",
    image: "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=1400",
    href: "/comforter",
    layout: "col-span-2 md:col-span-3 aspect-[16/10] md:aspect-[16/11]",
  },
  {
    name: "AC Comforter Sets",
    subtitle: "Comfort in every season",
    image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1000",
    href: "/ac-comforter-set",
    layout: "col-span-1 md:col-span-2 aspect-[4/5]",
  },
  {
    name: "Pillow Covers",
    subtitle: "The perfect finish",
    image: "https://images.unsplash.com/photo-1631049035182-249067d7618e?w=1000",
    href: "/pillow-covers",
    layout: "col-span-1 md:col-span-2 aspect-[4/5]",
  },
  {
    name: "Duvet Covers",
    subtitle: "Effortless elegance",
    image: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=1000",
    href: "/duvet-cover",
    layout: "col-span-2 md:col-span-2 aspect-[16/10] md:aspect-[4/5]",
  },
];

const perks = [
  { icon: Truck, title: "Free Shipping", text: "On orders above ₹999" },
  { icon: RotateCcw, title: "7-Day Returns", text: "Easy return & exchange" },
  { icon: BadgeCheck, title: "GST Registered", text: "Trusted Indian business" },
  { icon: MessageCircle, title: "WhatsApp Support", text: "Real help, quickly" },
];

const marqueeWords = [
  "Bedsheets",
  "Comforters",
  "Duvet Covers",
  "Pillow Covers",
  "AC Comforter Sets",
];

export default function HomePage() {
  const reduce = useReducedMotion();
  const storyRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: storyRef,
    offset: ["start end", "end start"],
  });
  const storyImageY = useTransform(
    scrollYProgress,
    [0, 1],
    reduce ? ["0%", "0%"] : ["-6%", "6%"]
  );

  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [arrivalsLoading, setArrivalsLoading] = useState(true);

  useEffect(() => {
    async function loadNewArrivals() {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false })
        .limit(4);

      if (error) {
        console.error("New arrivals load error:", error.message);
        setArrivalsLoading(false);
        return;
      }

      const formattedProducts: Product[] = (data || []).map((item) => ({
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

      setNewArrivals(formattedProducts);
      setArrivalsLoading(false);
    }

    loadNewArrivals();
  }, []);

  return (
    <main className="min-h-screen bg-[#F5F0E7] text-[#42382E]">
      <Header />

      {/* ───────────── Hero ───────────── */}
      <section className="relative isolate h-[78svh] min-h-[540px] w-full overflow-hidden bg-[#2a251f] sm:h-[calc(100svh-180px)] sm:max-h-[860px] sm:min-h-[600px]">
        <div className="hero-zoom absolute inset-0 -z-10">
          <Image
            src="/MuskCrave-hero-full.webp"
            alt="MuskCrave premium bedsheets and comforters in a luxury bedroom"
            fill
            preload
            quality={85}
            sizes="100vw"
            className="object-cover object-[68%_center] sm:object-center"
          />
        </div>

        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#1d1915]/90 via-[#1d1915]/35 to-[#1d1915]/10 sm:bg-gradient-to-r sm:from-[#1d1915]/80 sm:via-[#1d1915]/35 sm:to-transparent" />

        <div className="mx-auto flex h-full max-w-[1500px] items-end px-6 pb-14 sm:items-center sm:px-12 sm:pb-0 md:px-16 lg:px-24">
          <motion.div
            variants={heroText}
            initial="hidden"
            animate="show"
            className="max-w-2xl text-white"
          >
            <motion.p
              variants={heroItem}
              className="flex items-center gap-3 text-[10px] font-medium tracking-[0.4em] text-[#e5c99c] sm:text-[11px]"
            >
              <span className="h-px w-8 bg-[#e5c99c]/70" />
              THE ART OF BEAUTIFUL LIVING
            </motion.p>

            <motion.h1
              variants={heroItem}
              className="mt-5 font-serif text-[44px] font-medium leading-[0.98] sm:text-6xl md:text-7xl lg:text-[88px]"
            >
              Comfort meets
              <br />
              <em className="font-normal text-[#ecd3a8]">elegance.</em>
            </motion.h1>

            <motion.p
              variants={heroItem}
              className="mt-6 max-w-md text-sm leading-7 text-white/85 sm:text-[15px] sm:leading-8"
            >
              Premium bedsheets, comforters and home textiles crafted to bring
              softness and timeless elegance to every room.
            </motion.p>

            <motion.div
              variants={heroItem}
              className="mt-8 flex flex-wrap items-center gap-3 sm:gap-4"
            >
              <Link
                href="/#collections"
                className="group inline-flex items-center gap-2.5 rounded-full bg-[#f5ead8] px-7 py-3.5 text-[10px] font-semibold tracking-[0.2em] text-[#2a251f] shadow-[0_10px_30px_-10px_rgba(0,0,0,0.5)] transition-colors duration-300 hover:bg-white"
              >
                SHOP COLLECTION
                <ArrowRight
                  size={14}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </Link>

              <Link
                href="#MuskCrave-story"
                className="inline-flex items-center rounded-full border border-white/50 px-7 py-3.5 text-[10px] font-semibold tracking-[0.2em] text-white transition-colors duration-300 hover:border-white hover:bg-white/10"
              >
                OUR STORY
              </Link>
            </motion.div>
          </motion.div>
        </div>

        <motion.a
          href="#collections"
          aria-label="Scroll to collections"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.8 }}
          className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[9px] tracking-[0.35em] text-white/70 transition-colors hover:text-white md:flex"
        >
          SCROLL
          <span className="relative h-10 w-px overflow-hidden bg-white/25">
            <span className="scroll-cue absolute left-0 top-0 h-4 w-px bg-white" />
          </span>
        </motion.a>
      </section>

      {/* ───────────── Perks strip ───────────── */}
      <section className="border-b border-[#e3d8c7] bg-[#FFFCF7]">
        <Stagger
          stagger={0.07}
          className="mx-auto grid max-w-[1400px] grid-cols-2 divide-[#ece3d5] md:grid-cols-4 md:divide-x"
        >
          {perks.map(({ icon: Icon, title, text }, index) => (
            <StaggerItem
              key={title}
              className={`flex items-center gap-3 px-4 py-5 sm:gap-4 sm:px-8 sm:py-7 ${
                index < 2 ? "border-b border-[#ece3d5] md:border-b-0" : ""
              } ${index % 2 === 0 ? "border-r border-[#ece3d5] md:border-r-0" : ""}`}
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f3eadc] text-[#8C6D4B] sm:h-11 sm:w-11">
                <Icon size={18} strokeWidth={1.5} />
              </span>
              <span>
                <span className="block text-[11px] font-semibold tracking-[0.08em] text-[#42382E] sm:text-xs">
                  {title}
                </span>
                <span className="mt-0.5 block text-[11px] text-[#8a7f72] sm:text-xs">
                  {text}
                </span>
              </span>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* ───────────── Categories (bento) ───────────── */}
      <section
        id="collections"
        className="px-4 py-16 sm:px-8 sm:py-24 md:px-12 lg:px-16"
      >
        <div className="mx-auto max-w-[1400px]">
          <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-4 sm:mb-14">
            <div>
              <p className="text-[10px] tracking-[0.4em] text-[#8C6D4B]">
                EXPLORE MUSKCRAVE
              </p>
              <h2 className="mt-3 font-serif text-4xl font-medium text-[#42382E] sm:text-5xl lg:text-6xl">
                Shop by <em className="font-normal text-[#8C6D4B]">category</em>
              </h2>
            </div>
            <p className="max-w-xs text-sm leading-7 text-[#81786d]">
              Thoughtfully chosen essentials for a more beautiful and
              comfortable home.
            </p>
          </Reveal>

          <Stagger className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-6">
            {categories.map((category) => (
              <StaggerItem key={category.name} className={category.layout}>
                <Link
                  href={category.href}
                  className="group relative block h-full w-full overflow-hidden rounded-2xl bg-[#e8dfd1]"
                >
                  <Image
                    src={category.image}
                    alt={`${category.name} by MuskCrave`}
                    fill
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.07]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1d1915]/80 via-[#1d1915]/15 to-transparent transition-opacity duration-500 group-hover:opacity-90" />

                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 sm:p-6">
                    <div className="min-w-0 text-white">
                      <p className="text-[9px] uppercase tracking-[0.25em] text-[#ecd3a8] sm:text-[10px]">
                        {category.subtitle}
                      </p>
                      <h3 className="mt-1.5 font-serif text-xl font-medium leading-tight sm:text-3xl">
                        {category.name}
                      </h3>
                    </div>
                    <span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/15 text-white ring-1 ring-white/30 backdrop-blur-sm transition-all duration-500 group-hover:rotate-45 group-hover:bg-white group-hover:text-[#2a251f] sm:flex">
                      <ArrowUpRight size={18} strokeWidth={1.6} />
                    </span>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* ───────────── Marquee ───────────── */}
      <div
        aria-hidden="true"
        className="overflow-hidden border-y border-[#e3d8c7] bg-[#42382E] py-5 text-[#f5ead8] sm:py-7"
      >
        <div className="marquee-track flex w-max">
          {[0, 1].map((group) => (
            <div key={group} className="flex shrink-0 items-center">
              {marqueeWords.map((word) => (
                <span
                  key={`${group}-${word}`}
                  className="flex items-center gap-8 px-4 font-serif text-3xl italic sm:gap-12 sm:px-6 sm:text-5xl"
                >
                  {word}
                  <Sparkles size={18} strokeWidth={1.4} className="text-[#c4a989]" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ───────────── New arrivals ───────────── */}
      <section
        id="new-arrivals"
        className="bg-[#FFFCF7] px-4 py-16 sm:px-8 sm:py-24 md:px-12 lg:px-16"
      >
        <div className="mx-auto max-w-[1400px]">
          <Reveal className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[10px] tracking-[0.35em] text-[#8C6D4B]">
                FRESH FROM MUSKCRAVE
              </p>
              <h2 className="mt-3 font-serif text-4xl font-medium text-[#42382E] sm:text-5xl lg:text-6xl">
                New <em className="font-normal text-[#8C6D4B]">arrivals</em>
              </h2>
            </div>

            <Link
              href="/bedsheet"
              className="group inline-flex items-center gap-2 border-b border-[#42382E]/40 pb-1 text-[10px] font-semibold tracking-[0.2em] text-[#42382E] transition-colors hover:border-[#8C6D4B] hover:text-[#8C6D4B]"
            >
              VIEW ALL
              <ArrowRight
                size={12}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
          </Reveal>

          {arrivalsLoading ? (
            <ProductCardSkeleton
              count={4}
              className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4"
            />
          ) : newArrivals.length === 0 ? (
            <p className="py-12 text-center text-sm text-[#81786d]">
              New collections coming soon.
            </p>
          ) : (
            <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {newArrivals.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ───────────── Promise ───────────── */}
      <section className="border-t border-[#DED2C1] bg-[#EDE3D5] px-5 py-20 sm:px-8 sm:py-28 md:px-12">
        <div className="mx-auto max-w-7xl">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="text-[10px] tracking-[0.4em] text-[#8C6D4B]">
              THE MUSKCRAVE PROMISE
            </p>

            <h2 className="mt-4 font-serif text-4xl font-medium text-[#42382E] sm:text-5xl lg:text-6xl">
              Made for <em className="font-normal text-[#8C6D4B]">everyday</em> luxury
            </h2>

            <p className="mt-6 text-sm leading-8 text-[#746657]">
              Thoughtfully selected textiles that bring softness, comfort and
              timeless elegance to your home.
            </p>
          </Reveal>

          <Stagger
            stagger={0.12}
            className="mt-12 grid gap-4 sm:mt-16 md:grid-cols-3 md:gap-6"
          >
            {[
              {
                number: "01",
                title: "Premium Quality",
                description:
                  "Carefully selected fabrics designed for softness, comfort and everyday living.",
              },
              {
                number: "02",
                title: "Timeless Design",
                description:
                  "Elegant patterns and refined textures created to complement your home beautifully.",
              },
              {
                number: "03",
                title: "Made With Care",
                description:
                  "Every textile is thoughtfully chosen with attention to comfort, detail and lasting appeal.",
              },
            ].map((item) => (
              <StaggerItem
                key={item.number}
                className="group rounded-2xl border border-[#d9c9b3] bg-[#f5ede1]/70 px-7 py-9 transition-[transform,box-shadow,background-color] duration-500 hover:-translate-y-1 hover:bg-[#FFFCF7] hover:shadow-[0_24px_50px_-24px_rgba(66,56,46,0.35)] sm:px-9 sm:py-11"
              >
                <div className="font-serif text-5xl font-light italic text-[#c4a989] transition-colors duration-500 group-hover:text-[#8C6D4B]">
                  {item.number}
                </div>

                <h3 className="mt-6 font-serif text-2xl font-medium text-[#42382E]">
                  {item.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-[#746657]">
                  {item.description}
                </p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* ───────────── Story ───────────── */}
      <section
        id="MuskCrave-story"
        className="border-t border-[#DED2C1] bg-[#F0E6D8]"
      >
        <div className="grid md:grid-cols-2">
          <div
            ref={storyRef}
            className="relative min-h-[420px] overflow-hidden sm:min-h-[520px] md:min-h-[640px]"
          >
            <motion.div
              style={{ y: storyImageY }}
              className="absolute inset-x-0 -top-[8%] h-[116%] will-change-transform"
            >
              <Image
                src="/MuskCrave-luxury-bedroom-hero.webp"
                alt="Bedroom styled with MuskCrave bedsheets and comforter"
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover object-center"
              />
            </motion.div>

            <div className="absolute inset-0 bg-[#42382E]/25" />
            <div className="absolute inset-6 rounded-xl border border-white/50 sm:inset-10" />

            <div className="absolute inset-0 flex items-center justify-center">
              <Reveal className="text-center text-white">
                <p className="font-serif text-5xl font-medium tracking-[0.12em] sm:text-7xl md:text-6xl lg:text-7xl xl:text-8xl">
                  MuskCrave
                </p>

                <div className="mx-auto mt-5 h-px w-12 bg-white/80" />

                <p className="mt-5 text-[9px] tracking-[0.4em]">
                  THE ART OF TEXTILES
                </p>
              </Reveal>
            </div>
          </div>

          <div className="flex items-center px-6 py-16 sm:px-10 md:px-14 lg:px-20">
            <Reveal className="max-w-xl" delay={0.1}>
              <p className="text-[10px] tracking-[0.4em] text-[#8C6D4B]">
                THE MUSKCRAVE STORY
              </p>

              <h2 className="mt-5 font-serif text-4xl font-medium leading-[1.05] text-[#42382E] sm:text-5xl lg:text-6xl">
                Crafted for
                <br />
                <em className="font-normal text-[#8C6D4B]">beautiful living.</em>
              </h2>

              <div className="mt-7 h-px w-14 bg-[#C4A989]" />

              <p className="mt-7 text-sm leading-8 text-[#746657]">
                At MuskCrave, we believe that everyday comfort can be beautifully
                designed. Our collection brings together thoughtfully chosen
                textiles, refined textures and timeless designs made for modern
                homes.
              </p>

              <p className="mt-5 text-sm leading-8 text-[#746657]">
                From quiet mornings to restful nights, every piece is selected
                to bring warmth, softness and effortless elegance into your
                space.
              </p>

              <Link
                href="#collections"
                className="group mt-9 inline-flex items-center gap-2.5 rounded-full bg-[#42382E] px-7 py-3.5 text-[10px] font-semibold tracking-[0.2em] text-[#f5ead8] transition-colors duration-300 hover:bg-[#8C6D4B]"
              >
                DISCOVER OUR COLLECTION
                <ArrowRight
                  size={13}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#494438] bg-[#42382E] text-[#F5F0E7]">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-16 md:px-12">
          <div className="grid gap-10 sm:gap-12 md:grid-cols-4">
            <div className="md:col-span-2">
              <Link
                href="/"
                className="inline-block font-serif text-4xl font-medium tracking-[0.12em] transition duration-300 hover:opacity-70"
              >
                MuskCrave
              </Link>

              <p className="mt-2 text-[8px] tracking-[0.4em] text-[#D9C6AD]">
                THE ART OF TEXTILES
              </p>

              <p className="mt-6 max-w-md text-sm leading-7 text-[#ded8cc]">
                Thoughtfully selected home textiles designed to bring comfort,
                softness and timeless elegance into everyday living.
              </p>
            </div>

            <div>
              <p className="text-[9px] tracking-[0.3em] text-[#D9C6AD]">
                EXPLORE
              </p>

              <div className="mt-5 space-y-3 text-sm text-[#e0ddd5]">
                <Link href="/" className="block transition hover:translate-x-1 duration-300 hover:text-white">
                  Home
                </Link>
                <Link href="/bedsheet" className="block transition hover:translate-x-1 duration-300 hover:text-white">
                  Bedsheets
                </Link>
                <Link href="/pillow-covers" className="block transition hover:translate-x-1 duration-300 hover:text-white">
                  Pillow Covers
                </Link>
                <Link href="/comforter" className="block transition hover:translate-x-1 duration-300 hover:text-white">
                  Plain Comforter
                </Link>
                <Link href="/ac-comforter-set" className="block transition hover:translate-x-1 duration-300 hover:text-white">
                  AC Comforter Set
                </Link>
                <Link href="/duvet-cover" className="block transition hover:translate-x-1 duration-300 hover:text-white">
                  Duvet Cover
                </Link>
                <Link href="/#collections" className="block transition hover:translate-x-1 duration-300 hover:text-white">
                  Collections
                </Link>
              </div>
            </div>

            <div>
              <p className="text-[9px] tracking-[0.3em] text-[#D9C6AD]">
                CONTACT US
              </p>

              <div className="mt-5 space-y-4 text-sm text-[#e0ddd5]">
                <a
                  href="https://wa.me/919306674303"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 transition hover:translate-x-1 duration-300 hover:text-[#c6a36b]"
                >
                  <Phone size={14} strokeWidth={1.6} className="shrink-0 text-[#D9C6AD]" />
                  <span>+91 93066 74303</span>
                </a>

                <a
                  href="mailto:MuskCrave@gmail.com"
                  className="flex items-center gap-3 transition hover:translate-x-1 duration-300 hover:text-[#c6a36b]"
                >
                  <Mail size={14} strokeWidth={1.6} className="shrink-0 text-[#D9C6AD]" />
                  <span>MuskCrave@gmail.com</span>
                </a>

                <p className="flex items-center gap-3">
                  <MapPin size={14} strokeWidth={1.6} className="shrink-0 text-[#D9C6AD]" />
                  <span>Panipat, Haryana, India</span>
                </p>

                <p className="flex items-center gap-3">
                  <BadgeCheck size={14} strokeWidth={1.6} className="shrink-0 text-[#8fb57f]" />
                  <span>GSTIN: 06CLKPK1307D2ZJ</span>
                </p>
              </div>

              <div className="mt-8 border-t border-[#514c40] pt-5">
                <p className="text-[9px] tracking-[0.3em] text-[#D9C6AD]">
                  CUSTOMER CARE
                </p>

                <div className="mt-4 space-y-3 text-sm text-[#e0ddd5]">
                  <Link
                    href="/shipping-policy"
                    className="block transition hover:translate-x-1 duration-300 hover:text-white"
                  >
                    Shipping Information
                  </Link>

                  <Link
                    href="/return-refund-policy"
                    className="block transition hover:translate-x-1 duration-300 hover:text-white"
                  >
                    Returns & Refunds
                  </Link>

                  <Link
                    href="/privacy-policy"
                    className="block transition hover:translate-x-1 duration-300 hover:text-white"
                  >
                    Privacy Policy
                  </Link>

                  <Link
                    href="/terms-and-conditions"
                    className="block transition hover:translate-x-1 duration-300 hover:text-white"
                  >
                    Terms & Conditions
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 border-t border-[#514c40] pt-6 text-center sm:mt-14">
            <p className="text-[8px] tracking-[0.2em] text-[#D9C6AD] sm:text-[9px]">
              © 2026 MuskCrave. ALL RIGHTS RESERVED.
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}
