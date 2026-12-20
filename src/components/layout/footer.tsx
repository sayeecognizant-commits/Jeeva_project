"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { CorefLogo } from "@/components/ui/logo";
import { useToast } from "@/components/ui/toast";

export function NewsletterForm({ variant = "footer" }: { variant?: "footer" | "section" }) {
  const [email, setEmail] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const { toast } = useToast();

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/v1/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), source: variant }),
      });
      const json = (await res.json()) as { ok: boolean; error?: { message?: string } };
      if (res.ok && json.ok) {
        setEmail("");
        toast({
          title: "Subscribed to COREF",
          description: "You will hear about new hardware releases and studio notes.",
          variant: "success",
        });
      } else {
        toast({
          title: "Could not subscribe",
          description: json.error?.message ?? "Please check your email address.",
          variant: "error",
        });
      }
    } catch {
      toast({
        title: "Network error",
        description: "Please try again shortly.",
        variant: "error",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (variant === "section") {
    return (
      <form onSubmit={onSubmit} className="mx-auto flex w-full max-w-md flex-col gap-2.5 sm:flex-row">
        <label htmlFor="newsletter-section-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-section-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@studio.in"
          className="h-12 flex-1 rounded-[2px] border border-border-strong bg-surface px-4 text-sm text-ink placeholder:text-ink-muted focus:border-ink focus:outline-none"
        />
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-[2px] bg-ink px-6 text-sm font-medium text-ink-inverse hover:bg-[#2a2926] disabled:opacity-60 cursor-pointer shrink-0"
        >
          {submitting ? "Joining..." : "Subscribe"}
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex w-full max-w-sm border-b border-ink-inverse/30 pb-1">
      <label htmlFor="newsletter-footer-email" className="sr-only">
        Email address
      </label>
      <input
        id="newsletter-footer-email"
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email for release notes"
        className="w-full bg-transparent py-2 text-sm text-ink-inverse placeholder:text-ink-inverse/50 focus:outline-none"
      />
      <button
        type="submit"
        disabled={submitting}
        aria-label="Subscribe to newsletter"
        className="px-2 text-ink-inverse/80 hover:text-ink-inverse disabled:opacity-50 cursor-pointer"
      >
        <ArrowRight className="h-4 w-4" />
      </button>
    </form>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface-inverse text-ink-inverse">
      <div className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-5">
            <CorefLogo inverted />
            <p className="max-w-sm text-sm leading-relaxed text-ink-inverse/70">
              {SITE_CONFIG.description}
            </p>
            <NewsletterForm variant="footer" />
            <p className="text-[11px] text-ink-inverse/50">
              No clutter. Only product drops and studio dispatches.
            </p>
          </div>

          <div className="lg:col-span-2 lg:col-start-6">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-inverse/50">
              Shop
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {SITE_CONFIG.footerLinks.shop.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-ink-inverse/75 hover:text-ink-inverse transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-inverse/50">
              Support
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {SITE_CONFIG.footerLinks.support.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-ink-inverse/75 hover:text-ink-inverse transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-inverse/50">
              Policies
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {SITE_CONFIG.footerLinks.policies.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-ink-inverse/75 hover:text-ink-inverse transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-ink-inverse/10 pt-8 text-xs text-ink-inverse/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {SITE_CONFIG.legalName}. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4 font-mono text-[11px]">
            <span>INR (₹) · GST Included</span>
            <span aria-hidden="true">·</span>
            <span>Razorpay Secured</span>
            <span aria-hidden="true">·</span>
            <span>Ships Pan-India</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
