import Link from "next/link";
import { CorefLogo } from "@/components/ui/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 py-12">
      <Link href="/" className="mb-8">
        <CorefLogo />
      </Link>
      <div className="w-full max-w-md rounded-[2px] border border-border bg-surface p-7 sm:p-8 shadow-sm">
        {children}
      </div>
      <p className="mt-6 text-xs text-ink-muted">
        <Link href="/" className="hover:text-ink underline underline-offset-4">
          Return to storefront
        </Link>
      </p>
    </div>
  );
}
