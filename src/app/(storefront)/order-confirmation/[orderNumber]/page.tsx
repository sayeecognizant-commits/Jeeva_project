import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;

  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success-soft text-success">
        <CheckCircle2 className="h-7 w-7" />
      </div>
      <p className="mt-6 font-mono text-xs uppercase tracking-[0.16em] text-success">
        Payment Verified
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink">
        Thank you for your order
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
        Your order reference is{" "}
        <span className="font-mono font-semibold text-ink">{decodeURIComponent(orderNumber)}</span>.
        We have started preparing it for dispatch and sent a confirmation email with invoice details.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link href={`/track-order?order=${encodeURIComponent(decodeURIComponent(orderNumber))}`}>
          <Button variant="primary">Track Order</Button>
        </Link>
        <Link href="/account/orders">
          <Button variant="outline">View My Orders</Button>
        </Link>
      </div>
    </div>
  );
}
