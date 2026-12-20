import * as React from "react";
import Link from "next/link";
import { AlertCircle, PackageOpen } from "lucide-react";
import { Button } from "./button";

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
}: {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[2px] border border-dashed border-border-strong bg-surface px-6 py-16 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-surface-subtle text-ink-secondary">
        {icon ?? <PackageOpen className="h-5 w-5" aria-hidden="true" />}
      </div>
      <h3 className="text-base font-medium text-ink">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-ink-secondary">{description}</p>
      {actionLabel && actionHref ? (
        <Link href={actionHref} className="mt-6">
          <Button variant="primary" size="md">
            {actionLabel}
          </Button>
        </Link>
      ) : actionLabel && onAction ? (
        <Button variant="primary" size="md" className="mt-6" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong",
  description = "We could not load this content right now. Please try again.",
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-[2px] border border-danger/25 bg-danger-soft/50 px-6 py-14 text-center"
    >
      <AlertCircle className="mb-3 h-6 w-6 text-danger" aria-hidden="true" />
      <h3 className="text-base font-medium text-ink">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-ink-secondary">{description}</p>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-5" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
