"use client";

import * as React from "react";
import { MessageCircle } from "lucide-react";
import { SHOWROOM_CATEGORIES, buildWhatsAppUrl } from "@/config/site";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

export function EnquiryForm({
  defaultType = "quote",
  defaultCategory = "",
  defaultProduct = "",
  defaultCode = "",
}: {
  defaultType?: "general" | "quote" | "product" | "bulk" | "partner";
  defaultCategory?: string;
  defaultProduct?: string;
  defaultCode?: string;
}) {
  const { toast } = useToast();
  const [form, setForm] = React.useState({
    name: "",
    companyName: "",
    email: "",
    phone: "",
    category: defaultCategory,
    quantity: "",
    projectDetails: "",
    productName: defaultProduct,
    productCode: defaultCode,
    enquiryType: defaultType,
    message: defaultProduct
      ? `I would like to request pricing, specifications, lead time, and customization details for ${defaultProduct}${defaultCode ? ` (${defaultCode})` : ""}.`
      : "",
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
          title: "Could not submit enquiry",
          description: json.error?.message ?? "Please review the highlighted fields.",
          variant: "error",
        });
        return;
      }
      setSubmitted(true);
      toast({
        title: "Enquiry received",
        description: "Our sourcing team will respond within 1 business day.",
        variant: "success",
      });
    } catch {
      toast({ title: "Network error", description: "Please try again shortly.", variant: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="border border-border bg-surface px-6 py-12 text-center space-y-4">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-success">
          Enquiry Logged
        </p>
        <h3 className="font-serif text-3xl font-medium text-ink">Thank you for reaching out</h3>
        <p className="mx-auto max-w-md text-sm leading-relaxed text-ink-secondary">
          Our architectural sourcing specialists will review your requirements and share factory
          options, lead times, and quotation details shortly.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Button variant="outline" size="sm" onClick={() => setSubmitted(false)}>
            Submit another enquiry
          </Button>
          <a
            href={buildWhatsAppUrl(
              `Hello COREF, I just submitted an enquiry${form.productName ? ` for ${form.productName}` : ""} under ${form.name}.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-2 bg-ink px-4 text-xs font-medium uppercase tracking-[0.1em] text-ink-inverse hover:bg-accent transition-colors"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            Follow up on WhatsApp
          </a>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="border border-border bg-surface p-6 sm:p-9 space-y-5">
      {form.productName && (
        <div className="border border-accent/40 bg-accent-soft px-4 py-3 text-xs text-ink">
          Enquiring about: <strong>{form.productName}</strong>
          {form.productCode ? <span className="ml-2 font-mono text-ink-secondary">({form.productCode})</span> : null}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Name"
          required
          value={form.name}
          error={errors.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="Your full name"
        />
        <Input
          label="Company / Studio Name"
          value={form.companyName}
          error={errors.companyName}
          onChange={(e) => setForm({ ...form, companyName: e.target.value })}
          placeholder="Optional (Architects, Builders, Dealers)"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Email"
          type="email"
          required
          value={form.email}
          error={errors.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          placeholder="you@studio.in"
        />
        <Input
          label="Phone / WhatsApp"
          value={form.phone}
          error={errors.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
          placeholder="9876543210"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select
          label="Product Category"
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
        >
          <option value="">Select a category</option>
          {SHOWROOM_CATEGORIES.map((cat) => (
            <option key={cat.slug} value={cat.name}>
              {cat.name}
            </option>
          ))}
          <option value="Full Project / Multiple Categories">Full Project / Multiple Categories</option>
        </Select>
        <Input
          label="Quantity Required"
          value={form.quantity}
          error={errors.quantity}
          onChange={(e) => setForm({ ...form, quantity: e.target.value })}
          placeholder="e.g. 1 unit / 25 chairs / Full villa"
        />
      </div>

      <Input
        label="Project Details (Location, Timeline, Type)"
        value={form.projectDetails}
        error={errors.projectDetails}
        onChange={(e) => setForm({ ...form, projectDetails: e.target.value })}
        placeholder="e.g. Luxury residence in Bengaluru, handover in 3 months"
      />

      <Textarea
        label="Message"
        required
        value={form.message}
        error={errors.message}
        onChange={(e) => setForm({ ...form, message: e.target.value })}
        placeholder="Share dimensions, finishes, reference designs, or bulk/custom sourcing requirements..."
      />

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <Button type="submit" variant="primary" size="lg" isLoading={submitting}>
          Submit Enquiry
        </Button>
        <a
          href={buildWhatsAppUrl(
            `Hello COREF, I am interested in ${form.category || "your architectural & furniture collections"}${form.productName ? ` — specifically ${form.productName}` : ""}.`
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-12 items-center justify-center gap-2 border border-border-strong bg-canvas px-6 text-xs font-medium uppercase tracking-[0.12em] text-ink hover:border-ink transition-colors"
        >
          <MessageCircle className="h-4 w-4 text-accent" />
          WhatsApp Direct
        </a>
      </div>
    </form>
  );
}
