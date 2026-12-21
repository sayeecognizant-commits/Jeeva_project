import { cn } from "@/lib/utils/cn";

/**
 * Refined architectural monogram & serif wordmark for COREF.
 * Replace with final supplied brand SVG inside `/public/brand/` if needed.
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
            stroke="currentColor"
            strokeWidth="1.25"
          />
          <path
            d="M15.5 7.5H8.5V16.5H15.5"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <rect x="13" y="10.75" width="3" height="2.5" fill="#B69A70" />
        </svg>
      )}
      <span className="font-serif text-[20px] font-semibold tracking-[0.26em] leading-none">
        COREF
      </span>
    </span>
  );
}
