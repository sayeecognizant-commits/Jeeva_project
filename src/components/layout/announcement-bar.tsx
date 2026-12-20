import Link from "next/link";
import { SITE_CONFIG } from "@/config/site";

export function AnnouncementBar({ text }: { text?: string }) {
  const message = text ?? SITE_CONFIG.announcement;
  if (!message) return null;

  return (
    <div className="bg-surface-inverse text-ink-inverse">
      <div className="mx-auto flex h-9 max-w-[1400px] items-center justify-center px-4 text-center">
        <Link
          href="/shop"
          className="text-[11px] font-medium tracking-[0.06em] text-ink-inverse/90 hover:text-ink-inverse transition-colors"
        >
          {message}
        </Link>
      </div>
    </div>
  );
}
