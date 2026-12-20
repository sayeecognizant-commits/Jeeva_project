"use client";

import * as React from "react";
import { Mail, MapPin, Phone } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Input, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

export default function ContactPage() {
  const { toast } = useToast();
  const [form, setForm] = React.useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [submitting, setSubmitting] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    try {
      const res = await fetch("/api/v1/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = (await res.json()) as {
        ok: boolean;
        error?: { message?: string; details?: Record<string, string[]> };
      };
      if (!res.ok || !json.ok) {
        if (json.error?.details) {
          const next: Record<string, string> = {};
          for (const [k, v] of Object.entries(json.error.details)) {
            if (v[0]) next[k] = v[0];
          }
          setErrors(next);
        }
        toast({
          title: "Could not send message",
          description: json.error?.message ?? "Please review the form fields.",
          variant: "error",
        });
        return;
      }
      setSubmitted(true);
      setForm({ name: "", email: "", phone: "", subject: "", message: "" });
      toast({
        title: "Message received",
        description: "Our team replies within 1 business day.",
        variant: "success",
      });
    } catch {
      toast({ title: "Network error", variant: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Contact Us" }]} />

      <div className="mt-8 grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
              Support & Studio Enquiries
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink">Contact Us</h1>
            <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
              Questions about an order, warranty replacement, or corporate desk setups across
              India? Write to us and our Bengaluru support team will respond promptly.
            </p>
          </div>

          <div className="space-y-4 border-t border-border pt-6 text-sm text-ink-secondary">
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 text-accent" />
              <div>
                <p className="font-medium text-ink">Email</p>
                <p>{SITE_CONFIG.supportEmail}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 text-accent" />
              <div>
                <p className="font-medium text-ink">Phone (Mon–Sat, 10 AM – 6 PM IST)</p>
                <p className="font-mono text-xs mt-0.5">{SITE_CONFIG.supportPhone}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 text-accent" />
              <div>
                <p className="font-medium text-ink">Studio Address</p>
                <p>{SITE_CONFIG.location}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-[2px] border border-border bg-surface p-6 sm:p-8">
            {submitted ? (
              <div className="py-10 text-center space-y-3">
                <p className="font-mono text-xs uppercase tracking-[0.16em] text-success">
                  Message Sent
                </p>
                <h2 className="text-xl font-semibold text-ink">Thank you for reaching out</h2>
                <p className="text-sm text-ink-secondary">
                  We have logged your message and will reply to your email within 1 business day.
                </p>
                <Button variant="outline" size="sm" onClick={() => setSubmitted(false)}>
                  Send another message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label="Full Name"
                    required
                    value={form.name}
                    error={errors.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Priya Sharma"
                  />
                  <Input
                    label="Email Address"
                    type="email"
                    required
                    value={form.email}
                    error={errors.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.in"
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label="Indian Mobile (Optional)"
                    value={form.phone}
                    error={errors.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="9876543210"
                  />
                  <Input
                    label="Subject"
                    required
                    value={form.subject}
                    error={errors.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    placeholder="Order inquiry / Bulk quote"
                  />
                </div>
                <Textarea
                  label="Message"
                  required
                  value={form.message}
                  error={errors.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Share your order number or question details..."
                />
                <Button type="submit" variant="primary" size="lg" isLoading={submitting}>
                  Send Message
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
