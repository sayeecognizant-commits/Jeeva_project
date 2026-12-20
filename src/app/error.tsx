"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[app] Route error:", error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-[65vh] max-w-xl flex-col items-center justify-center px-6 text-center">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-danger">Unexpected Error</p>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight text-ink">
        Something went wrong on our end
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
        We logged the issue and kept your session safe. Please try again.
      </p>
      <Button variant="primary" className="mt-7" onClick={reset}>
        Try again
      </Button>
    </main>
  );
}
