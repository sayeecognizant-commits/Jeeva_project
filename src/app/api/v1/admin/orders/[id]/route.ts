import { requireAdmin } from "@/lib/security/auth-guard";
import { assertSameOrigin } from "@/lib/security/csrf";
import { getClientIp } from "@/lib/security/rate-limit";
import { apiErrorResponse, apiSuccess, AppError } from "@/lib/security/errors";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { sendEmail } from "@/lib/email/resend";
import { buildOrderShippedEmail, buildOrderStatusEmail } from "@/lib/email/templates";
import { logAdminAction } from "@/services/audit.service";
import { adminOrderUpdateSchema } from "@/validations/commerce";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    assertSameOrigin(request);
    const adminUser = await requireAdmin(request);
    const { id } = await context.params;
    const body = adminOrderUpdateSchema.parse(await request.json());

    const admin = createSupabaseAdminClient();
    const { data: order, error: fetchErr } = await admin
      .from("orders")
      .select("id, order_number, customer_name, customer_email, status")
      .eq("id", id)
      .maybeSingle();

    if (fetchErr || !order) {
      throw new AppError(404, "ORDER_NOT_FOUND", "Order not found.");
    }

    if (body.status || body.adminNotes !== undefined || body.cancellationReason !== undefined) {
      await admin
        .from("orders")
        .update({
          ...(body.status ? { status: body.status } : {}),
          ...(body.adminNotes !== undefined ? { admin_notes: body.adminNotes } : {}),
          ...(body.cancellationReason !== undefined
            ? { cancellation_reason: body.cancellationReason }
            : {}),
          ...(body.status === "cancelled" ? { cancelled_at: new Date().toISOString() } : {}),
        })
        .eq("id", order.id);
    }

    if (body.shipment && body.shipment.trackingNumber) {
      await admin.from("shipments").insert({
        order_id: order.id,
        carrier: body.shipment.carrier,
        tracking_number: body.shipment.trackingNumber,
        tracking_url: body.shipment.trackingUrl || null,
        status: body.shipment.status,
        shipped_at: new Date().toISOString(),
        notes: body.shipment.notes ?? null,
      });

      const shippedEmail = buildOrderShippedEmail({
        customerName: order.customer_name,
        orderNumber: order.order_number,
        carrier: body.shipment.carrier,
        trackingNumber: body.shipment.trackingNumber,
        trackingUrl: body.shipment.trackingUrl,
      });
      await sendEmail({
        to: order.customer_email,
        subject: shippedEmail.subject,
        html: shippedEmail.html,
      });
    } else if (body.status && body.status !== order.status) {
      const statusEmail = buildOrderStatusEmail({
        customerName: order.customer_name,
        orderNumber: order.order_number,
        statusLabel: body.status.replaceAll("_", " "),
      });
      await sendEmail({
        to: order.customer_email,
        subject: statusEmail.subject,
        html: statusEmail.html,
      });
    }

    await logAdminAction({
      actorUserId: adminUser.id,
      action: "order.update",
      entityType: "order",
      entityId: order.id,
      metadata: {
        previousStatus: order.status,
        newStatus: body.status,
        hasShipment: Boolean(body.shipment),
      },
      ipAddress: getClientIp(request),
    });

    return apiSuccess({ updated: true, orderId: order.id });
  } catch (err) {
    return apiErrorResponse(err);
  }
}
