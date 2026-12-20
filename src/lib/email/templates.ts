import { formatINR } from "@/lib/utils/currency";
import { SITE_CONFIG } from "@/config/site";

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function layout(title: string, bodyHtml: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#FAF9F6;color:#141413;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#FAF9F6;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;background:#FFFFFF;border:1px solid #E5E2DC;">
          <tr>
            <td style="padding:28px 32px;border-bottom:1px solid #E5E2DC;">
              <span style="font-size:16px;font-weight:700;letter-spacing:0.22em;color:#141413;">${escapeHtml(SITE_CONFIG.name)}</span>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              <h1 style="margin:0 0 16px;font-size:20px;font-weight:600;color:#141413;">${escapeHtml(title)}</h1>
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="padding:20px 32px;border-top:1px solid #E5E2DC;font-size:12px;color:#78716C;line-height:1.6;">
              ${escapeHtml(SITE_CONFIG.legalName)} · ${escapeHtml(SITE_CONFIG.location)}<br/>
              Questions? Reply to ${escapeHtml(SITE_CONFIG.supportEmail)}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildOrderConfirmationEmail(params: {
  customerName: string;
  orderNumber: string;
  totalPaise: number;
  items: Array<{ name: string; variant: string; quantity: number; lineTotalPaise: number }>;
  trackUrl: string;
}): { subject: string; html: string } {
  const rows = params.items
    .map(
      (i) => `<tr>
        <td style="padding:10px 0;border-bottom:1px solid #F2F0EB;font-size:14px;">
          ${escapeHtml(i.name)}<br/>
          <span style="font-size:12px;color:#78716C;">${escapeHtml(i.variant)} × ${i.quantity}</span>
        </td>
        <td align="right" style="padding:10px 0;border-bottom:1px solid #F2F0EB;font-size:14px;font-family:monospace;">
          ${escapeHtml(formatINR(i.lineTotalPaise))}
        </td>
      </tr>`
    )
    .join("");

  return {
    subject: `Order confirmed — ${params.orderNumber}`,
    html: layout(
      "Thank you for your order",
      `<p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#57534E;">
        Hi ${escapeHtml(params.customerName)}, your payment has been verified and order <strong>${escapeHtml(params.orderNumber)}</strong> is confirmed. We will email your tracking details once dispatched.
      </p>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:20px 0;">
        ${rows}
        <tr>
          <td style="padding:14px 0 0;font-size:14px;font-weight:600;">Total Paid (incl. GST)</td>
          <td align="right" style="padding:14px 0 0;font-size:15px;font-weight:600;font-family:monospace;">${escapeHtml(formatINR(params.totalPaise))}</td>
        </tr>
      </table>
      <p style="margin:24px 0 0;">
        <a href="${escapeHtml(params.trackUrl)}" style="display:inline-block;padding:12px 24px;background:#141413;color:#FFFFFF;text-decoration:none;font-size:13px;font-weight:500;letter-spacing:0.04em;">Track Order</a>
      </p>`
    ),
  };
}

export function buildOrderShippedEmail(params: {
  customerName: string;
  orderNumber: string;
  carrier: string;
  trackingNumber: string;
  trackingUrl?: string | null;
}): { subject: string; html: string } {
  const link = params.trackingUrl
    ? `<p style="margin:24px 0 0;"><a href="${escapeHtml(params.trackingUrl)}" style="display:inline-block;padding:12px 24px;background:#141413;color:#FFFFFF;text-decoration:none;font-size:13px;font-weight:500;">Track Shipment</a></p>`
    : "";
  return {
    subject: `Your COREF order ${params.orderNumber} has shipped`,
    html: layout(
      "On its way to you",
      `<p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#57534E;">
        Hi ${escapeHtml(params.customerName)}, your order <strong>${escapeHtml(params.orderNumber)}</strong> has been dispatched via <strong>${escapeHtml(params.carrier)}</strong>.
      </p>
      <p style="margin:0;padding:14px 16px;background:#FAF9F6;border:1px solid #E5E2DC;font-family:monospace;font-size:13px;">
        Tracking #: ${escapeHtml(params.trackingNumber)}
      </p>
      ${link}`
    ),
  };
}

export function buildOrderStatusEmail(params: {
  customerName: string;
  orderNumber: string;
  statusLabel: string;
  note?: string;
}): { subject: string; html: string } {
  return {
    subject: `Order update (${params.statusLabel}) — ${params.orderNumber}`,
    html: layout(
      `Order ${params.statusLabel}`,
      `<p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#57534E;">
        Hi ${escapeHtml(params.customerName)}, the status of your order <strong>${escapeHtml(params.orderNumber)}</strong> has been updated to <strong>${escapeHtml(params.statusLabel)}</strong>.
      </p>
      ${params.note ? `<p style="margin:0;font-size:14px;color:#57534E;line-height:1.6;">${escapeHtml(params.note)}</p>` : ""}`
    ),
  };
}
