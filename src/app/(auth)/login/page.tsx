"use client";

import * as React from "react";
import { Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { useCart } from "@/hooks/use-cart";

function LoginForm() {
  const router = useRouter();
  const sp = useSearchParams();
  const nextUrl = sp.get("next") ?? "/account/profile";
  const safeNext = nextUrl.startsWith("/") && !nextUrl.startsWith("//") ? nextUrl : "/account/profile";

  const { toast } = useToast();
  const { refreshCart } = useCart();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        data?: { isAdmin?: boolean };
        error?: { message?: string };
      };
      if (!res.ok || !json.ok) {
        setError(json.error?.message ?? "Invalid email or password.");
        return;
      }
      await refreshCart();
      toast({ title: "Welcome back", variant: "success" });
      router.push(json.data?.isAdmin && safeNext === "/account/profile" ? "/admin" : safeNext);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Sign in</h1>
        <p className="mt-1.5 text-sm text-ink-secondary">
          Access your orders, saved addresses, and account settings.
        </p>
      </div>
      {error && (
        <div role="alert" className="rounded-[2px] border border-danger/30 bg-danger-soft/60 p-3 text-xs text-danger">
          {error}
        </div>
      )}
      <form onSubmit={onSubmit} className="space-y-4">
        <Input
          label="Email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.in"
        />
        <Input
          label="Password"
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
        />
        <div className="flex justify-end">
          <Link href="/forgot-password" className="text-xs text-ink-secondary hover:text-accent">
            Forgot password?
          </Link>
        </div>
        <Button type="submit" variant="primary" size="lg" className="w-full" isLoading={loading}>
          Sign in
        </Button>
      </form>
      <p className="text-center text-xs text-ink-secondary">
        New to COREF?{" "}
        <Link href="/register" className="font-medium text-ink underline underline-offset-4 hover:text-accent">
          Create an account
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse bg-surface-subtle" />}>
      <LoginForm />
    </Suspense>
  );
}
