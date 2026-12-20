import { z } from "zod";

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens only.");

export const productQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(48).default(12),
  category: z.string().trim().optional(),
  q: z.string().trim().max(120).optional(),
  collection: z.string().trim().max(60).optional(),
  minPrice: z.coerce.number().int().min(0).optional(),
  maxPrice: z.coerce.number().int().min(0).optional(),
  inStock: z.enum(["true", "false"]).optional(),
  featured: z.enum(["true", "false"]).optional(),
  bestSeller: z.enum(["true", "false"]).optional(),
  newArrival: z.enum(["true", "false"]).optional(),
  sort: z
    .enum(["featured", "newest", "price_asc", "price_desc", "name_asc"])
    .default("featured"),
});

export const categoryInputSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: slugSchema,
  description: z.string().trim().max(500).default(""),
  parentId: z.string().uuid().nullable().optional(),
  imageUrl: z.string().url().nullable().optional().or(z.literal("")),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
  seoTitle: z.string().trim().max(120).nullable().optional(),
  seoDescription: z.string().trim().max(320).nullable().optional(),
});

export const productVariantInputSchema = z.object({
  id: z.string().uuid().optional(),
  sku: z.string().trim().min(2).max(60),
  title: z.string().trim().min(1).max(120),
  options: z.record(z.string(), z.string()).default({}),
  priceRupees: z.coerce.number().min(0).max(10_000_000),
  compareAtPriceRupees: z.coerce.number().min(0).max(10_000_000).nullable().optional(),
  weightGrams: z.coerce.number().int().min(0).max(100_000).default(0),
  quantityOnHand: z.coerce.number().int().min(0).max(1_000_000).default(0),
  lowStockThreshold: z.coerce.number().int().min(0).max(100_000).default(5),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export const productImageInputSchema = z.object({
  id: z.string().uuid().optional(),
  url: z.string().url(),
  storagePath: z.string().nullable().optional(),
  altText: z.string().trim().max(200).default(""),
  isPrimary: z.boolean().default(false),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export const productInputSchema = z
  .object({
    categoryId: z.string().uuid().nullable().optional(),
    name: z.string().trim().min(2).max(140),
    slug: slugSchema,
    sku: z.string().trim().min(2).max(60),
    shortDescription: z.string().trim().max(300).default(""),
    description: z.string().trim().max(10_000).default(""),
    specs: z.record(z.string(), z.string()).default({}),
    priceRupees: z.coerce.number().min(0).max(10_000_000),
    compareAtPriceRupees: z.coerce.number().min(0).max(10_000_000).nullable().optional(),
    taxRateBps: z.coerce.number().int().min(0).max(2800).default(1800),
    isActive: z.boolean().default(true),
    isFeatured: z.boolean().default(false),
    isBestSeller: z.boolean().default(false),
    isNewArrival: z.boolean().default(false),
    collectionTag: z.string().trim().max(60).nullable().optional(),
    seoTitle: z.string().trim().max(120).nullable().optional(),
    seoDescription: z.string().trim().max(320).nullable().optional(),
    variants: z.array(productVariantInputSchema).min(1, "Add at least one variant."),
    images: z.array(productImageInputSchema).default([]),
  })
  .refine(
    (data) =>
      data.compareAtPriceRupees == null ||
      data.compareAtPriceRupees >= data.priceRupees,
    {
      path: ["compareAtPriceRupees"],
      message:
        "Original / MRP price must be greater than or equal to the selling price (or leave it blank).",
    }
  );
