
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Learn how MuskCrave collects, uses and protects your personal information when you shop with us.",
  alternates: {
    canonical: "https://muskcrave.com/privacy-policy",
  },
};

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-[#F5F0E7] px-5 py-12 text-[#42382E] sm:px-8 sm:py-16">
      <div className="mx-auto max-w-4xl">
        <p className="mb-3 text-[10px] tracking-[0.3em] text-[#8C6D4B]">
          MUSKCRAVE
        </p>

        <h1 className="font-serif text-3xl sm:text-4xl">
          Privacy Policy
        </h1>

        <p className="mt-5 text-sm leading-8 text-[#746657]">
          At MuskCrave, we respect your privacy and understand the
          importance of protecting your personal information. This policy
          explains what information we collect, how we use it and the
          measures we take to keep it safe when you visit or shop on our
          website.
        </p>

        <div className="mt-10 space-y-9 text-sm leading-7 text-[#746657]">
          <section>
            <h2 className="mb-3 text-lg font-medium text-[#42382E]">
              1. Information We Collect
            </h2>
            <p>
              When you place an order, create an account or contact us,
              we may collect information such as your name, phone number,
              email address, billing address, shipping address and order
              details. Payment information may also be processed by our
              payment service providers.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-medium text-[#42382E]">
              2. How We Use Your Information
            </h2>
            <p className="mb-3">
              We use the information collected for purposes including:
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>Processing and fulfilling your orders.</li>
              <li>Providing order updates and delivery information.</li>
              <li>Responding to your questions and support requests.</li>
              <li>Managing your account and purchase history.</li>
              <li>Improving our website, products and shopping experience.</li>
              <li>Preventing fraudulent or unauthorized activities.</li>
            </ul>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-medium text-[#42382E]">
              3. Sharing of Information
            </h2>
            <p>
              We do not sell your personal information to third parties.
              We may share relevant information with trusted service
              providers, such as delivery partners, payment processors
              and technology providers, only when required to operate
              our services, fulfil orders or meet legal obligations.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-medium text-[#42382E]">
              4. Payment Security
            </h2>
            <p>
              Payments made through available online payment options may
              be handled by third-party payment providers. Your payment
              details are subject to the security and privacy practices
              of the respective provider. MuskCrave does not intend to
              store your complete card or banking credentials on its
              website.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-medium text-[#42382E]">
              5. Cookies and Website Technologies
            </h2>
            <p>
              Our website may use cookies and similar technologies to
              maintain shopping sessions, remember preferences, improve
              website performance and understand how visitors interact
              with our pages. You can manage cookies through your browser
              settings, although some website features may not work
              properly if cookies are disabled.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-medium text-[#42382E]">
              6. Data Protection
            </h2>
            <p>
              We take reasonable measures to protect the information
              shared with us from unauthorized access, misuse, alteration
              or disclosure. However, no method of online transmission
              or electronic storage can be guaranteed to be completely
              secure.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-medium text-[#42382E]">
              7. Data Retention
            </h2>
            <p>
              We retain personal information for as long as necessary
              to provide our services, maintain order records, resolve
              disputes and comply with applicable legal requirements.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-medium text-[#42382E]">
              8. Your Privacy Choices
            </h2>
            <p>
              You may contact us to request access to, correction of
              or deletion of your personal information, subject to
              applicable laws and any records we are legally required
              to retain.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-medium text-[#42382E]">
              9. Third-Party Services
            </h2>
            <p>
              Our website may use third-party services or contain links
              to external websites. These services and websites operate
              under their own privacy policies. We encourage you to
              review their policies before sharing personal information
              with them.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-medium text-[#42382E]">
              10. Changes to This Policy
            </h2>
            <p>
              We may update this Privacy Policy from time to time to
              reflect changes in our practices, services or applicable
              requirements. Any updated version will be published on
              this page.
            </p>
          </section>

          <section className="border-t border-[#D5C5B1] pt-7">
            <h2 className="mb-3 text-lg font-medium text-[#42382E]">
              11. Contact Us
            </h2>
            <p>
              If you have questions or concerns about this Privacy
              Policy or the use of your personal information, please
              contact us.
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

            <p>
              <strong>Location:</strong> Panipat, Haryana, India
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
