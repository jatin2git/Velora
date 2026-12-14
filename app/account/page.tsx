
"use client";

import { useEffect, useState, FormEvent } from "react";
import { supabase } from "../lib/supabase";
import { User } from "@supabase/supabase-js";
import Link from "next/link";

type Profile = {
  full_name: string;
  phone: string;
};

type Mode = "login" | "signup";

export default function AccountPage() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile>({
    full_name: "",
    phone: "",
  });

  const [mode, setMode] = useState<Mode>("login");
  const [loading, setLoading] = useState(true);
  const [myOrders, setMyOrders] = useState<any[]>([]);

  const [ordersLoading, setOrdersLoading] = useState(false);
  const [returnRequests, setReturnRequests] = useState<any[]>([]);
  const [returnReasons, setReturnReasons] = useState<Record<string, string>>({});
  const [returnSubmittingId, setReturnSubmittingId] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const getInitialSession = async () => {
      const { data } = await supabase.auth.getSession();
      setUser(data.session?.user ?? null);
      setLoading(false);
    };

    getInitialSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const fetchMyOrders = async () => {
      if (!user) {
        setMyOrders([]);
        setReturnRequests([]);
        return;
      }

      setOrdersLoading(true);

      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      const { data: requests, error: requestsError } = await supabase
        .from("return_requests")
        .select("id, order_id, reason, status, created_at")
        .eq("user_id", user.id);

      if (requestsError) {
        console.error("Return requests error:", requestsError);
      } else {
        setReturnRequests(requests || []);
      }

      if (error) {
        console.error("My orders loading error:", error.message);
      } else {
        setMyOrders(data || []);
      }

      setOrdersLoading(false);
    };

    fetchMyOrders();
  }, [user]);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return;

      const { data, error } = await supabase
        .from("profiles")
        .select("full_name, phone")
        .eq("id", user.id)
        .maybeSingle();

      if (error) {
        console.error("Profile loading error:", error.message);
        return;
      }

      if (data) {
        setProfile({
          full_name: data.full_name || "",
          phone: data.phone || "",
        });

        setFullName(data.full_name || "");
        setPhone(data.phone || "");
      }
    };

    fetchProfile();
  }, [user]);

  const resetMessages = () => {
    setMessage("");
    setError("");
  };

  const handleReturnRequest = async (order: any) => {
    if (!user) return;

    const reason = returnReasons[String(order.id)]?.trim();

    if (!reason) {
      setError("Please enter a reason for your return.");
      return;
    }

    if (!order.delivered_at) {
      setError("Delivery date is not available for this order.");
      return;
    }

    const deliveredAt = new Date(order.delivered_at).getTime();
    const now = Date.now();
    const sevenDays = 7 * 24 * 60 * 60 * 1000;

    if (now < deliveredAt || now - deliveredAt > sevenDays) {
      setError("The 7-day return window has expired.");
      return;
    }

    resetMessages();
    setReturnSubmittingId(String(order.id));

    const { data, error } = await supabase
      .from("return_requests")
      .insert({
        order_id: order.id,
        user_id: user.id,
        reason,
        status: "Pending",
      })
      .select("id, order_id, reason, status, created_at")
      .single();

    if (error) {
      setError(
        error.code === "23505"
          ? "A return request already exists for this order."
          : "Return request could not be submitted. Please try again."
      );
    } else {
      setReturnRequests((current) => [...current, data]);
      setReturnReasons((current) => ({
        ...current,
        [String(order.id)]: "",
      }));
      setMessage("Your return request has been submitted successfully.");
    }

    setReturnSubmittingId(null);
  };

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    resetMessages();
    setSubmitting(true);

    try {
      const response = await fetch("/api/account", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "login",
          phone,
          password,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.session) {
        setError(result.error || "Login failed. Please try again.");
        setSubmitting(false);
        return;
      }

      const { error: sessionError } = await supabase.auth.setSession({
        access_token: result.session.access_token,
        refresh_token: result.session.refresh_token,
      });

      if (sessionError) {
        setError("Login could not be completed. Please try again.");
      } else {
        setMessage("Welcome back to MuskCrave!");
        setPassword("");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    }

    setSubmitting(false);
  };

  const handleSignup = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    resetMessages();
    setSubmitting(true);

    try {
      const signupResponse = await fetch("/api/account", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "signup",
          fullName,
          phone,
          password,
        }),
      });

      const signupResult = await signupResponse.json();

      if (!signupResponse.ok) {
        setError(signupResult.error || "Account could not be created.");
        setSubmitting(false);
        return;
      }

      const loginResponse = await fetch("/api/account", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "login",
          phone,
          password,
        }),
      });

      const loginResult = await loginResponse.json();

      if (!loginResponse.ok || !loginResult.session) {
        setMessage("Account created successfully. Please sign in.");
        setMode("login");
        setPassword("");
        setSubmitting(false);
        return;
      }

      const { error: sessionError } = await supabase.auth.setSession({
        access_token: loginResult.session.access_token,
        refresh_token: loginResult.session.refresh_token,
      });

      if (sessionError) {
        setMessage("Account created. Please sign in.");
        setMode("login");
        setPassword("");
      } else {
        setMessage("Your MuskCrave account is ready!");
        setPassword("");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    }

    setSubmitting(false);
  };

  const handleProfileUpdate = async (
    e: FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!user) return;

    resetMessages();
    setSubmitting(true);

    const name = fullName.trim();

    if (!name || name.length > 100) {
      setError("Please enter a valid full name.");
      setSubmitting(false);
      return;
    }

    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: name,
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.id);

    if (error) {
      setError(error.message);
    } else {
      setProfile({
        ...profile,
        full_name: name,
      });

      setMessage("Your personal details have been updated.");
    }

    setSubmitting(false);
  };

  const handleLogout = async () => {
    resetMessages();

    const { error } = await supabase.auth.signOut();

    if (error) {
      setError(error.message);
    } else {
      setPassword("");
      setFullName("");
      setPhone("");
      setProfile({
        full_name: "",
        phone: "",
      });
      setMessage("You have been logged out.");
      setMode("login");
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5F0E7] text-[#42382E]">
        <p className="text-sm tracking-widest">LOADING YOUR ACCOUNT...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F5F0E7] text-[#42382E]">
      <header className="border-b border-[#DED2C1] bg-[#FFFCF7] px-5 py-5">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Link
            href="/"
            className="font-serif text-2xl tracking-[0.18em] sm:text-3xl"
          >
            MuskCrave
          </Link>

          <Link
            href="/"
            className="text-xs tracking-wider text-[#8C6D4B] transition hover:text-[#42382E] sm:text-sm"
          >
            CONTINUE SHOPPING
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-5 py-12 sm:py-16">
        <div className="mb-10 text-center">
          <p className="text-[10px] tracking-[0.35em] text-[#8C6D4B]">
            THE ART OF TEXTILES
          </p>

          <h1 className="mt-4 font-serif text-4xl sm:text-5xl">
            {user ? "My Account" : "Welcome to MuskCrave"}
          </h1>

          <p className="mt-3 text-sm text-[#817568]">
            {user
              ? `Welcome back, ${profile.full_name || "Customer"}`
              : "Your personal space for a beautiful shopping experience."}
          </p>
        </div>

        {message && (
          <div className="mx-auto mb-6 max-w-2xl border border-[#C4A989] bg-[#F0E9DD] px-5 py-3 text-sm text-[#66513B]">
            {message}
          </div>
        )}

        {error && (
          <div className="mx-auto mb-6 max-w-2xl border border-red-200 bg-red-50 px-5 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {user ? (
          <div className="grid gap-6 lg:grid-cols-[0.8fr_1.5fr]">
            <div className="space-y-6">
              <div className="border border-[#DED2C1] bg-[#FFFCF7] p-7 sm:p-8">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F0E9DD] font-serif text-2xl text-[#8C6D4B]">
                  {(profile.full_name || "M").charAt(0).toUpperCase()}
                </div>

                <h2 className="mt-5 font-serif text-2xl">
                  {profile.full_name || "MuskCrave Customer"}
                </h2>

                <p className="mt-2 text-sm text-[#817568]">
                  +91 {profile.phone.replace(/^\+91/, "")}
                </p>

                <div className="mt-7 border-t border-[#DED2C1] pt-6">
                  <button
                    onClick={handleLogout}
                    className="w-full border border-[#42382E] px-5 py-3 text-xs tracking-[0.18em] transition hover:bg-[#42382E] hover:text-white"
                  >
                    LOG OUT
                  </button>
                </div>
              </div>

              <div className="border border-[#DED2C1] bg-[#FFFCF7] p-7">
                <p className="text-[10px] tracking-[0.25em] text-[#8C6D4B]">
                  YOUR ACCOUNT
                </p>

                <h3 className="mt-3 font-serif text-2xl">
                  My Orders
                </h3>

                {ordersLoading ? (
                  <p className="mt-3 text-sm text-[#817568]">
                    Loading your orders...
                  </p>
                ) : myOrders.length === 0 ? (
                  <p className="mt-3 text-sm leading-6 text-[#817568]">
                    You have not placed any orders yet.
                  </p>
                ) : (
                  <div className="mt-5 space-y-4">
                    {myOrders.map((order) => {
                      const existingRequest = returnRequests.find(
                        (request) =>
                          Number(request.order_id) === Number(order.id)
                      );

                      const deliveredAt = order.delivered_at
                        ? new Date(order.delivered_at).getTime()
                        : null;

                      const now = Date.now();

                      const returnEligible =
                        order.status === "Delivered" &&
                        deliveredAt !== null &&
                        now >= deliveredAt &&
                        now - deliveredAt <= 7 * 24 * 60 * 60 * 1000;

                      const returnExpired =
                        order.status === "Delivered" &&
                        deliveredAt !== null &&
                        now - deliveredAt > 7 * 24 * 60 * 60 * 1000;

                      return (
                        <div
                          key={order.id}
                          className="border-t border-[#DED2C1] pt-4"
                        >
                          <p className="text-sm font-medium">
                            {order.order_reference || `Order #${order.id}`}
                          </p>

                          <p className="mt-1 text-xs text-[#817568]">
                            {new Date(order.created_at).toLocaleDateString("en-IN")}
                          </p>

                          <div className="mt-2 flex items-center justify-between text-sm">
                            <span>{order.status}</span>
                            <span>
                              ₹{Number(order.total).toLocaleString("en-IN")}
                            </span>
                          </div>

                          {existingRequest ? (
                            <div className="mt-3 border border-[#DED2C1] bg-[#F5F0E7] p-3">
                              <p className="text-xs font-medium">
                                Return Request: {existingRequest.status}
                              </p>
                              <p className="mt-1 text-xs text-[#817568]">
                                Reason: {existingRequest.reason}
                              </p>
                            </div>
                          ) : returnEligible ? (
                            <div className="mt-3 space-y-2">
                              <label className="block text-xs text-[#817568]">
                                Return reason
                              </label>

                              <textarea
                                value={returnReasons[String(order.id)] || ""}
                                onChange={(e) =>
                                  setReturnReasons((current) => ({
                                    ...current,
                                    [String(order.id)]: e.target.value,
                                  }))
                                }
                                rows={3}
                                maxLength={500}
                                placeholder="Please tell us why you want to return this order..."
                                className="w-full resize-none border border-[#DED2C1] bg-[#FFFCF7] px-3 py-2 text-sm outline-none focus:border-[#8C6D4B]"
                              />

                              <button
                                type="button"
                                onClick={() => handleReturnRequest(order)}
                                disabled={returnSubmittingId === String(order.id)}
                                className="w-full bg-[#42382E] px-4 py-3 text-xs tracking-[0.15em] text-white transition hover:bg-[#66513B] disabled:opacity-50"
                              >
                                {returnSubmittingId === String(order.id)
                                  ? "SUBMITTING..."
                                  : "REQUEST RETURN"}
                              </button>
                            </div>
                          ) : returnExpired ? (
                            <p className="mt-3 text-xs text-[#817568]">
                              The 7-day return window has expired.
                            </p>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="border border-[#DED2C1] bg-[#FFFCF7] p-7 sm:p-10">
              <p className="text-[10px] tracking-[0.25em] text-[#8C6D4B]">
                ACCOUNT INFORMATION
              </p>

              <h2 className="mt-3 font-serif text-3xl">
                Personal Details
              </h2>

              <p className="mt-2 text-sm text-[#817568]">
                Keep your contact information up to date.
              </p>

              <form
                onSubmit={handleProfileUpdate}
                className="mt-8 space-y-6"
              >
                <div>
                  <label className="mb-2 block text-[10px] tracking-[0.18em] text-[#8C6D4B]">
                    FULL NAME
                  </label>

                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full border border-[#DED2C1] bg-[#FFFCF7] px-4 py-3.5 text-sm outline-none transition focus:border-[#8C6D4B]"
                    placeholder="Enter your full name"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-[10px] tracking-[0.18em] text-[#8C6D4B]">
                    MOBILE NUMBER
                  </label>

                  <input
                    type="tel"
                    value={profile.phone}
                    disabled
                    className="w-full border border-[#DED2C1] bg-[#F5F0E7] px-4 py-3.5 text-sm text-[#817568] outline-none"
                  />

                  <p className="mt-2 text-xs text-[#9A8D7E]">
                    Mobile number cannot be changed from this page.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-[#42382E] px-5 py-4 text-xs tracking-[0.2em] text-white transition hover:bg-[#66513B] disabled:opacity-50"
                >
                  {submitting ? "SAVING..." : "SAVE CHANGES"}
                </button>
              </form>
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-md border border-[#DED2C1] bg-[#FFFCF7] p-7 shadow-sm sm:p-10">
            <div className="flex justify-center border-b border-[#DED2C1] pb-6">
              <button
                onClick={() => {
                  resetMessages();
                  setMode("login");
                }}
                className={`whitespace-nowrap px-3 pb-3 text-xs tracking-[0.12em] sm:px-6 sm:tracking-[0.16em] ${
                  mode === "login"
                    ? "border-b-2 border-[#8C6D4B] text-[#42382E]"
                    : "text-[#9A8D7E]"
                }`}
              >
                SIGN IN
              </button>

              <button
                onClick={() => {
                  resetMessages();
                  setMode("signup");
                }}
                className={`whitespace-nowrap px-3 pb-3 text-xs tracking-[0.12em] sm:px-6 sm:tracking-[0.16em] ${
                  mode === "signup"
                    ? "border-b-2 border-[#8C6D4B] text-[#42382E]"
                    : "text-[#9A8D7E]"
                }`}
              >
                CREATE ACCOUNT
              </button>
            </div>

            <h2 className="mt-8 text-center font-serif text-3xl">
              {mode === "signup" ? "Join MuskCrave" : "Welcome Back"}
            </h2>

            <p className="mt-3 text-center text-sm text-[#817568]">
              {mode === "signup"
                ? "Create your account using your mobile number."
                : "Sign in using your registered mobile number."}
            </p>

            <form
              onSubmit={mode === "signup" ? handleSignup : handleLogin}
              className="mt-8 space-y-5"
            >
              {mode === "signup" && (
                <div>
                  <label className="mb-2 block text-[10px] tracking-[0.18em] text-[#8C6D4B]">
                    FULL NAME
                  </label>

                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full border border-[#DED2C1] bg-white px-4 py-3.5 text-sm outline-none transition focus:border-[#8C6D4B]"
                  />
                </div>
              )}

              <div>
                <label className="mb-2 block text-[10px] tracking-[0.18em] text-[#8C6D4B]">
                  MOBILE NUMBER
                </label>

                <div className="flex border border-[#DED2C1] bg-white focus-within:border-[#8C6D4B]">
                  <span className="flex items-center border-r border-[#DED2C1] px-4 text-sm text-[#817568]">
                    +91
                  </span>

                  <input
                    type="tel"
                    required
                    inputMode="numeric"
                    maxLength={10}
                    value={phone}
                    onChange={(e) =>
                      setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
                    }
                    placeholder="10-digit mobile number"
                    className="min-w-0 flex-1 px-4 py-3.5 text-sm outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-[10px] tracking-[0.18em] text-[#8C6D4B]">
                  PASSWORD
                </label>

                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    className="w-full border border-[#DED2C1] bg-white px-4 py-3.5 pr-16 text-sm outline-none transition focus:border-[#8C6D4B]"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] tracking-wider text-[#8C6D4B]"
                  >
                    {showPassword ? "HIDE" : "SHOW"}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#42382E] px-5 py-4 text-xs tracking-[0.2em] text-white transition hover:bg-[#66513B] disabled:opacity-50"
              >
                {submitting
                  ? "PLEASE WAIT..."
                  : mode === "signup"
                  ? "CREATE MY ACCOUNT"
                  : "SIGN IN"}
              </button>
            </form>

            <p className="mt-6 text-center text-xs leading-6 text-[#9A8D7E]">
              By continuing, you agree to use your own mobile number
              and keep your password private.
            </p>
          </div>
        )}
      </section>

      <footer className="border-t border-[#DED2C1] px-5 py-6 text-center">
        <p className="text-[10px] tracking-[0.2em] text-[#9A8D7E]">
          MUSKCRAVE · THE ART OF TEXTILES
        </p>
      </footer>
    </main>
  );
}
