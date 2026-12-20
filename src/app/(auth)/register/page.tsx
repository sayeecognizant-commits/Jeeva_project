"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

export default function RegisterPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [form, setForm] = React.useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [needsConfirmation, setNeedsConfirmation] = React.useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/v1/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = (await res.json()) as {
        ok: boolean;
        data?: { requiresEmailVerification?: boolean };
        error?: { message?: string };
      };
      if (!res.ok || !json.ok) {
        setError(json.error?.message ?? "Could not create account.");
        return;
      }
      if (json.data?.requiresEmailVerification) {
        setNeedsConfirmation(true);
        return;
      }
      toast({ title: "Account created", variant: "success" });
      router.push("/account/profile");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (needsConfirmation) {
    return (
      <div className="space-y-4 text-center py-4">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-success">
          Verify Your Email
        </p>
        <h1 className="text-xl font-semibold text-ink">Check your inbox</h1>
        <p className="text-sm text-ink-secondary">
          We sent a verification link to <strong>{form.email}</strong>. Click it to activate your
          COREF account.
        </p>
        <Link href="/login" className="inline-block pt-2">
          <Button variant="outline">Back to Sign in</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Create account</h1>
        <p className="mt-1.5 text-sm text-ink-secondary">
          Save addresses, track orders, and check out faster.
        </p>
      </div>
      {error && (
        <div role="alert" className="rounded-[2px] border border-danger/30 bg-danger-soft/60 p-3 text-xs text-danger">
          {error}
        </div>
      )}
      <form onSubmit={onSubmit} className="space-y-4">
        <Input
          label="Full Name"
          required
          value={form.fullName}
          onChange={(e) => setForm({ ...form, fullName: e.target.value })}
          placeholder="Divya Menon"
        />
        <Input
          label="Email"
          type="email"
          required
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          placeholder="you@example.in"
        />
        <Input
          label="Indian Mobile (Optional)"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
          placeholder="9876543210"
        />
        <Input
          label="Password"
          type="password"
          required
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          hint="Minimum 8 characters with letters and numbers."
        />
        <Input
          label="Confirm Password"
          type="password"
          required
          value={form.confirmPassword}
          onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
        />
        <Button type="submit" variant="primary" size="lg" className="w-full" isLoading={loading}>
          Create Account
        </Button>
      </form>
      <p className="text-center text-xs text-ink-secondary">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-ink underline underline-offset-4 hover:text-accent">
          Sign in
        </Link>
      </p>
    </div>
  );
}
