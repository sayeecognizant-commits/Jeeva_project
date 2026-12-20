import { z } from "zod";

const publicEnvSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.string().url().default("http://localhost:3000"),
  NEXT_PUBLIC_APP_ENV: z.enum(["development", "staging", "production"]).default("development"),
  NEXT_PUBLIC_CURRENCY: z.literal("INR").default("INR"),
  NEXT_PUBLIC_BRAND_NAME: z.string().min(1).default("COREF"),
  NEXT_PUBLIC_SUPABASE_URL: z.string().url().optional(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1).optional(),
  NEXT_PUBLIC_RAZORPAY_KEY_ID: z.string().min(1).optional(),
});

const serverEnvSchema = publicEnvSchema.extend({
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional(),
  RAZORPAY_KEY_ID: z.string().min(1).optional(),
  RAZORPAY_KEY_SECRET: z.string().min(1).optional(),
  RAZORPAY_WEBHOOK_SECRET: z.string().min(1).optional(),
  RESEND_API_KEY: z.string().min(1).optional(),
  EMAIL_FROM: z.string().min(3).default("COREF <orders@coref.in>"),
  EMAIL_SUPPORT: z.string().email().default("support@coref.in"),
  CART_COOKIE_SECRET: z.string().min(16).optional(),
  RATE_LIMIT_REDIS_URL: z.string().url().optional(),
  RATE_LIMIT_REDIS_TOKEN: z.string().min(1).optional(),
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;
export type ServerEnv = z.infer<typeof serverEnvSchema>;

function emptyToUndefined(value: string | undefined): string | undefined {
  if (!value || value.trim() === "") return undefined;
  return value;
}

export function getPublicEnv(): PublicEnv {
  return publicEnvSchema.parse({
    NEXT_PUBLIC_SITE_URL: emptyToUndefined(process.env.NEXT_PUBLIC_SITE_URL),
    NEXT_PUBLIC_APP_ENV: emptyToUndefined(process.env.NEXT_PUBLIC_APP_ENV),
    NEXT_PUBLIC_CURRENCY: emptyToUndefined(process.env.NEXT_PUBLIC_CURRENCY),
    NEXT_PUBLIC_BRAND_NAME: emptyToUndefined(process.env.NEXT_PUBLIC_BRAND_NAME),
    NEXT_PUBLIC_SUPABASE_URL: emptyToUndefined(process.env.NEXT_PUBLIC_SUPABASE_URL),
    NEXT_PUBLIC_SUPABASE_ANON_KEY: emptyToUndefined(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
    NEXT_PUBLIC_RAZORPAY_KEY_ID: emptyToUndefined(process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID),
  });
}

export function getServerEnv(): ServerEnv {
  return serverEnvSchema.parse({
    NEXT_PUBLIC_SITE_URL: emptyToUndefined(process.env.NEXT_PUBLIC_SITE_URL),
    NEXT_PUBLIC_APP_ENV: emptyToUndefined(process.env.NEXT_PUBLIC_APP_ENV),
    NEXT_PUBLIC_CURRENCY: emptyToUndefined(process.env.NEXT_PUBLIC_CURRENCY),
    NEXT_PUBLIC_BRAND_NAME: emptyToUndefined(process.env.NEXT_PUBLIC_BRAND_NAME),
    NEXT_PUBLIC_SUPABASE_URL: emptyToUndefined(process.env.NEXT_PUBLIC_SUPABASE_URL),
    NEXT_PUBLIC_SUPABASE_ANON_KEY: emptyToUndefined(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
    NEXT_PUBLIC_RAZORPAY_KEY_ID: emptyToUndefined(process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID),
    SUPABASE_SERVICE_ROLE_KEY: emptyToUndefined(process.env.SUPABASE_SERVICE_ROLE_KEY),
    RAZORPAY_KEY_ID: emptyToUndefined(process.env.RAZORPAY_KEY_ID),
    RAZORPAY_KEY_SECRET: emptyToUndefined(process.env.RAZORPAY_KEY_SECRET),
    RAZORPAY_WEBHOOK_SECRET: emptyToUndefined(process.env.RAZORPAY_WEBHOOK_SECRET),
    RESEND_API_KEY: emptyToUndefined(process.env.RESEND_API_KEY),
    EMAIL_FROM: emptyToUndefined(process.env.EMAIL_FROM),
    EMAIL_SUPPORT: emptyToUndefined(process.env.EMAIL_SUPPORT),
    CART_COOKIE_SECRET: emptyToUndefined(process.env.CART_COOKIE_SECRET),
    RATE_LIMIT_REDIS_URL: emptyToUndefined(process.env.RATE_LIMIT_REDIS_URL),
    RATE_LIMIT_REDIS_TOKEN: emptyToUndefined(process.env.RATE_LIMIT_REDIS_TOKEN),
  });
}

function isPlaceholder(value: string): boolean {
  const lower = value.toLowerCase();
  return (
    lower.includes("your-project-ref") ||
    lower.includes("your-supabase-") ||
    lower.includes("your-razorpay-") ||
    lower.includes("xxxxxxxx") ||
    lower.startsWith("replace-with-")
  );
}

export function isSupabaseConfigured(): boolean {
  const url = emptyToUndefined(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const anonKey = emptyToUndefined(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  return Boolean(url && anonKey && !isPlaceholder(url) && !isPlaceholder(anonKey));
}

export function isRazorpayConfigured(): boolean {
  const keyId = emptyToUndefined(process.env.RAZORPAY_KEY_ID);
  const keySecret = emptyToUndefined(process.env.RAZORPAY_KEY_SECRET);
  return Boolean(keyId && keySecret && !isPlaceholder(keyId) && !isPlaceholder(keySecret));
}

export function isResendConfigured(): boolean {
  const key = emptyToUndefined(process.env.RESEND_API_KEY);
  return Boolean(key && !isPlaceholder(key));
}
