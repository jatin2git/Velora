
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shipping Information",
  description:
    "Learn about MuskCrave order processing, shipping timelines, delivery and tracking information.",
  alternates: {
    canonical: "https://muskcrave.com/shipping-policy",
  },
};

export default function ShippingPolicyPage() {
  return (
    <main className="min-h-screen bg-[#F5F0E7] px-5 py-12 text-[#42382E] sm:px-8 sm:py-16">
      <div className="mx-auto max-w-4xl">
        <p className="mb-3 text-[10px] tracking-[0.3em] text-[#8C6D4B]">
          MUSKCRAVE
        </p>

        <h1 className="font-serif text-3xl sm:text-4xl">
          Shipping Information
        </h1>

        <p className="mt-5 text-sm leading-8 text-[#746657]">
          At MuskCrave, we aim to make your shopping experience smooth and
          convenient. Every order is handled with care and prepared for
          delivery to your doorstep.
        </p>

        <div className="mt-10 space-y-9 text-sm leading-7 text-[#746657]">
          <section>
            <h2 className="mb-3 text-lg font-medium text-[#42382E]">
              1. Order Processing
            </h2>
            <p>
              Once your order is placed successfully, you will receive an
              order confirmation. Our team will verify and prepare your
              items for dispatch. Processing time may vary depending on
              product availability and order volume.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-medium text-[#42382E]">
              2. Shipping and Delivery
            </h2>
            <p>
              We arrange deliveries through our available courier and
              logistics partners. Delivery timelines may vary depending
              on your location, courier availability and other factors
              beyond our control.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-medium text-[#42382E]">
              3. Shipping Charges
            </h2>
            <p>
              Applicable shipping charges, if any, will be displayed during
              checkout before you confirm your order. Any free-shipping
              offer will be applied according to the conditions mentioned
              on our website.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-medium text-[#42382E]">
              4. Order Tracking
            </h2>
            <p>
              Once your order has been dispatched, tracking information
              will be shared with you whenever it is made available by
              our delivery partner. You can use these details to follow
              your shipment.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-medium text-[#42382E]">
              5. Delivery Delays
            </h2>
            <p>
              Occasionally, deliveries may be delayed due to weather
              conditions, public holidays, courier network issues or
              other unforeseen circumstances. We appreciate your patience
              in such situations.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-medium text-[#42382E]">
              6. Incorrect Address or Unsuccessful Delivery
            </h2>
            <p>
              Please make sure that your shipping address and contact
              details are accurate while placing an order. If a delivery
              attempt is unsuccessful, our team or courier partner may
              contact you for further assistance.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-medium text-[#42382E]">
              7. Damaged or Incorrect Delivery
            </h2>
            <p>
              If you receive a damaged, defective or incorrect product,
              please contact us within 48 hours of delivery with your
              order number and clear photographs. Our team will assist
              you according to our Return, Exchange & Refund Policy.
            </p>
          </section>

          <section className="border-t border-[#D5C5B1] pt-7">
            <h2 className="mb-3 text-lg font-medium text-[#42382E]">
              Need Help?
            </h2>
            <p>
              For shipping or delivery-related questions, please reach
              out to our support team.
            </p>

            <p className="mt-3">
              <strong>Email:</strong>{" "}
              <a href="mailto:MuskCrave@gmail.com" className="hover:underline">
                MuskCrave@gmail.com
              </a>
            </p>

            <p>
              <strong>Phone / WhatsApp:</strong>{" "}
              <a href="tel:9306674303" className="hover:underline">
                93066-74303
              </a>
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
