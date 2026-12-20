import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPolicyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Privacy Policy" },
        ]}
      />
      <h1 className="mt-6 text-3xl font-semibold tracking-tight text-ink">Privacy Policy</h1>
      <p className="mt-2 font-mono text-xs text-ink-muted">
        Template draft — review with legal counsel prior to production launch.
      </p>
      <div className="mt-8 space-y-6 text-sm leading-relaxed text-ink-secondary">
        <section>
          <h2 className="text-base font-semibold text-ink">1. Information We Collect</h2>
          <p className="mt-2">
            When you browse {SITE_CONFIG.name}, create an account, or place an order, we collect
            your name, email address, Indian mobile number, shipping/billing addresses, and order
            history. We never collect or store payment card numbers, CVVs, or UPI PINs; payments
            are processed securely through Razorpay.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-ink">2. How We Use Information</h2>
          <p className="mt-2">
            Your information is used strictly to verify and fulfil orders, send transactional
            order/shipping updates via Resend, prevent fraud, provide customer support, and comply
            with Indian tax (GST) regulations.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-ink">3. Data Security</h2>
          <p className="mt-2">
            All account data is protected with HTTPS encryption, HTTP-only secure session cookies,
            and PostgreSQL Row Level Security (RLS) so customers can only access their own records.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-ink">4. Contact & Grievance Officer</h2>
          <p className="mt-2">
            For data access or deletion requests, email {SITE_CONFIG.supportEmail}.
          </p>
        </section>
      </div>
    </article>
  );
}
