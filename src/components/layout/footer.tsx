"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { SITE_CONFIG, buildWhatsAppUrl } from "@/config/site";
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
          description: "Receive seasonal collection previews and architectural sourcing notes.",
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
          placeholder="architect@studio.in"
          className="h-12 flex-1 border border-border-strong bg-surface px-4 text-sm text-ink placeholder:text-ink-muted focus:border-ink focus:outline-none"
        />
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-12 items-center justify-center gap-2 bg-ink px-6 text-xs font-medium uppercase tracking-[0.12em] text-ink-inverse hover:bg-accent disabled:opacity-60 cursor-pointer shrink-0 transition-colors"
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
        placeholder="Receive new catalogue releases"
        className="w-full bg-transparent py-2 text-sm text-ink-inverse placeholder:text-ink-inverse/50 focus:outline-none"
      />
      <button
        type="submit"
        disabled={submitting}
        aria-label="Subscribe to newsletter"
        className="px-2 text-accent hover:text-ink-inverse disabled:opacity-50 cursor-pointer transition-colors"
      >
        <ArrowRight className="h-4 w-4" />
      </button>
    </form>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-ink/10 bg-surface-inverse text-ink-inverse">
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10 lg:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand & Contact */}
          <div className="lg:col-span-4 space-y-5">
            <CorefLogo inverted />
            <p className="max-w-sm text-sm leading-relaxed text-ink-inverse/70">
              We bring the world&apos;s finest architectural designs, designer furniture, luxury
              lighting and contemporary interior products directly from China to India.
            </p>
            <div className="pt-1">
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-accent/60 bg-accent/15 px-4 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-ink-inverse hover:bg-accent hover:text-ink transition-colors"
              >
                <MessageCircle className="h-4 w-4 text-accent" />
                WhatsApp Enquiry
              </a>
            </div>
            <NewsletterForm variant="footer" />
          </div>

          {/* Product Categories */}
          <div className="lg:col-span-3">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
              Collections
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {SITE_CONFIG.footerLinks.collections.map((item) => (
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

          {/* Navigation */}
          <div className="lg:col-span-2">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {SITE_CONFIG.footerLinks.company.map((item) => (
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

          {/* Contact Info & Social */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
              Contact &amp; Showroom
            </h3>
            <ul className="space-y-3 text-sm text-ink-inverse/75">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <span>{SITE_CONFIG.location}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-accent" />
                <a href={`tel:${SITE_CONFIG.supportPhone.replace(/\s+/g, "")}`} className="hover:text-ink-inverse">
                  {SITE_CONFIG.supportPhone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-accent" />
                <a href={`mailto:${SITE_CONFIG.supportEmail}`} className="hover:text-ink-inverse">
                  {SITE_CONFIG.supportEmail}
                </a>
              </li>
            </ul>
            <div className="flex items-center gap-5 pt-2 text-xs uppercase tracking-[0.12em] text-ink-inverse/60">
              <a href={SITE_CONFIG.social.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">
                Instagram
              </a>
              <a href={SITE_CONFIG.social.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">
                LinkedIn
              </a>
              <a href={SITE_CONFIG.social.pinterest} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">
                Pinterest
              </a>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-ink-inverse/12 pt-8 text-xs text-ink-inverse/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {SITE_CONFIG.legalName}. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            {SITE_CONFIG.footerLinks.policies.map((p) => (
              <Link key={p.href} href={p.href} className="hover:text-ink-inverse transition-colors">
                {p.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
