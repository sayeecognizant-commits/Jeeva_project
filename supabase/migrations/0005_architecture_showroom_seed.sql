-- ============================================================================
-- COREF Architectural Products, Luxury Furniture & Interior Design Imports
-- Migration 0005: Replace old tech-accessory seed rows with luxury categories
-- Safe & idempotent: preserves any custom products you created manually!
-- Prices stored as 0 paise ("Price on Request") — zero fabricated pricing.
-- ============================================================================

-- 1. Update public store settings for architectural import positioning
UPDATE public.site_settings
SET value = '{
  "name": "COREF",
  "tagline": "Redefining Spaces Through Global Design.",
  "email": "enquiries@coref.in",
  "phone": "+91 80 4123 8900",
  "address": "Indiranagar, Bengaluru, Karnataka 560038, India",
  "announcement": "International Designs. Direct Imports from China to India · B2B, Project & Residential Enquiries Open"
}'::jsonb
WHERE key = 'store';

-- 2. Archive old tech-accessory seed products cleanly (does NOT touch your manual products)
UPDATE public.products
SET is_active = FALSE, deleted_at = NOW()
WHERE sku IN (
  'CRF-DSK-001','CRF-DSK-002','CRF-PWR-001','CRF-PWR-002',
  'CRF-CRY-001','CRF-CRY-002','CRF-LGT-001','CRF-INP-001'
);

-- 3. Deactivate old tech-accessory seed categories
UPDATE public.categories
SET is_active = FALSE
WHERE slug IN (
  'desk-systems','power-charging','carry-sleeves',
  'input-audio','lighting','travel-essentials'
);

-- 4. Insert the 7 Architectural, Furniture & Interior Design Categories
INSERT INTO public.categories (id, name, slug, description, image_url, sort_order, is_active, seo_title, seo_description) VALUES
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa01', 'Chandeliers & Decorative Lighting', 'chandeliers-lighting', 'Crystal chandeliers, contemporary pendant lights, luxury hotel lighting, wall lamps, and architectural illumination sourced directly from China.', '/images/showroom/cat-chandeliers.jpg', 1, TRUE, 'Imported Chandeliers & Lighting — COREF', 'Crystal chandeliers, pendant lights, and luxury hotel lighting imported directly from China to India.'),
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa02', 'Designer Stools & Chairs', 'stools-chairs', 'Bar stools, counter stools, luxury dining chairs, accent chairs, designer lounge chairs, and contemporary office seating.', '/images/showroom/cat-stools-chairs.jpg', 2, TRUE, 'Designer Stools & Chairs — COREF', 'Imported luxury dining chairs, lounge chairs, and bar stools for residential and hospitality spaces.'),
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa03', 'Tables & Dining Furniture', 'tables-dining', 'Marble dining tables, coffee tables, side tables, console tables, centre tables, office tables, and designer conference tables.', '/images/showroom/cat-tables.jpg', 3, TRUE, 'Marble Dining & Coffee Tables — COREF', 'Luxury imported marble dining tables, coffee tables, and conference tables for Indian interiors.'),
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa04', 'Luxury Sofas & Living Room', 'sofas-living', 'Modern sectional sofas, L-shaped sofas, luxury fabric and leather sofas, modular sofas, and lounge seating.', '/images/showroom/cat-sofas.jpg', 4, TRUE, 'Luxury Sofas & Modular Seating — COREF', 'Contemporary modular sofas, sectionals, and lounge seating imported directly from China.'),
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa05', 'Modular Kitchens', 'modular-kitchens', 'Contemporary modular kitchens, luxury cabinets, kitchen islands, storage systems, accessories, and modern wardrobes.', '/images/showroom/cat-kitchens.jpg', 5, TRUE, 'Modular Kitchen Solutions — COREF', 'Custom imported modular kitchens, islands, cabinetry, and wardrobes for modern Indian homes.'),
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa06', 'Architectural & Interior Products', 'architectural-products', 'Decorative wall panels, marble and stone finishes, luxury flooring, cladding, partitions, glass and metal fixtures, and architectural hardware.', '/images/showroom/cat-architectural.jpg', 6, TRUE, 'Architectural Products & Hardware — COREF', 'Imported wall panels, stone cladding, partitions, and architectural fittings for developers and architects.'),
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa07', 'Home Décor & Accessories', 'home-decor', 'Decorative mirrors, sculptural vases, wall art, sculptures, and luxury decorative accessories.', '/images/showroom/cat-decor.jpg', 7, TRUE, 'Luxury Home Décor — COREF', 'Imported decorative mirrors, vases, sculptures, and wall art curated for luxury interiors.')
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  sort_order = EXCLUDED.sort_order,
  is_active = TRUE;

-- 5. Sample Showcase Catalogue Pieces (Price = 0 / Price on Request — no invented prices or specs)
INSERT INTO public.products (
  id, category_id, name, slug, sku, short_description, description, specs,
  price_paise, compare_at_price_paise, tax_rate_bps, is_active, is_featured,
  is_best_seller, is_new_arrival, collection_tag, seo_title, seo_description
) VALUES
  (
    'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbb01',
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa01',
    'Aurelia Architectural Crystal Chandelier',
    'aurelia-architectural-crystal-chandelier',
    'CRF-LGT-101',
    'Multi-tier contemporary crystal chandelier designed for double-height foyers, villas, and hotel lobbies.',
    'An architectural lighting centerpiece engineered to elevate grand entryways, staircases, and hospitality atriums. Enquire with your ceiling height and room dimensions to receive finish options, wattage specs, and direct-import quotation.',
    '{}'::jsonb,
    0, NULL, 1800, TRUE, TRUE, TRUE, TRUE, 'Lighting',
    'Aurelia Crystal Chandelier — COREF', 'Luxury imported architectural crystal chandelier for villas and hotel lobbies.'
  ),
  (
    'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbb02',
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa02',
    'Sora Lounge Chair & Bar Stool Collection',
    'sora-lounge-chair-bar-stool-collection',
    'CRF-STR-102',
    'Sculptural accent lounge seating and contemporary counter/bar stools for residential and hospitality bars.',
    'Refined seating silhouettes balancing comfort and architectural poise. Available for single-residence enquiries and bulk hospitality orders. Contact us for upholstery swatches, frame finishes, and lead times.',
    '{}'::jsonb,
    0, NULL, 1800, TRUE, TRUE, TRUE, FALSE, 'Seating',
    'Sora Designer Seating — COREF', 'Imported designer lounge chairs and bar stools for residences and hotels.'
  ),
  (
    'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbb03',
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa03',
    'Vela Sculptural Marble Dining Table',
    'vela-sculptural-marble-dining-table',
    'CRF-TBL-103',
    'Statement stone dining table with fluted pedestal base tailored for contemporary dining rooms and boardrooms.',
    'Designed as the focal point of formal dining rooms and executive suites. Request a quote to review available stone slabs, custom seating lengths, edge profiles, and protective export crating options.',
    '{}'::jsonb,
    0, NULL, 1800, TRUE, TRUE, TRUE, TRUE, 'Dining',
    'Vela Marble Dining Table — COREF', 'Imported luxury marble dining table with architectural pedestal legs.'
  ),
  (
    'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbb04',
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa04',
    'Linenia Modular L-Shaped Sofa',
    'linenia-modular-l-shaped-sofa',
    'CRF-SOF-104',
    'Low-profile contemporary modular sectional sofa adaptable to open-plan living rooms and luxury suites.',
    'Flexible modular seating configured around your living room floor plan. Enquire for upholstery options (fabric or leather), modular layout diagrams, and direct China-to-India import timelines.',
    '{}'::jsonb,
    0, NULL, 1800, TRUE, TRUE, FALSE, TRUE, 'Living',
    'Linenia Modular Sofa — COREF', 'Imported luxury L-shaped modular sectional sofa for modern interiors.'
  ),
  (
    'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbb05',
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa05',
    'Atelier Waterfall Modular Kitchen',
    'atelier-waterfall-modular-kitchen',
    'CRF-KTC-105',
    'Custom contemporary modular kitchen featuring a sculpted island, handleless cabinetry, and integrated storage.',
    'Complete architectural kitchen systems built to project drawings—combining islands, tall pantry units, internal organizers, and matching wardrobe suites. Share your layout for a tailored factory quotation.',
    '{}'::jsonb,
    0, NULL, 1800, TRUE, TRUE, FALSE, TRUE, 'Kitchens',
    'Atelier Modular Kitchen — COREF', 'Custom luxury modular kitchen solutions imported directly from China.'
  ),
  (
    'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbb06',
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa06',
    'Fluted Stone Cladding & Hardware Suite',
    'fluted-stone-cladding-hardware-suite',
    'CRF-ARC-106',
    'Decorative architectural wall panels, glass-and-metal partitions, and sculpted door lever fittings.',
    'Coordinated architectural surfaces and interior fittings for residences, villas, hotels, and commercial offices. Enquire with your BOQ quantities to receive finish boards and bulk import pricing.',
    '{}'::jsonb,
    0, NULL, 1800, TRUE, TRUE, FALSE, FALSE, 'Architectural',
    'Architectural Wall Panels & Hardware — COREF', 'Imported wall cladding, partitions, and door hardware for India projects.'
  ),
  (
    'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbb07',
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa07',
    'Galerie Mirror & Sculptural Décor Set',
    'galerie-mirror-sculptural-decor-set',
    'CRF-DEC-107',
    'Arched decorative mirrors, matte sculptural vases, textured wall art, and refined tabletop objects.',
    'Finishing pieces curated to bring warmth, balance, and visual rhythm to completed interiors. Available individually for stylists and homeowners or in curated packages for hospitality projects.',
    '{}'::jsonb,
    0, NULL, 1800, TRUE, TRUE, FALSE, TRUE, 'Décor',
    'Luxury Home Décor & Mirrors — COREF', 'Imported decorative mirrors, vases, sculptures, and wall art.'
  )
ON CONFLICT (slug) DO NOTHING;

-- Attach showroom imagery
INSERT INTO public.product_images (product_id, url, alt_text, sort_order, is_primary)
SELECT p.id, v.url, v.alt, 1, TRUE
FROM (VALUES
  ('aurelia-architectural-crystal-chandelier', '/images/showroom/cat-chandeliers.jpg', 'Aurelia Architectural Crystal Chandelier'),
  ('sora-lounge-chair-bar-stool-collection', '/images/showroom/cat-stools-chairs.jpg', 'Sora Designer Lounge Chair and Bar Stools'),
  ('vela-sculptural-marble-dining-table', '/images/showroom/cat-tables.jpg', 'Vela Sculptural Marble Dining Table'),
  ('linenia-modular-l-shaped-sofa', '/images/showroom/cat-sofas.jpg', 'Linenia Modular L-Shaped Sofa'),
  ('atelier-waterfall-modular-kitchen', '/images/showroom/cat-kitchens.jpg', 'Atelier Waterfall Modular Kitchen'),
  ('fluted-stone-cladding-hardware-suite', '/images/showroom/cat-architectural.jpg', 'Fluted Stone Cladding and Brass Door Hardware'),
  ('galerie-mirror-sculptural-decor-set', '/images/showroom/cat-decor.jpg', 'Galerie Mirror and Sculptural Décor Vignette')
) AS v(slug, url, alt)
JOIN public.products p ON p.slug = v.slug
WHERE NOT EXISTS (
  SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id
);

-- Default enquiry variants (stock optional since storefront is enquiry-first)
INSERT INTO public.product_variants (product_id, sku, title, options, price_paise, weight_grams, is_active, sort_order)
SELECT p.id, p.sku || '-STD', 'Custom / Standard Quote', '{}'::jsonb, 0, 0, TRUE, 1
FROM public.products p
WHERE p.sku LIKE 'CRF-%-10%'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO public.inventory (variant_id, quantity_on_hand, quantity_reserved, low_stock_threshold, allow_backorder)
SELECT v.id, 0, 0, 0, TRUE
FROM public.product_variants v
WHERE v.sku LIKE 'CRF-%-10%-STD'
ON CONFLICT (variant_id) DO NOTHING;
