import * as React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger" | "accent";
  size?: "sm" | "md" | "lg" | "icon";
  isLoading?: boolean;
}

const variantStyles: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary:
    "bg-ink text-ink-inverse border border-ink hover:bg-[#2a2926] active:bg-[#0c0c0b]",
  secondary:
    "bg-surface-subtle text-ink border border-border hover:bg-[#e8e5de] hover:border-border-strong",
  outline:
    "bg-transparent text-ink border border-border-strong hover:bg-surface-subtle hover:border-ink",
  ghost:
    "bg-transparent text-ink-secondary border border-transparent hover:text-ink hover:bg-surface-subtle",
  danger:
    "bg-danger text-white border border-danger hover:bg-[#822122]",
  accent:
    "bg-accent text-white border border-accent hover:bg-accent-hover",
};

const sizeStyles: Record<NonNullable<ButtonProps["size"]>, string> = {
  sm: "h-9 px-3.5 text-xs tracking-wide",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-7 text-sm tracking-wide",
  icon: "h-10 w-10 p-0",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      isLoading = false,
      disabled,
      children,
      type = "button",
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-[2px] font-medium transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap",
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        {...props}
      >
        {isLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
