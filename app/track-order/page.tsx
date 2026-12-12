
import Link from "next/link";

export default function TrackOrderPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F0E7] px-5 text-[#42382E]">
      <div className="w-full max-w-md border border-[#DED2C1] bg-[#FFFCF7] p-8 text-center">
        <p className="text-xs tracking-[0.3em] text-[#8C6D4B]">
          MUSKCRAVE
        </p>

        <h1 className="mt-5 font-serif text-3xl">
          Order Tracking
        </h1>

        <p className="mt-4 text-sm leading-6 text-[#817568]">
          Please sign in to your customer account to access your account details.
        </p>

        <Link
          href="/account"
          className="mt-7 inline-block bg-[#42382E] px-8 py-4 text-xs tracking-[0.15em] text-white transition hover:bg-[#66513B]"
        >
          MY ACCOUNT
        </Link>

        <div>
          <Link
            href="/"
            className="mt-6 inline-block text-xs text-[#8C6D4B] underline underline-offset-4"
          >
            BACK TO HOME
          </Link>
        </div>
      </div>
    </main>
  );
}
