import "server-only";

export interface SendEmailInput {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
}

export interface SendEmailResult {
  sent: boolean;
  id?: string;
  reason?: string;
}

/**
 * Sends transactional email via Resend REST API (Workers-compatible fetch).
 * Gracefully degrades without throwing when RESEND_API_KEY is not configured in dev.
 */
export async function sendEmail(input: SendEmailInput): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM ?? "COREF <orders@coref.in>";

  if (!apiKey) {
    console.info("[email] RESEND_API_KEY not configured; skipping email:", {
      to: input.to,
      subject: input.subject,
    });
    return { sent: false, reason: "RESEND_NOT_CONFIGURED" };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: Array.isArray(input.to) ? input.to : [input.to],
        subject: input.subject,
        html: input.html,
        text: input.text,
        reply_to: input.replyTo ?? process.env.EMAIL_SUPPORT,
      }),
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error("[email] Resend error:", res.status, errorText);
      return { sent: false, reason: `RESEND_${res.status}` };
    }

    const data = (await res.json()) as { id?: string };
    return { sent: true, id: data.id };
  } catch (err) {
    console.error("[email] Unexpected send failure:", err);
    return { sent: false, reason: "NETWORK_ERROR" };
  }
}
