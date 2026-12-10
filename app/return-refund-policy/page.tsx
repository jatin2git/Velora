
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Return, Exchange & Refund Policy",
  description:
    "Read MuskCrave's return, exchange and refund policy. Learn about our 7-day return window and refund process.",
  alternates: {
    canonical: "https://muskcrave.com/return-refund-policy",
  },
};

export default function ReturnRefundPolicyPage() {
  return (
    <main className="min-h-screen bg-[#f5f3ed] px-5 py-12 text-[#292820] sm:px-8">
      <div className="mx-auto max-w-4xl">
        <p className="mb-3 text-xs tracking-[0.25em] text-[#a17a43]">
          MUSKCRAVE
        </p>

        <h1 className="mb-4 text-3xl font-light tracking-wide sm:text-4xl">
          Return, Exchange & Refund Policy
        </h1>

        <p className="mb-10 text-sm leading-7 text-[#6f6b60]">
          Your satisfaction matters to us. We want you to feel confident
          about every purchase. If something doesn't work out, our return
          and exchange process is designed to make things easier.
        </p>

        <div className="space-y-9 text-sm leading-7 text-[#555248]">
          <section>
            <h2 className="mb-3 text-lg font-medium text-[#292820]">
              1. 7-Day Return Window
            </h2>
            <p>
              You may request a return within 7 days from the date your order
              is delivered. Whether the product doesn't match your
              expectations, the colour looks different in your space, or you
              simply change your mind, you can contact us to initiate a return.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-medium text-[#292820]">
              2. Damaged, Defective or Incorrect Orders
            </h2>
            <p className="mb-3">
              If your order arrives damaged, has a manufacturing defect or
              contains an incorrect product, we will take responsibility.
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>Please notify us within 48 hours of delivery.</li>
              <li>
                Share your order number along with clear pictures of the
                received product. An unboxing video is helpful, if available.
              </li>
              <li>
                We will arrange a return pickup or cover the complete courier
                expense.
              </li>
              <li>
                Depending on your preference, we will provide a replacement
                or issue a full refund.
              </li>
              <li>
                These cases will not be subject to the usual unused-product
                and original-packaging requirements.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-medium text-[#292820]">
              3. Eligibility for Regular Returns
            </h2>
            <p className="mb-3">
              For returns due to personal preference or a change of mind,
              the following conditions apply:
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>The product must be unused and unwashed.</li>
              <li>All items included in the set must be returned together.</li>
              <li>Original packaging and product tags must be intact.</li>
              <li>Products that have been used, slept on or washed cannot be accepted.</li>
              <li>Requests submitted after 7 days of delivery will not qualify.</li>
              <li>Once a return is approved, the parcel must be shipped within 2 days.</li>
            </ul>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-medium text-[#292820]">
              4. Steps to Raise a Return Request
            </h2>
            <p className="mb-3">
              To initiate a return, contact our customer support team through
              email and provide:
            </p>
            <ol className="list-decimal space-y-2 pl-5">
              <li>Your order number.</li>
              <li>The reason for returning the product (optional).</li>
              <li>Clear product photographs and a copy of the invoice.</li>
            </ol>
            <p className="mt-3">
              Our team will share the return instructions and shipping address
              within 24 hours, Monday to Saturday.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-medium text-[#292820]">
              5. Return Shipping Charges
            </h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                For regular change-of-mind returns, the customer will arrange
                a standard courier service.
              </li>
              <li>Please retain the courier receipt.</li>
              <li>
                After the returned parcel reaches us and successfully passes
                inspection, courier expenses will be reimbursed up to ₹250.
              </li>
              <li>
                Ensure that the product is packed securely to prevent transit
                damage.
              </li>
              <li>
                For orders received in a damaged, defective or incorrect
                condition, MuskCrave will bear the complete return shipping
                expense.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-medium text-[#292820]">
              6. Exchange Guidelines
            </h2>
            <p className="mb-3">
              Customers can request one exchange per order within 7 days of
              delivery, subject to stock availability.
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                An additional payment will be required if the replacement
                product has a higher price.
              </li>
              <li>
                If the replacement costs less, the difference will be refunded.
              </li>
              <li>
                Return shipping arrangements and reimbursements will follow
                the conditions mentioned above.
              </li>
              <li>
                In case of an incorrect product shipped by MuskCrave, we will
                cover the shipping cost in both directions.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-medium text-[#292820]">
              7. Product Size and Colour Differences
            </h2>
            <p>
              Our home textile products are manufactured and finished in
              batches. Slight differences in shade may occur because of
              screen settings, lighting conditions or variations between
              production batches. A size variation of up to 2% (+/-) is also
              considered within acceptable textile manufacturing tolerance.
              Such minor differences will not be classified as product defects.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-medium text-[#292820]">
              8. Refund Processing
            </h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                Our team will complete the product inspection within 2 working
                days of receiving the return.
              </li>
              <li>
                Eligible refunds will be initiated within 2 working days after
                inspection.
              </li>
              <li>
                The refund amount will be based on the actual amount paid
                after discounts or promotional offers.
              </li>
              <li>
                Refunds will be sent to the original payment method used for
                the order.
              </li>
              <li>
                Depending on your bank or payment provider, the amount may
                take approximately 4–8 working days to reflect.
              </li>
              <li>
                If the returned product does not meet the eligibility
                conditions, we will share the reason with you and arrange to
                send the product back.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-medium text-[#292820]">
              9. Order Cancellation
            </h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>Orders can be cancelled without any cancellation charge before dispatch.</li>
              <li>
                Once an order has been handed over to the delivery partner,
                cancellation will no longer be available.
              </li>
              <li>
                After delivery, customers may use the 7-day return facility,
                subject to the applicable conditions.
              </li>
              <li>
                If MuskCrave cancels an order due to stock unavailability or
                any other operational reason, the customer will receive a
                full refund.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-medium text-[#292820]">
              10. Customer Rights
            </h2>
            <p>
              This policy is intended to explain our return and refund process
              and does not take away any rights available to customers under
              the Consumer Protection Act, 2019, or other applicable Indian laws.
            </p>
          </section>

          <section className="border-t border-[#d8d2c5] pt-7">
  <h2 className="mb-3 text-lg font-medium text-[#292820]">
    Need Assistance?
  </h2>
  <p>
    For any questions about returns, exchanges or refunds, please
    contact our support team.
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
