import { describe, it, expect } from "vitest";
import { indianPhoneSchema, indianPincodeSchema, registerSchema } from "@/validations/auth";
import { checkoutSchema } from "@/validations/commerce";

describe("Indian commerce Zod validation", () => {
  it("normalizes valid Indian mobile numbers to +91 format", () => {
    expect(indianPhoneSchema.parse("9876543210")).toBe("+919876543210");
    expect(indianPhoneSchema.parse("09876543210")).toBe("+919876543210");
    expect(indianPhoneSchema.parse("+91 98765 43210")).toBe("+919876543210");
    expect(indianPhoneSchema.safeParse("1234567890").success).toBe(false);
  });

  it("validates 6-digit Indian PIN codes", () => {
    expect(indianPincodeSchema.parse("560038")).toBe("560038");
    expect(indianPincodeSchema.safeParse("060038").success).toBe(false);
    expect(indianPincodeSchema.safeParse("56003").success).toBe(false);
  });

  it("rejects mismatched registration passwords", () => {
    const res = registerSchema.safeParse({
      fullName: "Test User",
      email: "test@example.in",
      password: "Password1",
      confirmPassword: "Password2",
    });
    expect(res.success).toBe(false);
  });

  it("ignores extra client-submitted price fields during checkout parsing", () => {
    const res = checkoutSchema.parse({
      customerName: "Ananya Rao",
      customerEmail: "ananya@example.in",
      customerPhone: "9876543210",
      totalPaise: 1, // Attacker attempt — must be stripped by Zod
      shippingAddress: {
        recipientName: "Ananya Rao",
        phone: "9876543210",
        line1: "42 Indiranagar 100ft Rd",
        city: "Bengaluru",
        state: "Karnataka",
        pincode: "560038",
      },
    });
    expect("totalPaise" in res).toBe(false);
    expect(res.customerPhone).toBe("+919876543210");
  });
});
