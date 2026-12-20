import type { AppRole, OrderStatus, PaymentStatus, ShipmentStatus } from "./database";

export interface CategorySummary {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string | null;
  sortOrder: number;
  isActive: boolean;
  productCount?: number;
  seoTitle?: string | null;
  seoDescription?: string | null;
}

export interface ProductImageView {
  id: string;
  url: string;
  altText: string;
  sortOrder: number;
  isPrimary: boolean;
  variantId: string | null;
}

export interface ProductVariantView {
  id: string;
  productId: string;
  sku: string;
  title: string;
  options: Record<string, string>;
  pricePaise: number;
  compareAtPricePaise: number | null;
  weightGrams: number;
  isActive: boolean;
  quantityAvailable: number;
  lowStockThreshold: number;
  allowBackorder: boolean;
}

export interface ProductView {
  id: string;
  categoryId: string | null;
  categoryName: string | null;
  categorySlug: string | null;
  name: string;
  slug: string;
  sku: string;
  shortDescription: string;
  description: string;
  specs: Record<string, string>;
  pricePaise: number;
  compareAtPricePaise: number | null;
  taxRateBps: number;
  isActive: boolean;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  collectionTag: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  images: ProductImageView[];
  variants: ProductVariantView[];
  inStock: boolean;
  totalStock: number;
  createdAt: string;
}

export interface CartItemView {
  id: string;
  variantId: string;
  productId: string;
  productName: string;
  productSlug: string;
  variantTitle: string;
  sku: string;
  imageUrl: string | null;
  unitPricePaise: number;
  compareAtPricePaise: number | null;
  quantity: number;
  lineTotalPaise: number;
  maxAvailable: number;
  inStock: boolean;
  taxRateBps: number;
}

export interface CartTotals {
  subtotalPaise: number;
  discountPaise: number;
  shippingPaise: number;
  taxPaise: number;
  totalPaise: number;
  freeShippingThresholdPaise: number;
  amountToFreeShippingPaise: number;
}

export interface CartView {
  id: string | null;
  items: CartItemView[];
  itemCount: number;
  couponCode: string | null;
  couponDescription: string | null;
  totals: CartTotals;
}

export interface AddressSnapshot {
  recipientName: string;
  phone: string;
  line1: string;
  line2?: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  country: "IN";
}

export interface OrderItemView {
  id: string;
  productId: string | null;
  variantId: string | null;
  productName: string;
  variantTitle: string;
  sku: string;
  imageUrl: string | null;
  unitPricePaise: number;
  quantity: number;
  taxRateBps: number;
  taxAmountPaise: number;
  lineTotalPaise: number;
}

export interface ShipmentView {
  id: string;
  carrier: string;
  trackingNumber: string;
  trackingUrl: string | null;
  status: ShipmentStatus;
  notes: string | null;
  shippedAt: string | null;
  estimatedDeliveryAt: string | null;
  deliveredAt: string | null;
}

export interface OrderView {
  id: string;
  orderNumber: string;
  userId: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  subtotalPaise: number;
  discountPaise: number;
  shippingPaise: number;
  taxPaise: number;
  totalPaise: number;
  couponCode: string | null;
  shippingAddress: AddressSnapshot;
  billingAddress: AddressSnapshot;
  customerNotes: string | null;
  adminNotes: string | null;
  placedAt: string;
  paidAt: string | null;
  cancelledAt: string | null;
  cancellationReason: string | null;
  items: OrderItemView[];
  shipments: ShipmentView[];
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  roles: AppRole[];
  isAdmin: boolean;
}

export interface AdminDashboardMetrics {
  totalSalesPaise: number;
  totalOrders: number;
  totalCustomers: number;
  totalProducts: number;
  pendingOrders: number;
  lowStockCount: number;
  recentOrders: Array<{
    id: string;
    orderNumber: string;
    customerName: string;
    status: OrderStatus;
    paymentStatus: PaymentStatus;
    totalPaise: number;
    placedAt: string;
  }>;
  salesSeries: Array<{
    date: string;
    revenuePaise: number;
    orders: number;
  }>;
}
