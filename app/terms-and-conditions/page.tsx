import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "Read the terms and conditions for using the MuskCrave website, placing orders, payments, shipping, cancellations and returns.",
  alternates: {
    canonical: "https://muskcrave.com/terms-and-conditions",
  },
};

export default function TermsAndConditionsPage() {
  return (
    <main className="min-h-screen bg-[#F5F0E7] px-5 py-14 text-[#42382E] sm:px-8">
      <div className="mx-auto max-w-4xl">
        <p className="mb-3 text-xs tracking-[0.25em] text-[#9A7955]">
          MUSKCRAVE
        </p>

        <h1 className="mb-4 text-3xl font-medium sm:text-4xl">
          Terms & Conditions
        </h1>

        <p className="mb-10 text-sm text-[#806F5E]">
          Last Updated: December 2026
        </p>

        <div className="space-y-9 text-sm leading-7 text-[#625548]">
          <section>
            <h2 className="mb-2 text-lg font-medium text-[#42382E]">
              1. Acceptance of Terms
            </h2>
            <p>
              Welcome to MuskCrave. By accessing or using our website, browsing
              our products, or placing an order, you agree to these Terms &
              Conditions. If you do not agree with these terms, please do not
              use our website.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-medium text-[#42382E]">
              2. About MuskCrave
            </h2>
            <p>
              MuskCrave offers home furnishing and textile products through
              its online store. These terms apply to all visitors, customers
              and users of our website.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-medium text-[#42382E]">
              3. Product Information
            </h2>
            <p>
              We make reasonable efforts to display product details,
              descriptions, images and colours as accurately as possible.
              However, slight variations may occur due to screen settings,
              lighting, photography or manufacturing differences.
            </p>
            <p className="mt-2">
              Product descriptions, availability, specifications and prices
              may be updated from time to time without prior notice.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-medium text-[#42382E]">
              4. Orders & Order Confirmation
            </h2>
            <p>
              When you place an order, you agree to provide accurate and
              complete information. An order confirmation message indicates
              that we have received your order; it does not necessarily mean
              that the order has been finally accepted or dispatched.
            </p>
            <p className="mt-2">
              Orders are subject to product availability and verification.
              MuskCrave reserves the right to cancel an order in case of
              stock unavailability, incorrect pricing, technical errors or
              other genuine operational issues. If payment has already been
              received for an order cancelled by us, the applicable amount
              will be refunded.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-medium text-[#42382E]">
              5. Pricing & Payments
            </h2>
            <p>
              All prices displayed on our website are in Indian Rupees (INR).
              Any applicable shipping charges or additional costs will be
              displayed during checkout before you complete your order.
            </p>
            <p className="mt-2">
              Available payment options will be shown at checkout. Payments
              may be processed through third-party payment service providers
              and are subject to their applicable terms and security
              procedures.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-medium text-[#42382E]">
              6. Shipping & Delivery
            </h2>
            <p>
              Orders are processed and delivered according to our Shipping
              Information policy. Delivery timelines are estimates and may
              vary depending on the delivery location, courier operations,
              weather conditions or other circumstances beyond our control.
            </p>
            <p className="mt-2">
              Please ensure that your delivery address and contact details
              are correct while placing an order.
            </p>
            <p className="mt-2">
              For complete details, please read our Shipping Information
              policy.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-medium text-[#42382E]">
              7. Returns, Exchanges & Refunds
            </h2>
            <p>
              Returns, exchanges and refunds are governed by our Return &
              Refund Policy. Please review that policy before placing an
              order so you understand the applicable conditions and process.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-medium text-[#42382E]">
              8. Order Cancellations
            </h2>
            <p>
              Cancellation requests may be accepted before an order is
              dispatched. Once an order has been handed over to the courier,
              it cannot be cancelled through the normal cancellation
              process. Any return request after dispatch will be handled
              according to our Return & Refund Policy.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-medium text-[#42382E]">
              9. Customer Responsibilities
            </h2>
            <p>
              You agree to use our website only for lawful purposes. You
              must provide genuine contact, billing and delivery information
              and must not misuse the website, interfere with its operation
              or attempt unauthorized access to any part of our services.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-medium text-[#42382E]">
              10. Intellectual Property
            </h2>
            <p>
              All website content, including the MuskCrave name, branding,
              text, graphics, product photographs, designs and other
              materials, is owned by or used with permission by MuskCrave.
              No material may be copied, reproduced, distributed or used
              commercially without prior written permission.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-medium text-[#42382E]">
              11. Website Availability & Liability
            </h2>
            <p>
              We aim to keep our website accessible and information accurate.
              However, uninterrupted access cannot be guaranteed. We may
              temporarily suspend or update website features for maintenance,
              security or operational reasons.
            </p>
            <p className="mt-2">
              To the extent permitted by applicable law, MuskCrave will not
              be responsible for indirect losses arising from temporary
              website interruptions or circumstances beyond our reasonable
              control. Nothing in these terms limits any consumer rights
              that cannot legally be excluded.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-medium text-[#42382E]">
              12. Changes to These Terms
            </h2>
            <p>
              We may update these Terms & Conditions from time to time.
              Changes will be published on this page with an updated date.
              Continued use of the website after changes are published
              indicates acceptance of the revised terms, subject to
              applicable law.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-medium text-[#42382E]">
              13. Governing Law
            </h2>
            <p>
              These terms are governed by the applicable laws of India.
              Any disputes will be handled by the competent courts in
              accordance with applicable law.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-medium text-[#42382E]">
              14. Contact Us
            </h2>
            <p>
              If you have any questions about these Terms & Conditions,
              please contact us:
            </p>
            <div className="mt-3 space-y-1">
              <p>
                <span className="font-medium text-[#42382E]">Email:</span>{" "}
                MuskCrave@gmail.com
              </p>
              <p>
                <span className="font-medium text-[#42382E]">Phone:</span>{" "}
                93066-74303
              </p>
              <p>
                <span className="font-medium text-[#42382E]">Location:</span>{" "}
                Panipat, Haryana, India
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}