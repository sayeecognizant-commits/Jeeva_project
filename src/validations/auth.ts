import { z } from "zod";
import { normalizeIndianPhone } from "@/lib/utils/slug";

export const indianPhoneSchema = z
  .string()
  .trim()
  .transform(normalizeIndianPhone)
  .refine((val) => /^\+91[6-9][0-9]{9}$/.test(val), {
    message: "Enter a valid 10-digit Indian mobile number.",
  });

export const indianPincodeSchema = z
  .string()
  .trim()
  .regex(/^[1-9][0-9]{5}$/, "Enter a valid 6-digit Indian PIN code.");

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").toLowerCase(),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, "Enter your full name.").max(100),
    email: z.string().trim().email("Enter a valid email address.").toLowerCase(),
    phone: indianPhoneSchema.optional().or(z.literal("")),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(128)
      .regex(/[A-Za-z]/, "Password must include a letter.")
      .regex(/[0-9]/, "Password must include a number."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").toLowerCase(),
});

export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(128)
      .regex(/[A-Za-z]/, "Password must include a letter.")
      .regex(/[0-9]/, "Password must include a number."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name.").max(100),
  phone: indianPhoneSchema.nullable().optional(),
  marketingOptIn: z.boolean().optional(),
});

export const addressSchema = z.object({
  label: z.string().trim().min(1).max(40).default("Home"),
  recipientName: z.string().trim().min(2, "Enter recipient name.").max(100),
  phone: indianPhoneSchema,
  line1: z.string().trim().min(4, "Enter street address / house number.").max(160),
  line2: z.string().trim().max(160).optional().default(""),
  landmark: z.string().trim().max(120).optional().default(""),
  city: z.string().trim().min(2, "Enter city.").max(80),
  state: z.string().trim().min(2, "Select state.").max(80),
  pincode: indianPincodeSchema,
  country: z.literal("IN").default("IN"),
  isDefaultShipping: z.boolean().optional().default(false),
  isDefaultBilling: z.boolean().optional().default(false),
});
