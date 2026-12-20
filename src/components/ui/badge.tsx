import * as React from "react";
import { cn } from "@/lib/utils/cn";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "accent" | "success" | "warning" | "danger" | "outline";
}

const badgeStyles: Record<NonNullable<BadgeProps["variant"]>, string> = {
  default: "bg-surface-subtle text-ink border border-border",
  accent: "bg-accent-soft text-accent border border-accent/25",
  success: "bg-success-soft text-success border border-success/25",
  warning: "bg-warning-soft text-warning border border-warning/25",
  danger: "bg-danger-soft text-danger border border-danger/25",
  outline: "bg-transparent text-ink-secondary border border-border-strong",
};

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-[2px] px-2 py-0.5 text-[11px] font-medium uppercase tracking-[0.06em]",
        badgeStyles[variant],
        className
      )}
      {...props}
    />
  );
}
