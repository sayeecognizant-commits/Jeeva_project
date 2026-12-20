import { isRazorpayConfigured, isResendConfigured, isSupabaseConfigured } from "@/config/env";
import { apiSuccess } from "@/lib/security/errors";

export async function GET() {
  return apiSuccess({
    service: "coref-commerce",
    status: "ok",
    timestamp: new Date().toISOString(),
    integrations: {
      supabase: isSupabaseConfigured(),
      razorpay: isRazorpayConfigured(),
      resend: isResendConfigured(),
    },
  });
}
