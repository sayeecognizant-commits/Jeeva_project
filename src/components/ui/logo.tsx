import { cn } from "@/lib/utils/cn";

/**
 * Placeholder COREF architectural monogram + wordmark.
 * Replace with final supplied brand SVGs inside `/public/brand/` when ready.
 */
export function CorefLogo({
  className,
  inverted = false,
  showMark = true,
}: {
  className?: string;
  inverted?: boolean;
  showMark?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2.5 select-none",
        inverted ? "text-ink-inverse" : "text-ink",
        className
      )}
    >
      {showMark && (
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="shrink-0"
        >
          <rect
            x="2"
            y="2"
            width="20"
            height="20"
            rx="1.5"
            stroke="currentColor"
            strokeWidth="1.75"
          />
          <rect x="6.5" y="6.5" width="7" height="11" fill="currentColor" />
          <rect
            x="15.5"
            y="6.5"
            width="2"
            height="5"
            fill={inverted ? "#C9A673" : "#8C6A3F"}
          />
        </svg>
      )}
      <span className="text-[15px] font-semibold tracking-[0.24em] leading-none">
        COREF
      </span>
    </span>
  );
}
