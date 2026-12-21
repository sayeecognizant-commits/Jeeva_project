import { isSupabaseConfigured } from "@/config/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { sendEmail } from "@/lib/email/resend";
import { assertSameOrigin } from "@/lib/security/csrf";
import { enforceRateLimit } from "@/lib/security/rate-limit";
import { apiErrorResponse, apiSuccess, AppError } from "@/lib/security/errors";
import { contactSchema } from "@/validations/commerce";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    await enforceRateLimit(request, "contact", { limit: 6, windowSeconds: 60 });

    const body = contactSchema.parse(await request.json());
    if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      throw new AppError(503, "DB_NOT_CONFIGURED", "Database service is not configured yet.");
    }

    const derivedSubject =
      body.subject && body.subject.length >= 3
        ? body.subject
        : body.productName
          ? `Product Enquiry: ${body.productName}${body.productCode ? ` (${body.productCode})` : ""}`
          : body.enquiryType === "partner"
            ? `B2B / Partner Enquiry${body.companyName ? ` — ${body.companyName}` : ""}`
            : body.enquiryType === "bulk"
              ? `Bulk Order Enquiry${body.category ? ` — ${body.category}` : ""}`
              : body.enquiryType === "quote"
                ? `Quotation Request${body.category ? ` — ${body.category}` : ""}`
                : "General Showroom Enquiry";

    const detailsLines = [
      `Enquiry Type: ${body.enquiryType}`,
      body.companyName ? `Company / Studio: ${body.companyName}` : null,
      body.category ? `Product Category: ${body.category}` : null,
      body.productName ? `Product: ${body.productName}${body.productCode ? ` (${body.productCode})` : ""}` : null,
      body.quantity ? `Quantity Required: ${body.quantity}` : null,
      body.projectDetails ? `Project Details: ${body.projectDetails}` : null,
      "",
      "Message:",
      body.message,
    ].filter((l) => l !== null);

    const formattedMessage = detailsLines.join("\n");

    const admin = createSupabaseAdminClient();
    const { error } = await admin.from("contact_messages").insert({
      name: body.name,
      email: body.email,
      phone: body.phone || null,
      subject: derivedSubject.slice(0, 140),
      message: formattedMessage,
    });

    if (error) {
      throw new AppError(500, "CONTACT_FAILED", "Could not submit your enquiry right now.");
    }

    // Best-effort notification to sales/support email when Resend is configured
    const supportEmail = process.env.EMAIL_SUPPORT;
    if (supportEmail) {
      await sendEmail({
        to: supportEmail,
        replyTo: body.email,
        subject: `[COREF Enquiry] ${derivedSubject}`,
        html: `<pre style="font-family:monospace;font-size:13px;white-space:pre-wrap;">From: ${body.name} &lt;${body.email}&gt;\nPhone/WhatsApp: ${body.phone || "—"}\n\n${formattedMessage}</pre>`,
        text: `From: ${body.name} <${body.email}>\nPhone/WhatsApp: ${body.phone || "—"}\n\n${formattedMessage}`,
      }).catch(() => {});
    }

    return apiSuccess({ received: true }, { status: 201 });
  } catch (err) {
    return apiErrorResponse(err);
  }
}
