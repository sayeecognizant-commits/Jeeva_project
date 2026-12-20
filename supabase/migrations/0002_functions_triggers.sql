-- ============================================================================
-- COREF Digital Commerce Platform — Migration 0002: Functions & Triggers
-- ============================================================================

-- Helper: Check if a user holds the admin role (SECURITY DEFINER avoids RLS recursion)
CREATE OR REPLACE FUNCTION public.is_admin(check_user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = check_user_id
      AND ur.role = 'admin'
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin(UUID) TO authenticated, service_role;

-- Helper: Auto-update updated_at column
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$;

-- Apply updated_at trigger to all mutable tables
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'profiles', 'categories', 'products', 'product_variants', 'inventory',
    'coupons', 'carts', 'cart_items', 'addresses', 'orders', 'payments',
    'shipments', 'site_settings', 'newsletter_subscribers', 'contact_messages'
  ] LOOP
    EXECUTE format(
      'CREATE TRIGGER trg_%s_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at()',
      tbl, tbl
    );
  END LOOP;
END;
$$;

-- Full-text search vector trigger for products
CREATE OR REPLACE FUNCTION public.update_product_search_vector()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.search_vector :=
    setweight(to_tsvector('english', COALESCE(NEW.name, '')), 'A') ||
    setweight(to_tsvector('english', COALESCE(NEW.sku, '')), 'A') ||
    setweight(to_tsvector('english', COALESCE(NEW.collection_tag, '')), 'B') ||
    setweight(to_tsvector('english', COALESCE(NEW.short_description, '')), 'B') ||
    setweight(to_tsvector('english', COALESCE(NEW.description, '')), 'C');
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_products_search_vector
BEFORE INSERT OR UPDATE OF name, sku, collection_tag, short_description, description
ON public.products
FOR EACH ROW
EXECUTE FUNCTION public.update_product_search_vector();

-- Automatically provision profile + 'customer' role when a Supabase user signs up.
-- Admins are NEVER auto-assigned from signup metadata.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    LOWER(NEW.email),
    COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data ->> 'full_name'), ''), '')
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'customer')
  ON CONFLICT (user_id, role) DO NOTHING;

  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user();

-- Ensure only one default shipping/billing address per user
CREATE OR REPLACE FUNCTION public.ensure_single_default_address()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF NEW.is_default_shipping THEN
    UPDATE public.addresses
    SET is_default_shipping = FALSE
    WHERE user_id = NEW.user_id AND id <> NEW.id AND is_default_shipping = TRUE;
  END IF;
  IF NEW.is_default_billing THEN
    UPDATE public.addresses
    SET is_default_billing = FALSE
    WHERE user_id = NEW.user_id AND id <> NEW.id AND is_default_billing = TRUE;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_addresses_single_default
BEFORE INSERT OR UPDATE ON public.addresses
FOR EACH ROW
EXECUTE FUNCTION public.ensure_single_default_address();

-- Generate readable unique order numbers (e.g., COREF-2026-000101)
CREATE SEQUENCE IF NOT EXISTS public.order_number_seq START 1001;

CREATE OR REPLACE FUNCTION public.generate_order_number()
RETURNS TEXT
LANGUAGE SQL
SET search_path = ''
AS $$
  SELECT 'COREF-' || TO_CHAR(NOW() AT TIME ZONE 'Asia/Kolkata', 'YYYY') || '-' ||
         LPAD(nextval('public.order_number_seq')::TEXT, 6, '0');
$$;

-- Atomic stock reservation (service_role only)
CREATE OR REPLACE FUNCTION public.reserve_inventory(
  p_variant_id UUID,
  p_quantity INTEGER
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_updated INTEGER;
BEGIN
  UPDATE public.inventory
  SET quantity_reserved = quantity_reserved + p_quantity,
      updated_at = NOW()
  WHERE variant_id = p_variant_id
    AND (allow_backorder = TRUE OR (quantity_on_hand - quantity_reserved) >= p_quantity);

  GET DIAGNOSTICS v_updated = ROW_COUNT;
  RETURN v_updated = 1;
END;
$$;

REVOKE ALL ON FUNCTION public.reserve_inventory(UUID, INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reserve_inventory(UUID, INTEGER) TO service_role;

-- Atomic stock release on payment failure / cancellation (service_role only)
CREATE OR REPLACE FUNCTION public.release_inventory(
  p_variant_id UUID,
  p_quantity INTEGER
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  UPDATE public.inventory
  SET quantity_reserved = GREATEST(0, quantity_reserved - p_quantity),
      updated_at = NOW()
  WHERE variant_id = p_variant_id;
END;
$$;

REVOKE ALL ON FUNCTION public.release_inventory(UUID, INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.release_inventory(UUID, INTEGER) TO service_role;

-- Atomic stock commit on verified payment capture (service_role only)
CREATE OR REPLACE FUNCTION public.commit_inventory(
  p_variant_id UUID,
  p_quantity INTEGER
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  UPDATE public.inventory
  SET quantity_on_hand = GREATEST(0, quantity_on_hand - p_quantity),
      quantity_reserved = GREATEST(0, quantity_reserved - p_quantity),
      updated_at = NOW()
  WHERE variant_id = p_variant_id;
END;
$$;

REVOKE ALL ON FUNCTION public.commit_inventory(UUID, INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.commit_inventory(UUID, INTEGER) TO service_role;
