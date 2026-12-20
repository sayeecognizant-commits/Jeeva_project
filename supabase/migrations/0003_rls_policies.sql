-- ============================================================================
-- COREF Digital Commerce Platform — Migration 0003: Row Level Security (RLS)
-- Default posture: DENY ALL unless explicitly allowed by policy below.
-- ============================================================================

-- Enable RLS on EVERY table
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupon_redemptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- ---- profiles ----
CREATE POLICY profiles_select_own ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin());
CREATE POLICY profiles_update_own ON public.profiles
  FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY profiles_admin_update ON public.profiles
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ---- user_roles (admin/service-role write only) ----
CREATE POLICY user_roles_select_own ON public.user_roles
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY user_roles_admin_manage ON public.user_roles
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ---- categories ----
CREATE POLICY categories_public_read ON public.categories
  FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY categories_admin_manage ON public.categories
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ---- products ----
CREATE POLICY products_public_read ON public.products
  FOR SELECT USING ((is_active = TRUE AND deleted_at IS NULL) OR public.is_admin());
CREATE POLICY products_admin_manage ON public.products
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ---- product_variants ----
CREATE POLICY variants_public_read ON public.product_variants
  FOR SELECT USING (
    public.is_admin() OR (
      is_active = TRUE AND EXISTS (
        SELECT 1 FROM public.products p
        WHERE p.id = product_variants.product_id
          AND p.is_active = TRUE AND p.deleted_at IS NULL
      )
    )
  );
CREATE POLICY variants_admin_manage ON public.product_variants
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ---- product_images ----
CREATE POLICY images_public_read ON public.product_images
  FOR SELECT USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_images.product_id
        AND p.is_active = TRUE AND p.deleted_at IS NULL
    )
  );
CREATE POLICY images_admin_manage ON public.product_images
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ---- inventory ----
CREATE POLICY inventory_public_read ON public.inventory
  FOR SELECT USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.product_variants v
      JOIN public.products p ON p.id = v.product_id
      WHERE v.id = inventory.variant_id
        AND v.is_active = TRUE AND p.is_active = TRUE AND p.deleted_at IS NULL
    )
  );
CREATE POLICY inventory_admin_manage ON public.inventory
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ---- coupons (prevent enumeration: admin only; validated server-side) ----
CREATE POLICY coupons_admin_manage ON public.coupons
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ---- carts (authenticated owner only; guest carts go via server API) ----
CREATE POLICY carts_owner_manage ON public.carts
  FOR ALL USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

-- ---- cart_items ----
CREATE POLICY cart_items_owner_manage ON public.cart_items
  FOR ALL USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.carts c
      WHERE c.id = cart_items.cart_id AND c.user_id = auth.uid()
    )
  )
  WITH CHECK (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.carts c
      WHERE c.id = cart_items.cart_id AND c.user_id = auth.uid()
    )
  );

-- ---- addresses ----
CREATE POLICY addresses_owner_manage ON public.addresses
  FOR ALL USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

-- ---- orders (customers can only READ their own; all writes happen server-side) ----
CREATE POLICY orders_select_own ON public.orders
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY orders_admin_manage ON public.orders
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ---- order_items ----
CREATE POLICY order_items_select_own ON public.order_items
  FOR SELECT USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_items.order_id AND o.user_id = auth.uid()
    )
  );
CREATE POLICY order_items_admin_manage ON public.order_items
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ---- payments (customers can read own; writes strictly service-role) ----
CREATE POLICY payments_select_own ON public.payments
  FOR SELECT USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = payments.order_id AND o.user_id = auth.uid()
    )
  );
CREATE POLICY payments_admin_read ON public.payments
  FOR SELECT USING (public.is_admin());

-- ---- payment_events (admin read only; writes strictly service-role) ----
CREATE POLICY payment_events_admin_read ON public.payment_events
  FOR SELECT USING (public.is_admin());

-- ---- coupon_redemptions ----
CREATE POLICY coupon_redemptions_select_own ON public.coupon_redemptions
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY coupon_redemptions_admin_read ON public.coupon_redemptions
  FOR SELECT USING (public.is_admin());

-- ---- shipments ----
CREATE POLICY shipments_select_own ON public.shipments
  FOR SELECT USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = shipments.order_id AND o.user_id = auth.uid()
    )
  );
CREATE POLICY shipments_admin_manage ON public.shipments
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ---- site_settings ----
CREATE POLICY site_settings_public_read ON public.site_settings
  FOR SELECT USING (is_public = TRUE OR public.is_admin());
CREATE POLICY site_settings_admin_manage ON public.site_settings
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ---- audit_logs (admin read only; append via service role) ----
CREATE POLICY audit_logs_admin_read ON public.audit_logs
  FOR SELECT USING (public.is_admin());

-- ---- newsletter_subscribers (insert via server API; admin read/update) ----
CREATE POLICY newsletter_admin_manage ON public.newsletter_subscribers
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ---- contact_messages (insert via server API; admin manage) ----
CREATE POLICY contact_admin_manage ON public.contact_messages
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
