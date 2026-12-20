"use client";

import * as React from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function ForgotPasswordPage() {
  const [email, setEmail] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [sent, setSent] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/v1/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const json = (await res.json()) as { ok: boolean; error?: { message?: string } };
      if (!res.ok || !json.ok) {
        setError(json.error?.message ?? "Could not send reset link.");
        return;
      }
      setSent(true);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="space-y-4 text-center py-4">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-success">Link Sent</p>
        <h1 className="text-xl font-semibold text-ink">Check your email</h1>
        <p className="text-sm text-ink-secondary">
          If an account exists for <strong>{email}</strong>, we have sent a password reset link.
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
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Reset password</h1>
        <p className="mt-1.5 text-sm text-ink-secondary">
          Enter your email and we will send you a secure link to choose a new password.
        </p>
      </div>
      {error && (
        <div role="alert" className="rounded-[2px] border border-danger/30 bg-danger-soft/60 p-3 text-xs text-danger">
          {error}
        </div>
      )}
      <form onSubmit={onSubmit} className="space-y-4">
        <Input
          label="Email Address"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.in"
        />
        <Button type="submit" variant="primary" size="lg" className="w-full" isLoading={loading}>
          Send Reset Link
        </Button>
      </form>
      <p className="text-center text-xs">
        <Link href="/login" className="text-ink-secondary hover:text-ink underline underline-offset-4">
          Back to Sign in
        </Link>
      </p>
    </div>
  );
}
