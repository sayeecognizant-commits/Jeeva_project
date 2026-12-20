export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type AppRole = "customer" | "admin";
export type OrderStatus =
  | "pending_payment"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";
export type PaymentStatus =
  | "pending"
  | "authorized"
  | "paid"
  | "failed"
  | "partially_refunded"
  | "refunded";
export type PaymentTxStatus = "created" | "authorized" | "captured" | "failed" | "refunded";
export type DiscountType = "percentage" | "fixed_amount";
export type ShipmentStatus =
  | "pending"
  | "packed"
  | "shipped"
  | "in_transit"
  | "out_for_delivery"
  | "delivered"
  | "returned";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string;
          email: string;
          phone: string | null;
          avatar_url: string | null;
          marketing_opt_in: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string;
          email: string;
          phone?: string | null;
          avatar_url?: string | null;
          marketing_opt_in?: boolean;
        };
        Update: {
          full_name?: string;
          phone?: string | null;
          avatar_url?: string | null;
          marketing_opt_in?: boolean;
        };
        Relationships: [];
      };
      user_roles: {
        Row: {
          id: string;
          user_id: string;
          role: AppRole;
          granted_by: string | null;
          created_at: string;
        };
        Insert: {
          user_id: string;
          role?: AppRole;
          granted_by?: string | null;
        };
        Update: {
          role?: AppRole;
        };
        Relationships: [];
      };
      categories: {
        Row: {
          id: string;
          parent_id: string | null;
          name: string;
          slug: string;
          description: string;
          image_url: string | null;
          image_storage_path: string | null;
          sort_order: number;
          is_active: boolean;
          seo_title: string | null;
          seo_description: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          parent_id?: string | null;
          name: string;
          slug: string;
          description?: string;
          image_url?: string | null;
          image_storage_path?: string | null;
          sort_order?: number;
          is_active?: boolean;
          seo_title?: string | null;
          seo_description?: string | null;
        };
        Update: {
          parent_id?: string | null;
          name?: string;
          slug?: string;
          description?: string;
          image_url?: string | null;
          image_storage_path?: string | null;
          sort_order?: number;
          is_active?: boolean;
          seo_title?: string | null;
          seo_description?: string | null;
        };
        Relationships: [];
      };
      products: {
        Row: {
          id: string;
          category_id: string | null;
          name: string;
          slug: string;
          sku: string;
          short_description: string;
          description: string;
          specs: Json;
          price_paise: number;
          compare_at_price_paise: number | null;
          tax_rate_bps: number;
          is_active: boolean;
          is_featured: boolean;
          is_best_seller: boolean;
          is_new_arrival: boolean;
          collection_tag: string | null;
          seo_title: string | null;
          seo_description: string | null;
          deleted_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          category_id?: string | null;
          name: string;
          slug: string;
          sku: string;
          short_description?: string;
          description?: string;
          specs?: Json;
          price_paise: number;
          compare_at_price_paise?: number | null;
          tax_rate_bps?: number;
          is_active?: boolean;
          is_featured?: boolean;
          is_best_seller?: boolean;
          is_new_arrival?: boolean;
          collection_tag?: string | null;
          seo_title?: string | null;
          seo_description?: string | null;
          deleted_at?: string | null;
        };
        Update: {
          category_id?: string | null;
          name?: string;
          slug?: string;
          sku?: string;
          short_description?: string;
          description?: string;
          specs?: Json;
          price_paise?: number;
          compare_at_price_paise?: number | null;
          tax_rate_bps?: number;
          is_active?: boolean;
          is_featured?: boolean;
          is_best_seller?: boolean;
          is_new_arrival?: boolean;
          collection_tag?: string | null;
          seo_title?: string | null;
          seo_description?: string | null;
          deleted_at?: string | null;
        };
        Relationships: [];
      };
      product_variants: {
        Row: {
          id: string;
          product_id: string;
          sku: string;
          title: string;
          options: Json;
          price_paise: number;
          compare_at_price_paise: number | null;
          weight_grams: number;
          is_active: boolean;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          sku: string;
          title: string;
          options?: Json;
          price_paise: number;
          compare_at_price_paise?: number | null;
          weight_grams?: number;
          is_active?: boolean;
          sort_order?: number;
        };
        Update: {
          sku?: string;
          title?: string;
          options?: Json;
          price_paise?: number;
          compare_at_price_paise?: number | null;
          weight_grams?: number;
          is_active?: boolean;
          sort_order?: number;
        };
        Relationships: [];
      };
      product_images: {
        Row: {
          id: string;
          product_id: string;
          variant_id: string | null;
          url: string;
          storage_path: string | null;
          alt_text: string;
          sort_order: number;
          is_primary: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          variant_id?: string | null;
          url: string;
          storage_path?: string | null;
          alt_text?: string;
          sort_order?: number;
          is_primary?: boolean;
        };
        Update: {
          variant_id?: string | null;
          url?: string;
          storage_path?: string | null;
          alt_text?: string;
          sort_order?: number;
          is_primary?: boolean;
        };
        Relationships: [];
      };
      inventory: {
        Row: {
          variant_id: string;
          quantity_on_hand: number;
          quantity_reserved: number;
          low_stock_threshold: number;
          allow_backorder: boolean;
          updated_at: string;
        };
        Insert: {
          variant_id: string;
          quantity_on_hand?: number;
          quantity_reserved?: number;
          low_stock_threshold?: number;
          allow_backorder?: boolean;
        };
        Update: {
          quantity_on_hand?: number;
          quantity_reserved?: number;
          low_stock_threshold?: number;
          allow_backorder?: boolean;
        };
        Relationships: [];
      };
      coupons: {
        Row: {
          id: string;
          code: string;
          description: string;
          discount_type: DiscountType;
          discount_value: number;
          min_order_paise: number;
          max_discount_paise: number | null;
          usage_limit_total: number | null;
          usage_limit_per_user: number | null;
          times_used: number;
          starts_at: string;
          expires_at: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          code: string;
          description?: string;
          discount_type: DiscountType;
          discount_value: number;
          min_order_paise?: number;
          max_discount_paise?: number | null;
          usage_limit_total?: number | null;
          usage_limit_per_user?: number | null;
          starts_at?: string;
          expires_at?: string | null;
          is_active?: boolean;
        };
        Update: {
          code?: string;
          description?: string;
          discount_type?: DiscountType;
          discount_value?: number;
          min_order_paise?: number;
          max_discount_paise?: number | null;
          usage_limit_total?: number | null;
          usage_limit_per_user?: number | null;
          times_used?: number;
          starts_at?: string;
          expires_at?: string | null;
          is_active?: boolean;
        };
        Relationships: [];
      };
      carts: {
        Row: {
          id: string;
          user_id: string | null;
          guest_token_hash: string | null;
          coupon_id: string | null;
          currency: string;
          expires_at: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          guest_token_hash?: string | null;
          coupon_id?: string | null;
          currency?: string;
          expires_at?: string;
        };
        Update: {
          user_id?: string | null;
          guest_token_hash?: string | null;
          coupon_id?: string | null;
          expires_at?: string;
        };
        Relationships: [];
      };
      cart_items: {
        Row: {
          id: string;
          cart_id: string;
          variant_id: string;
          quantity: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          cart_id: string;
          variant_id: string;
          quantity: number;
        };
        Update: {
          quantity?: number;
        };
        Relationships: [];
      };
      addresses: {
        Row: {
          id: string;
          user_id: string;
          label: string;
          recipient_name: string;
          phone: string;
          line1: string;
          line2: string;
          landmark: string;
          city: string;
          state: string;
          pincode: string;
          country: string;
          is_default_shipping: boolean;
          is_default_billing: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          label?: string;
          recipient_name: string;
          phone: string;
          line1: string;
          line2?: string;
          landmark?: string;
          city: string;
          state: string;
          pincode: string;
          country?: string;
          is_default_shipping?: boolean;
          is_default_billing?: boolean;
        };
        Update: {
          label?: string;
          recipient_name?: string;
          phone?: string;
          line1?: string;
          line2?: string;
          landmark?: string;
          city?: string;
          state?: string;
          pincode?: string;
          is_default_shipping?: boolean;
          is_default_billing?: boolean;
        };
        Relationships: [];
      };
      orders: {
        Row: {
          id: string;
          order_number: string;
          user_id: string | null;
          customer_name: string;
          customer_email: string;
          customer_phone: string;
          status: OrderStatus;
          payment_status: PaymentStatus;
          currency: string;
          subtotal_paise: number;
          discount_paise: number;
          shipping_paise: number;
          tax_paise: number;
          total_paise: number;
          coupon_code_snapshot: string | null;
          shipping_address_snapshot: Json;
          billing_address_snapshot: Json;
          customer_notes: string | null;
          admin_notes: string | null;
          idempotency_key: string | null;
          placed_at: string;
          paid_at: string | null;
          cancelled_at: string | null;
          cancellation_reason: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          order_number: string;
          user_id?: string | null;
          customer_name: string;
          customer_email: string;
          customer_phone: string;
          status?: OrderStatus;
          payment_status?: PaymentStatus;
          currency?: string;
          subtotal_paise: number;
          discount_paise?: number;
          shipping_paise?: number;
          tax_paise?: number;
          total_paise: number;
          coupon_code_snapshot?: string | null;
          shipping_address_snapshot: Json;
          billing_address_snapshot: Json;
          customer_notes?: string | null;
          admin_notes?: string | null;
          idempotency_key?: string | null;
          paid_at?: string | null;
          cancelled_at?: string | null;
          cancellation_reason?: string | null;
        };
        Update: {
          status?: OrderStatus;
          payment_status?: PaymentStatus;
          admin_notes?: string | null;
          paid_at?: string | null;
          cancelled_at?: string | null;
          cancellation_reason?: string | null;
        };
        Relationships: [];
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_id: string | null;
          variant_id: string | null;
          product_name_snapshot: string;
          variant_title_snapshot: string;
          sku_snapshot: string;
          image_url_snapshot: string | null;
          unit_price_paise: number;
          quantity: number;
          tax_rate_bps: number;
          tax_amount_paise: number;
          line_total_paise: number;
          created_at: string;
        };
        Insert: {
          order_id: string;
          product_id?: string | null;
          variant_id?: string | null;
          product_name_snapshot: string;
          variant_title_snapshot: string;
          sku_snapshot: string;
          image_url_snapshot?: string | null;
          unit_price_paise: number;
          quantity: number;
          tax_rate_bps?: number;
          tax_amount_paise?: number;
          line_total_paise: number;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      payments: {
        Row: {
          id: string;
          order_id: string;
          provider: string;
          provider_order_id: string;
          provider_payment_id: string | null;
          amount_paise: number;
          refunded_amount_paise: number;
          currency: string;
          status: PaymentTxStatus;
          method: string | null;
          error_code: string | null;
          error_description: string | null;
          signature_verified: boolean;
          captured_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          order_id: string;
          provider?: string;
          provider_order_id: string;
          provider_payment_id?: string | null;
          amount_paise: number;
          refunded_amount_paise?: number;
          currency?: string;
          status?: PaymentTxStatus;
          method?: string | null;
          error_code?: string | null;
          error_description?: string | null;
          signature_verified?: boolean;
          captured_at?: string | null;
        };
        Update: {
          provider_payment_id?: string | null;
          refunded_amount_paise?: number;
          status?: PaymentTxStatus;
          method?: string | null;
          error_code?: string | null;
          error_description?: string | null;
          signature_verified?: boolean;
          captured_at?: string | null;
        };
        Relationships: [];
      };
      payment_events: {
        Row: {
          id: string;
          payment_id: string | null;
          provider: string;
          event_id: string;
          event_type: string;
          signature_valid: boolean;
          payload: Json;
          processing_status: "received" | "processed" | "ignored" | "failed";
          error_message: string | null;
          processed_at: string | null;
          created_at: string;
        };
        Insert: {
          payment_id?: string | null;
          provider?: string;
          event_id: string;
          event_type: string;
          signature_valid?: boolean;
          payload: Json;
          processing_status?: "received" | "processed" | "ignored" | "failed";
          error_message?: string | null;
          processed_at?: string | null;
        };
        Update: {
          payment_id?: string | null;
          processing_status?: "received" | "processed" | "ignored" | "failed";
          error_message?: string | null;
          processed_at?: string | null;
        };
        Relationships: [];
      };
      coupon_redemptions: {
        Row: {
          id: string;
          coupon_id: string;
          order_id: string;
          user_id: string | null;
          discount_applied_paise: number;
          redeemed_at: string;
        };
        Insert: {
          coupon_id: string;
          order_id: string;
          user_id?: string | null;
          discount_applied_paise: number;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      shipments: {
        Row: {
          id: string;
          order_id: string;
          carrier: string;
          tracking_number: string;
          tracking_url: string | null;
          status: ShipmentStatus;
          notes: string | null;
          shipped_at: string | null;
          estimated_delivery_at: string | null;
          delivered_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          order_id: string;
          carrier?: string;
          tracking_number?: string;
          tracking_url?: string | null;
          status?: ShipmentStatus;
          notes?: string | null;
          shipped_at?: string | null;
          estimated_delivery_at?: string | null;
          delivered_at?: string | null;
        };
        Update: {
          carrier?: string;
          tracking_number?: string;
          tracking_url?: string | null;
          status?: ShipmentStatus;
          notes?: string | null;
          shipped_at?: string | null;
          estimated_delivery_at?: string | null;
          delivered_at?: string | null;
        };
        Relationships: [];
      };
      site_settings: {
        Row: {
          key: string;
          value: Json;
          description: string;
          is_public: boolean;
          updated_by: string | null;
          updated_at: string;
        };
        Insert: {
          key: string;
          value: Json;
          description?: string;
          is_public?: boolean;
          updated_by?: string | null;
        };
        Update: {
          value?: Json;
          description?: string;
          is_public?: boolean;
          updated_by?: string | null;
        };
        Relationships: [];
      };
      audit_logs: {
        Row: {
          id: string;
          actor_user_id: string | null;
          action: string;
          entity_type: string;
          entity_id: string | null;
          metadata: Json;
          ip_address: string | null;
          created_at: string;
        };
        Insert: {
          actor_user_id?: string | null;
          action: string;
          entity_type: string;
          entity_id?: string | null;
          metadata?: Json;
          ip_address?: string | null;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      newsletter_subscribers: {
        Row: {
          id: string;
          email: string;
          status: "subscribed" | "unsubscribed";
          source: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          email: string;
          status?: "subscribed" | "unsubscribed";
          source?: string;
        };
        Update: {
          status?: "subscribed" | "unsubscribed";
        };
        Relationships: [];
      };
      contact_messages: {
        Row: {
          id: string;
          name: string;
          email: string;
          phone: string | null;
          subject: string;
          message: string;
          status: "new" | "in_progress" | "resolved";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          name: string;
          email: string;
          phone?: string | null;
          subject: string;
          message: string;
          status?: "new" | "in_progress" | "resolved";
        };
        Update: {
          status?: "new" | "in_progress" | "resolved";
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_admin: {
        Args: { check_user_id?: string };
        Returns: boolean;
      };
      generate_order_number: {
        Args: Record<string, never>;
        Returns: string;
      };
      reserve_inventory: {
        Args: { p_variant_id: string; p_quantity: number };
        Returns: boolean;
      };
      release_inventory: {
        Args: { p_variant_id: string; p_quantity: number };
        Returns: undefined;
      };
      commit_inventory: {
        Args: { p_variant_id: string; p_quantity: number };
        Returns: undefined;
      };
    };
    Enums: {
      app_role: AppRole;
      order_status: OrderStatus;
      payment_status: PaymentStatus;
      payment_tx_status: PaymentTxStatus;
      discount_type: DiscountType;
      shipment_status: ShipmentStatus;
    };
    CompositeTypes: Record<string, never>;
  };
}
