import Link from "next/link";
import { SITE_CONFIG } from "@/config/site";

export function AnnouncementBar({ text }: { text?: string }) {
  const message = text ?? SITE_CONFIG.announcement;
  if (!message) return null;

  return (
    <div className="bg-surface-inverse text-ink-inverse">
      <div className="mx-auto flex h-9 max-w-[1440px] items-center justify-center px-4 text-center">
        <Link
          href="/china-imports"
          className="text-[11px] font-medium tracking-[0.08em] text-ink-inverse/85 hover:text-accent transition-colors truncate"
        >
          {message}
        </Link>
      </div>
    </div>
  );
}
