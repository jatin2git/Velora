"use client";

import React, { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import Header from "../Components/Header";
import { supabase } from "../lib/supabase";

type AuthTab = "mobile" | "email";
type AccountTab = "orders" | "address";

interface OrderRecord {
  id: string | number;
  order_id?: string;
  created_at?: string;
  customer_name?: string;
  first_name?: string;
  last_name?: string;
  mobile?: string;
  customer_mobile?: string;
  email?: string;
  customer_email?: string;
  address?: string;
  customer_address?: string;
  city?: string;
  customer_city?: string;
  state?: string;
  customer_state?: string;
  pin?: string;
  pincode?: string;
  total?: number;
  subtotal?: number;
  shipping?: number;
  payment_method?: string;
  status?: string;
  items?: any[];
}

export default function AccountPage() {
  // Login UI States
  const [authTab, setAuthTab] = useState<AuthTab>("mobile");
  const [isSignUp, setIsSignUp] = useState(false);

  const [mobileInput, setMobileInput] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [fullNameInput, setFullNameInput] = useState("");

  // Authenticated Session States
  const [loggedInUser, setLoggedInUser] = useState<{
    name: string;
    mobile?: string;
    email?: string;
  } | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [activeAccountTab, setActiveAccountTab] =
    useState<AccountTab>("orders");

  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Fetch Orders from Supabase by Mobile or Email
  const fetchCustomerOrders = async (mobile?: string, email?: string) => {
    try {
      let query = supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });

      if (mobile && email && !email.endsWith("@muskcrave.in")) {
        query = query.or(
          `mobile.eq.${mobile},customer_mobile.eq.${mobile},email.eq.${email},customer_email.eq.${email}`
        );
      } else if (mobile) {
        query = query.or(`mobile.eq.${mobile},customer_mobile.eq.${mobile}`);
      } else if (email) {
        query = query.or(`email.eq.${email},customer_email.eq.${email}`);
      } else {
        setOrders([]);
        return [];
      }

      const { data, error: fetchErr } = await query;
      if (!fetchErr && Array.isArray(data)) {
        setOrders(data);
        return data;
      }
    } catch (err) {
      console.error("Error fetching orders:", err);
    }
    return [];
  };

  // Restore session on page load (Supabase Auth or Saved Mobile Session)
  useEffect(() => {
    let cancelled = false;

    async function initSession() {
      try {
        // 1. Check Supabase Auth session
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (session?.user && !cancelled) {
          const userEmail = session.user.email || "";
          const userName =
            session.user.user_metadata?.full_name ||
            userEmail.split("@")[0] ||
            "MuskCrave Member";

          const fetched = await fetchCustomerOrders(undefined, userEmail);
          const latestOrder = fetched[0];
          const resolvedName =
            latestOrder?.customer_name ||
            [latestOrder?.first_name, latestOrder?.last_name]
              .filter(Boolean)
              .join(" ") ||
            userName;

          setLoggedInUser({
            name: resolvedName,
            email: userEmail,
            mobile: latestOrder?.mobile || latestOrder?.customer_mobile || "",
          });
          setInitializing(false);
          return;
        }

        // 2. Check saved Mobile Login in localStorage
        const savedMobile =
          typeof window !== "undefined"
            ? localStorage.getItem("muskcrave_member_mobile")
            : null;

        if (savedMobile && /^[6-9][0-9]{9}$/.test(savedMobile) && !cancelled) {
          const fetched = await fetchCustomerOrders(savedMobile, undefined);
          const latestOrder = fetched[0];
          const resolvedName =
            latestOrder?.customer_name ||
            [latestOrder?.first_name, latestOrder?.last_name]
              .filter(Boolean)
              .join(" ") ||
            "MuskCrave Member";

          setLoggedInUser({
            name: resolvedName,
            mobile: savedMobile,
            email:
              latestOrder?.email &&
              !String(latestOrder.email).endsWith("@muskcrave.in")
                ? latestOrder.email
                : "",
          });
        }
      } finally {
        if (!cancelled) setInitializing(false);
      }
    }

    initSession();
    return () => {
      cancelled = true;
    };
  }, []);

  // Handler 1: Instant Mobile Login (No OTP)
  const handleMobileLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!/^[6-9][0-9]{9}$/.test(mobileInput)) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    setLoading(true);
    try {
      const fetched = await fetchCustomerOrders(mobileInput, undefined);
      const latestOrder = fetched[0];

      const resolvedName =
        latestOrder?.customer_name ||
        [latestOrder?.first_name, latestOrder?.last_name]
          .filter(Boolean)
          .join(" ") ||
        "MuskCrave Member";

      if (typeof window !== "undefined") {
        localStorage.setItem("muskcrave_member_mobile", mobileInput);
      }

      setLoggedInUser({
        name: resolvedName,
        mobile: mobileInput,
        email:
          latestOrder?.email &&
          !String(latestOrder.email).endsWith("@muskcrave.in")
            ? latestOrder.email
            : "",
      });
    } catch {
      setError("Unable to load account right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Handler 2: Email & Password Login / Sign Up (Supabase Auth)
  const handleEmailAuth = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (passwordInput.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      if (isSignUp) {
        const { data, error: signUpErr } = await supabase.auth.signUp({
          email: emailInput.trim(),
          password: passwordInput,
          options: {
            data: {
              full_name: fullNameInput.trim() || "MuskCrave Member",
            },
          },
        });

        if (signUpErr) {
          setError(signUpErr.message);
          setLoading(false);
          return;
        }

        if (data.session) {
          const fetched = await fetchCustomerOrders(
            undefined,
            emailInput.trim()
          );
          setLoggedInUser({
            name: fullNameInput.trim() || "MuskCrave Member",
            email: emailInput.trim(),
            mobile: fetched[0]?.mobile || "",
          });
        } else {
          setSuccessMsg(
            "Account created! Please check your email inbox to confirm, or sign in."
          );
          setIsSignUp(false);
        }
      } else {
        const { data, error: signInErr } =
          await supabase.auth.signInWithPassword({
            email: emailInput.trim(),
            password: passwordInput,
          });

        if (signInErr) {
          setError(signInErr.message);
          setLoading(false);
          return;
        }

        const userEmail = data.user?.email || emailInput.trim();
        const fetched = await fetchCustomerOrders(undefined, userEmail);
        const latestOrder = fetched[0];
        const resolvedName =
          latestOrder?.customer_name ||
          [latestOrder?.first_name, latestOrder?.last_name]
            .filter(Boolean)
            .join(" ") ||
          data.user?.user_metadata?.full_name ||
          userEmail.split("@")[0];

        setLoggedInUser({
          name: resolvedName,
          email: userEmail,
          mobile: latestOrder?.mobile || "",
        });
      }
    } catch {
      setError("Authentication failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Sign Out Handler
  const handleSignOut = async () => {
    await supabase.auth.signOut();
    if (typeof window !== "undefined") {
      localStorage.removeItem("muskcrave_member_mobile");
    }
    setLoggedInUser(null);
    setOrders([]);
    setMobileInput("");
    setPasswordInput("");
    setError("");
  };

  // Helper: Get Order Step Index for Progress Bar
  const getOrderStepIndex = (status?: string) => {
    const s = String(status || "").toLowerCase();
    if (s.includes("deliver")) return 3;
    if (s.includes("ship") || s.includes("dispatch") || s.includes("transit"))
      return 2;
    if (s.includes("pack") || s.includes("process")) return 1;
    return 0;
  };

  // Loading Skeleton
  if (initializing) {
    return (
      <main className="min-h-screen bg-[#FAF8F5] text-[#1C1B18]">
        <Header />
        <div className="mx-auto max-w-6xl px-4 py-16 grid md:grid-cols-2 gap-8">
          <div className="aspect-[4/3] rounded-2xl bg-stone-200/70 animate-pulse" />
          <div className="space-y-4 py-6">
            <div className="h-4 w-32 bg-stone-200 rounded-full animate-pulse" />
            <div className="h-8 w-64 bg-stone-200 rounded-full animate-pulse" />
            <div className="h-12 w-full bg-stone-200 rounded-full animate-pulse mt-6" />
            <div className="h-12 w-full bg-stone-200 rounded-full animate-pulse" />
          </div>
        </div>
      </main>
    );
  }

  // =========================================================================
  // VIEW 1: SPLIT-SCREEN LUXURY LOGIN (NO OTP)
  // =========================================================================
  if (!loggedInUser) {
    return (
      <main className="min-h-screen bg-[#FAF8F5] text-[#1C1B18] flex flex-col">
        <Header />

        <section className="flex-1 flex items-center justify-center px-4 sm:px-8 py-8 lg:py-12">
          <div className="w-full max-w-5xl rounded-3xl border border-[#E5E0D6] bg-white overflow-hidden shadow-xs grid grid-cols-1 lg:grid-cols-12 transition-all duration-500">
            {/* LEFT SIDE: EDITORIAL BEDROOM PHOTO & STORY */}
            <div className="lg:col-span-6 relative min-h-[260px] sm:min-h-[340px] lg:min-h-[580px] bg-[#EAE4DA]">
              <img
                src="/MuskCrave-luxury-bedroom-hero.webp"
                alt="MuskCrave Handloom Bedroom"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-black/15" />

              <div className="relative h-full p-7 sm:p-10 flex flex-col justify-between text-white">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.3em] uppercase text-white/85">
                    MUSKCRAVE · PANIPAT
                  </p>
                  <h2 className="mt-3 font-serif text-3xl sm:text-4xl leading-tight">
                    The Art of
                    <br />
                    Textiles
                  </h2>
                </div>

                <p className="text-xs sm:text-sm text-white/90 max-w-xs leading-relaxed">
                  Handcrafted comfort, woven for everyday living. Access your
                  orders, saved addresses, and Panipat dispatch updates.
                </p>
              </div>
            </div>

            {/* RIGHT SIDE: SMOOTH TABBED LOGIN CARD */}
            <div className="lg:col-span-6 p-6 sm:p-10 lg:p-12 flex flex-col justify-center bg-[#FCFBF9]">
              <div className="max-w-sm mx-auto w-full space-y-6">
                <div className="text-center space-y-1.5">
                  <p className="font-serif text-2xl tracking-[0.14em] text-[#1C1B18]">
                    MuskCrave
                  </p>
                  <h1 className="text-sm font-bold tracking-[0.22em] uppercase text-[#1C1B18] pt-1">
                    Welcome to MuskCrave
                  </h1>
                  <p className="text-xs text-stone-500">
                    Sign in to view orders, track shipping, and access saved
                    addresses.
                  </p>
                </div>

                {/* Smooth Mode Switcher Tabs */}
                <div className="grid grid-cols-2 border-b border-stone-200">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthTab("mobile");
                      setError("");
                      setSuccessMsg("");
                    }}
                    className={`pb-3 text-xs font-bold tracking-[0.14em] uppercase transition-all border-b-2 ${
                      authTab === "mobile"
                        ? "border-[#1C1B18] text-[#1C1B18]"
                        : "border-transparent text-stone-400 hover:text-stone-700"
                    }`}
                  >
                    Mobile Login
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setAuthTab("email");
                      setError("");
                      setSuccessMsg("");
                    }}
                    className={`pb-3 text-xs font-bold tracking-[0.14em] uppercase transition-all border-b-2 ${
                      authTab === "email"
                        ? "border-[#1C1B18] text-[#1C1B18]"
                        : "border-transparent text-stone-400 hover:text-stone-700"
                    }`}
                  >
                    Email &amp; Password
                  </button>
                </div>

                {/* TAB 1: INSTANT MOBILE NUMBER LOGIN (NO OTP) */}
                {authTab === "mobile" && (
                  <form
                    onSubmit={handleMobileLogin}
                    className="space-y-4 transition-all duration-300"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-bold text-[#1C1B18]">
                          Enter Mobile Number*
                        </label>
                        <span className="text-[10px] font-semibold bg-[#E8F5EC] text-[#1C6E32] px-2 py-0.5 rounded-full">
                          Instant Access · No OTP
                        </span>
                      </div>

                      <div className="flex items-center rounded-full border border-stone-300 focus-within:border-[#1C1B18] bg-white px-4 py-3 transition">
                        <span className="text-xs font-bold text-[#1C1B18] pr-3 border-r border-stone-200">
                          🇮🇳 +91
                        </span>
                        <input
                          type="tel"
                          maxLength={10}
                          value={mobileInput}
                          onChange={(e) => {
                            setMobileInput(e.target.value.replace(/\D/g, ""));
                            setError("");
                          }}
                          placeholder="10-digit mobile number"
                          className="flex-1 pl-3 text-sm outline-none bg-transparent"
                        />
                      </div>
                      <p className="mt-2 text-[11px] text-stone-500">
                        Use the mobile number entered during checkout to load
                        your orders automatically.
                      </p>
                    </div>

                    {error && (
                      <p className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2 text-xs text-red-700">
                        {error}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full rounded-full bg-[#1C1B18] hover:bg-stone-800 py-3.5 text-xs font-bold tracking-[0.18em] uppercase text-white transition-all duration-300 disabled:opacity-50"
                    >
                      {loading ? "Loading Account..." : "Continue to My Account"}
                    </button>
                  </form>
                )}

                {/* TAB 2: EMAIL & PASSWORD (SUPABASE AUTH) */}
                {authTab === "email" && (
                  <form
                    onSubmit={handleEmailAuth}
                    className="space-y-3.5 transition-all duration-300"
                  >
                    {isSignUp && (
                      <div>
                        <label className="block text-xs font-bold text-[#1C1B18] mb-1">
                          Full Name
                        </label>
                        <input
                          type="text"
                          value={fullNameInput}
                          onChange={(e) => setFullNameInput(e.target.value)}
                          placeholder="Enter your full name"
                          className="w-full rounded-full border border-stone-300 focus:border-[#1C1B18] bg-white px-4 py-2.5 text-sm outline-none transition"
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-bold text-[#1C1B18] mb-1">
                        Email Address*
                      </label>
                      <input
                        type="email"
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        placeholder="Enter your email"
                        className="w-full rounded-full border border-stone-300 focus:border-[#1C1B18] bg-white px-4 py-2.5 text-sm outline-none transition"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#1C1B18] mb-1">
                        Password*
                      </label>
                      <input
                        type="password"
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        placeholder="Minimum 6 characters"
                        className="w-full rounded-full border border-stone-300 focus:border-[#1C1B18] bg-white px-4 py-2.5 text-sm outline-none transition"
                      />
                    </div>

                    {error && (
                      <p className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2 text-xs text-red-700">
                        {error}
                      </p>
                    )}

                    {successMsg && (
                      <p className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-xs text-emerald-800">
                        {successMsg}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full rounded-full bg-[#1C1B18] hover:bg-stone-800 py-3.5 text-xs font-bold tracking-[0.18em] uppercase text-white transition-all duration-300 disabled:opacity-50"
                    >
                      {loading
                        ? "Please wait..."
                        : isSignUp
                        ? "Create Account"
                        : "Sign In"}
                    </button>

                    <p className="text-center text-xs text-stone-500 pt-1">
                      {isSignUp
                        ? "Already have an account?"
                        : "New to MuskCrave?"}{" "}
                      <button
                        type="button"
                        onClick={() => {
                          setIsSignUp(!isSignUp);
                          setError("");
                          setSuccessMsg("");
                        }}
                        className="font-bold text-[#1C1B18] underline"
                      >
                        {isSignUp ? "Sign In" : "Create Account"}
                      </button>
                    </p>
                  </form>
                )}

                {/* Bottom Trust Footer */}
                <div className="pt-3 border-t border-stone-200/80 flex flex-wrap items-center justify-center gap-4 text-[11px] text-stone-500">
                  <span>✓ Direct Panipat Loom Craft</span>
                  <span>✓ Easy 7-Day Returns</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    );
  }

  // =========================================================================
  // VIEW 2: MY ACCOUNT DASHBOARD (ORDER HISTORY + LIVE TRACKING + ADDRESS)
  // =========================================================================
  const latestSavedOrder = orders[0];

  return (
    <main className="min-h-screen bg-[#FAF8F5] text-[#1C1B18]">
      <Header />

      <section className="mx-auto max-w-6xl px-4 sm:px-8 py-8 lg:py-12">
        {/* Top Dashboard Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E5E0D6]">
          <div>
            <p className="text-[10px] font-bold tracking-[0.28em] uppercase text-[#a17a43]">
              MUSKCRAVE MEMBER
            </p>
            <h1 className="mt-1 font-serif text-3xl sm:text-4xl text-[#1C1B18]">
              My Account
            </h1>
          </div>

          <div className="flex items-center gap-2 bg-white border border-[#E5E0D6] p-1 rounded-full self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setActiveAccountTab("orders")}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition ${
                activeAccountTab === "orders"
                  ? "bg-[#1C1B18] text-white"
                  : "text-stone-600 hover:text-black"
              }`}
            >
              Order History ({orders.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveAccountTab("address")}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition ${
                activeAccountTab === "address"
                  ? "bg-[#1C1B18] text-white"
                  : "text-stone-600 hover:text-black"
              }`}
            >
              Saved Address
            </button>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN: MEMBER PROFILE CARD */}
          <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-24">
            <div className="rounded-2xl border border-[#E5E0D6] bg-white p-6 space-y-4">
              <div>
                <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-stone-400">
                  WELCOME BACK
                </p>
                <h2 className="mt-1 font-serif text-2xl text-[#1C1B18]">
                  {loggedInUser.name}
                </h2>
                <div className="mt-2 space-y-1 text-xs text-stone-600">
                  {loggedInUser.mobile && (
                    <p>Mobile: +91 {loggedInUser.mobile}</p>
                  )}
                  {loggedInUser.email && <p>Email: {loggedInUser.email}</p>}
                </div>
              </div>

              {latestSavedOrder && (
                <div className="pt-4 border-t border-stone-100 space-y-1.5 text-xs">
                  <p className="text-[10px] font-bold tracking-[0.18em] uppercase text-stone-400">
                    SAVED DELIVERY ADDRESS
                  </p>
                  <p className="text-stone-700 leading-relaxed">
                    {[
                      latestSavedOrder.address ||
                        latestSavedOrder.customer_address,
                      latestSavedOrder.city || latestSavedOrder.customer_city,
                      latestSavedOrder.state || latestSavedOrder.customer_state,
                      latestSavedOrder.pin || latestSavedOrder.pincode,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                </div>
              )}

              <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
                <Link
                  href="/bedsheet"
                  className="text-xs font-bold text-[#1C1B18] underline"
                >
                  Explore Store →
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="text-xs font-semibold text-red-600 hover:underline"
                >
                  Sign Out
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E5E0D6] bg-[#F5F1EA] p-4 text-xs text-stone-700">
              <p className="font-bold text-[#1C1B18]">Panipat Direct Craft</p>
              <p className="mt-1 text-[11px] text-stone-600 leading-relaxed">
                Need help with an order? Reach out on WhatsApp or our Contact
                page with your Order ID.
              </p>
            </div>
          </aside>

          {/* RIGHT COLUMN: RECENT ORDERS OR ADDRESS DETAILS */}
          <div className="lg:col-span-8 space-y-5">
            {activeAccountTab === "orders" ? (
              orders.length === 0 ? (
                <div className="rounded-2xl border border-[#E5E0D6] bg-white p-12 text-center space-y-4">
                  <p className="font-serif text-2xl text-[#1C1B18]">
                    No Orders Found Yet
                  </p>
                  <p className="text-xs text-stone-500 max-w-md mx-auto">
                    We couldn&apos;t find any previous orders linked to this
                    account. Explore our latest handloom bedsheets and AC
                    comforter sets.
                  </p>
                  <Link
                    href="/bedsheet"
                    className="inline-block rounded-full bg-[#1C1B18] px-7 py-3 text-xs font-bold tracking-[0.18em] uppercase text-white hover:bg-stone-800 transition"
                  >
                    Shop Collection
                  </Link>
                </div>
              ) : (
                orders.map((order) => {
                  const displayOrderId = order.order_id || order.id;
                  const orderDate = order.created_at
                    ? new Date(order.created_at).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })
                    : "Recent Order";
                  const stepIdx = getOrderStepIndex(order.status);
                  const steps = [
                    "Order Confirmed",
                    "Packed (Panipat)",
                    "Dispatched",
                    "Delivered",
                  ];

                  return (
                    <div
                      key={String(displayOrderId)}
                      className="rounded-2xl border border-[#E5E0D6] bg-white p-5 sm:p-6 space-y-5 shadow-2xs"
                    >
                      {/* Order Header */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-100">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-bold text-sm text-[#1C1B18]">
                            Order #{displayOrderId}
                          </span>
                          <span className="text-stone-400">•</span>
                          <span className="text-stone-500">{orderDate}</span>
                          {order.total !== undefined && (
                            <>
                              <span className="text-stone-400">•</span>
                              <span className="font-bold text-[#1C1B18]">
                                ₹{Number(order.total).toLocaleString("en-IN")}
                              </span>
                            </>
                          )}
                        </div>

                        <span className="rounded-full bg-[#E8F5EC] text-[#1C6E32] text-[11px] font-bold px-3 py-0.5">
                          {order.status || order.payment_method || "Confirmed"}
                        </span>
                      </div>

                      {/* Order Items Preview (if items array exists) */}
                      {Array.isArray(order.items) && order.items.length > 0 && (
                        <div className="space-y-3">
                          {order.items.map((item: any, i: number) => (
                            <div key={i} className="flex items-center gap-3.5">
                              <img
                                src={
                                  item.image ||
                                  item.product?.image ||
                                  "/MuskCrave-luxury-bedroom-hero.webp"
                                }
                                alt={item.name || item.product?.name || "Item"}
                                className="w-14 h-14 rounded-xl object-cover bg-[#EFECE6] shrink-0"
                              />
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-[#1C1B18] line-clamp-1">
                                  {item.name || item.product?.name}
                                </p>
                                <p className="text-xs text-stone-500">
                                  {item.selectedSet?.name ||
                                    item.set_name ||
                                    "Standard"}{" "}
                                  · Qty: {item.quantity || 1}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* 4-Step Visual Progress Tracker */}
                      <div className="pt-2">
                        <div className="grid grid-cols-4 gap-1 text-center">
                          {steps.map((label, idx) => {
                            const done = idx <= stepIdx;
                            return (
                              <div
                                key={label}
                                className="flex flex-col items-center gap-1.5"
                              >
                                <span
                                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                                    done
                                      ? "bg-[#245C36] text-white"
                                      : "border border-stone-300 bg-white text-stone-400"
                                  }`}
                                >
                                  {done ? "✓" : idx + 1}
                                </span>
                                <span
                                  className={`text-[10px] sm:text-[11px] leading-tight ${
                                    done
                                      ? "font-semibold text-[#1C1B18]"
                                      : "text-stone-400"
                                  }`}
                                >
                                  {label}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Bottom Actions */}
                      <div className="pt-3 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                        <Link
                          href={`/order-success?orderId=${displayOrderId}`}
                          className="rounded-full border border-[#1C1B18] px-4 py-1.5 font-semibold text-[#1C1B18] hover:bg-[#1C1B18] hover:text-white transition"
                        >
                          View Receipt
                        </Link>
                        <Link
                          href="/contact"
                          className="text-stone-500 hover:text-black underline"
                        >
                          Need Help?
                        </Link>
                      </div>
                    </div>
                  );
                })
              )
            ) : (
              /* SAVED ADDRESS TAB */
              <div className="rounded-2xl border border-[#E5E0D6] bg-white p-6 space-y-4">
                <h3 className="text-base font-bold text-[#1C1B18]">
                  Saved Delivery Address
                </h3>
                {latestSavedOrder ? (
                  <div className="rounded-xl border border-stone-200 bg-[#FAF8F5] p-4 space-y-1.5 text-xs">
                    <p className="font-bold text-sm text-[#1C1B18]">
                      {loggedInUser.name}
                    </p>
                    <p className="text-stone-700 leading-relaxed">
                      {[
                        latestSavedOrder.address ||
                          latestSavedOrder.customer_address,
                        latestSavedOrder.city || latestSavedOrder.customer_city,
                        latestSavedOrder.state ||
                          latestSavedOrder.customer_state,
                        latestSavedOrder.pin || latestSavedOrder.pincode,
                      ]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                    {loggedInUser.mobile && (
                      <p className="text-stone-500 pt-1">
                        Phone: +91 {loggedInUser.mobile}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-stone-500">
                    Your delivery address will automatically appear here after
                    your first checkout.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}