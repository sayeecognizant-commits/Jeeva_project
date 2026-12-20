-- ============================================================================
-- COREF Digital Commerce Platform — DEVELOPMENT SEED DATA ONLY
-- Niche: Tech Accessories & Workspace Essentials (INR, prices in paise)
-- DO NOT run in production without reviewing every record.
-- ============================================================================

-- Site settings (non-secret)
INSERT INTO public.site_settings (key, value, description, is_public) VALUES
  ('store', '{
    "name": "COREF",
    "tagline": "Precision objects for focused work.",
    "email": "support@coref.in",
    "phone": "+91 80 4123 8900",
    "address": "Indiranagar, Bengaluru, Karnataka 560038, India",
    "gstin": "29AABCC1234F1Z5 (Sample)",
    "announcement": "Complimentary Express Shipping across India on orders above ₹2,999"
  }'::jsonb, 'Public store identity and contact details', TRUE),
  ('shipping', '{
    "freeShippingThresholdPaise": 299900,
    "standardFeePaise": 9900,
    "expressFeePaise": 19900,
    "estimatedDaysMin": 3,
    "estimatedDaysMax": 6
  }'::jsonb, 'India domestic shipping rules', TRUE),
  ('tax', '{
    "pricesIncludeGst": true,
    "defaultGstRateBps": 1800,
    "label": "GST"
  }'::jsonb, 'GST tax configuration', TRUE),
  ('payment', '{
    "razorpayEnabled": true,
    "codEnabled": false,
    "mode": "test"
  }'::jsonb, 'Non-secret payment feature flags', TRUE),
  ('email', '{
    "fromName": "COREF",
    "replyTo": "support@coref.in",
    "orderConfirmationEnabled": true,
    "shippingUpdateEnabled": true
  }'::jsonb, 'Non-secret transactional email metadata', FALSE)
ON CONFLICT (key) DO NOTHING;

-- Categories
INSERT INTO public.categories (id, name, slug, description, image_url, sort_order, is_active, seo_title, seo_description) VALUES
  ('11111111-1111-4111-8111-111111111101', 'Desk Systems', 'desk-systems', 'Modular aluminum risers, monitor arms, and felt mats engineered for calm, clutter-free desks.', '/images/mono-felt-desk-mat.jpg', 1, TRUE, 'Desk Systems — COREF', 'Minimalist desk mats, laptop stands, and modular risers designed in India.'),
  ('11111111-1111-4111-8111-111111111102', 'Power & Charging', 'power-charging', 'Compact GaN wall chargers, magnetic wireless docks, and braided USB-C cables.', '/images/pulse-gan-charger.jpg', 2, TRUE, 'Power & Charging — COREF', 'Fast GaN chargers, MagSafe stands, and durable braided cables.'),
  ('11111111-1111-4111-8111-111111111103', 'Carry & Sleeves', 'carry-sleeves', 'Weather-resistant laptop sleeves, cable folios, and everyday tech pouches.', '/images/vault-tech-organizer.jpg', 3, TRUE, 'Carry & Sleeves — COREF', 'Protective laptop sleeves and modular tech organizers for daily commute.'),
  ('11111111-1111-4111-8111-111111111104', 'Input & Audio', 'input-audio', 'Tactile mechanical keycaps, wrist rests, and machined headphone stands.', '/images/tempo-walnut-wrist-rest.jpg', 4, TRUE, 'Input & Audio — COREF', 'Precision keyboard accessories and machined desktop audio stands.'),
  ('11111111-1111-4111-8111-111111111105', 'Lighting', 'lighting', 'Low-glare monitor light bars and warm architectural task lamps.', '/images/luma-monitor-light.jpg', 5, TRUE, 'Workspace Lighting — COREF', 'Balanced, eye-friendly desk lighting engineered for long studio sessions.'),
  ('11111111-1111-4111-8111-111111111106', 'Travel Essentials', 'travel-essentials', 'Pocket-sized hubs, universal adapters, and protective hard cases.', '/images/folio-laptop-sleeve.jpg', 6, TRUE, 'Travel Essentials — COREF', 'Lightweight tech essentials built for remote work on the move.')
ON CONFLICT (slug) DO NOTHING;

-- Products (8 curated sample items)
INSERT INTO public.products (
  id, category_id, name, slug, sku, short_description, description, specs,
  price_paise, compare_at_price_paise, tax_rate_bps, is_active, is_featured,
  is_best_seller, is_new_arrival, collection_tag, seo_title, seo_description
) VALUES
  (
    '22222222-2222-4222-8222-222222222201',
    '11111111-1111-4111-8111-111111111101',
    'Mono Felt Desk Mat',
    'mono-felt-desk-mat',
    'CRF-DSK-001',
    'Merino-blend wool felt desk pad with natural cork underside.',
    'Designed to anchor your workspace quietly, the Mono Felt Desk Mat dampens keyboard acoustics and warms cold glass or steel surfaces. Cut from dense 4mm Merino-blend felt bonded to an anti-slip natural cork base, it stays flat from day one without curling edges.',
    '{"Dimensions": "900 x 400 x 4 mm", "Material": "Merino wool blend / Natural cork", "Compatibility": "Full-size keyboards & mice", "Origin": "Finished in Bengaluru"}'::jsonb,
    249900, 299900, 1800, TRUE, TRUE, TRUE, FALSE, 'Monolith',
    'Mono Felt Desk Mat — COREF', '4mm Merino-blend felt desk mat with anti-slip cork base.'
  ),
  (
    '22222222-2222-4222-8222-222222222202',
    '11111111-1111-4111-8111-111111111101',
    'Axis Machined Laptop Stand',
    'axis-machined-laptop-stand',
    'CRF-DSK-002',
    'CNC-milled 6061 aluminum riser with concealed cable pass-through.',
    'Precision milled from a single block of bead-blasted 6061 aluminum, the Axis Laptop Stand elevates your display to ergonomic eye level while freeing desk space underneath for compact keyboards or notebooks. Micro-silicone pads protect your chassis and isolate vibration.',
    '{"Material": "Anodized 6061 Aluminum", "Elevation": "148 mm", "Weight": "680 g", "Fit": "13\" to 16\" laptops"}'::jsonb,
    499900, 599900, 1800, TRUE, TRUE, TRUE, FALSE, 'Monolith',
    'Axis Machined Laptop Stand — COREF', 'CNC aluminum laptop riser for ergonomic studio desks.'
  ),
  (
    '22222222-2222-4222-8222-222222222203',
    '11111111-1111-4111-8111-111111111102',
    'Pulse 100W GaN Charger',
    'pulse-100w-gan-charger',
    'CRF-PWR-001',
    'Three-port gallium nitride wall charger with Indian Type-D/M plug.',
    'Replace three bulky bricks with one matte-finish powerhouse. Pulse delivers up to 100W over dual USB-C PD 3.0 ports and a single USB-A port, dynamically balancing power across laptop, tablet, and phone with BIS-certified thermal safeguards.',
    '{"Output": "100W max (2x USB-C, 1x USB-A)", "Technology": "GaN III", "Plug": "India BIS Type-D/M", "Weight": "215 g"}'::jsonb,
    379900, 449900, 1800, TRUE, TRUE, TRUE, TRUE, 'Transit',
    'Pulse 100W GaN Charger — COREF', 'Compact BIS-certified 100W GaN charger for Indian outlets.'
  ),
  (
    '22222222-2222-4222-8222-222222222204',
    '11111111-1111-4111-8111-111111111102',
    'Arc Magnetic Desk Dock',
    'arc-magnetic-desk-dock',
    'CRF-PWR-002',
    'Weighted 2-in-1 wireless charging stand for phone and earbuds.',
    'Weighted with solid zinc alloy so one-handed undocking never lifts the base. Arc holds your phone upright for StandBy or video calls at 15W while charging earbuds cleanly on the recessed rear pad. Braided 1.5m USB-C cable included.',
    '{"Output": "15W Qi2 + 5W pad", "Base": "Weighted zinc alloy (490 g)", "Cable": "1.5m braided USB-C included", "Finish": "Matte bead-blast"}'::jsonb,
    549900, NULL, 1800, TRUE, TRUE, FALSE, TRUE, 'Monolith',
    'Arc Magnetic Desk Dock — COREF', 'Weighted magnetic 2-in-1 wireless desk charger.'
  ),
  (
    '22222222-2222-4222-8222-222222222205',
    '11111111-1111-4111-8111-111111111103',
    'Vault Tech Organizer',
    'vault-tech-organizer',
    'CRF-CRY-001',
    'Clamshell cordura pouch with origami elastic storage loops.',
    'Built from water-repellent recycled Cordura nylon with weather-sealed YKK zippers, the Vault opens flat 180 degrees so chargers, SSDs, hubs, and pens stay visible and tangle-free. Fits effortlessly into backpacks or briefcases.',
    '{"Fabric": "840D Recycled Cordura", "Zipper": "YKK AquaGuard", "Dimensions": "220 x 130 x 65 mm", "Capacity": "1.4 L"}'::jsonb,
    189900, 229900, 1800, TRUE, FALSE, TRUE, FALSE, 'Transit',
    'Vault Tech Organizer — COREF', 'Weather-resistant everyday tech pouch for cables and hubs.'
  ),
  (
    '22222222-2222-4222-8222-222222222206',
    '11111111-1111-4111-8111-111111111103',
    'Folio Matte Laptop Sleeve',
    'folio-matte-laptop-sleeve',
    'CRF-CRY-002',
    'Slim magnetic-closure sleeve lined with plush microfiber.',
    'Zero zippers near your laptop edges. The Folio Sleeve uses a concealed magnetic flap and structured recycled-canvas shell with 6mm dual-density foam to absorb commute bumps while keeping an ultra-slim profile.',
    '{"Sizes": "14\" and 16\"", "Interior": "Plush brushed microfiber", "Closure": "Concealed magnets", "Protection": "6mm corner-reinforced foam"}'::jsonb,
    279900, NULL, 1800, TRUE, TRUE, FALSE, TRUE, 'Transit',
    'Folio Matte Laptop Sleeve — COREF', 'Minimalist magnetic laptop sleeve with microfiber lining.'
  ),
  (
    '22222222-2222-4222-8222-222222222207',
    '11111111-1111-4111-8111-111111111105',
    'Luma Monitor Light Bar',
    'luma-monitor-light-bar',
    'CRF-LGT-001',
    'Asymmetric optical light bar with wireless aluminum rotary dial.',
    'Illuminate your desk surface without washing out your monitor. Luma casts a high-CRI (Ra>95) asymmetric beam strictly downward, controlled by a tactile machined wireless puck that adjusts brightness and color temperature from 2700K to 6500K.',
    '{"CRI": "Ra > 95", "Color Temp": "2700K – 6500K", "Control": "2.4GHz machined rotary puck", "Power": "USB-C (5V/2A)"}'::jsonb,
    459900, 529900, 1800, TRUE, TRUE, FALSE, TRUE, 'Studio',
    'Luma Monitor Light Bar — COREF', 'Glare-free desk lighting with wireless rotary dimmer puck.'
  ),
  (
    '22222222-2222-4222-8222-222222222208',
    '11111111-1111-4111-8111-111111111104',
    'Tempo Walnut Wrist Rest',
    'tempo-walnut-wrist-rest',
    'CRF-INP-001',
    'Hand-oiled solid walnut keyboard rest with beveled typing angle.',
    'Carved from kiln-dried American walnut and finished in matte plant oil, Tempo eases wrist extension across long coding or writing sessions. Subtle brass corner inlays and rubberized feet keep it anchored beside your board.',
    '{"Wood": "Solid American walnut", "Angle": "6.5° ergonomic bevel", "Sizes": "75% (315mm) / TKL (360mm)", "Finish": "Zero-VOC matte oil"}'::jsonb,
    219900, NULL, 1800, TRUE, FALSE, FALSE, TRUE, 'Studio',
    'Tempo Walnut Wrist Rest — COREF', 'Solid walnut ergonomic wrist rest for mechanical keyboards.'
  )
ON CONFLICT (slug) DO NOTHING;

-- Variants
INSERT INTO public.product_variants (id, product_id, sku, title, options, price_paise, compare_at_price_paise, weight_grams, is_active, sort_order) VALUES
  ('33333333-3333-4333-8333-333333333301', '22222222-2222-4222-8222-222222222201', 'CRF-DSK-001-CHM', 'Charcoal / Large', '{"Color":"Charcoal","Size":"90×40 cm"}'::jsonb, 249900, 299900, 520, TRUE, 1),
  ('33333333-3333-4333-8333-333333333302', '22222222-2222-4222-8222-222222222201', 'CRF-DSK-001-ASH', 'Ash Grey / Large', '{"Color":"Ash Grey","Size":"90×40 cm"}'::jsonb, 249900, 299900, 520, TRUE, 2),
  ('33333333-3333-4333-8333-333333333303', '22222222-2222-4222-8222-222222222202', 'CRF-DSK-002-OBS', 'Obsidian Black', '{"Finish":"Obsidian Black"}'::jsonb, 499900, 599900, 680, TRUE, 1),
  ('33333333-3333-4333-8333-333333333304', '22222222-2222-4222-8222-222222222202', 'CRF-DSK-002-SLV', 'Raw Silver', '{"Finish":"Raw Silver"}'::jsonb, 499900, 599900, 680, TRUE, 2),
  ('33333333-3333-4333-8333-333333333305', '22222222-2222-4222-8222-222222222203', 'CRF-PWR-001-BLK', 'Matte Black', '{"Color":"Matte Black"}'::jsonb, 379900, 449900, 215, TRUE, 1),
  ('33333333-3333-4333-8333-333333333306', '22222222-2222-4222-8222-222222222204', 'CRF-PWR-002-SLT', 'Slate', '{"Color":"Slate"}'::jsonb, 549900, NULL, 490, TRUE, 1),
  ('33333333-3333-4333-8333-333333333307', '22222222-2222-4222-8222-222222222204', 'CRF-PWR-002-STN', 'Warm Stone', '{"Color":"Warm Stone"}'::jsonb, 549900, NULL, 490, TRUE, 2),
  ('33333333-3333-4333-8333-333333333308', '22222222-2222-4222-8222-222222222205', 'CRF-CRY-001-OBS', 'Obsidian', '{"Color":"Obsidian"}'::jsonb, 189900, 229900, 185, TRUE, 1),
  ('33333333-3333-4333-8333-333333333309', '22222222-2222-4222-8222-222222222205', 'CRF-CRY-001-OLV', 'Olive Drab', '{"Color":"Olive Drab"}'::jsonb, 189900, 229900, 185, TRUE, 2),
  ('33333333-3333-4333-8333-333333333310', '22222222-2222-4222-8222-222222222206', 'CRF-CRY-002-14', '14-inch / Graphite', '{"Size":"14\"","Color":"Graphite"}'::jsonb, 279900, NULL, 260, TRUE, 1),
  ('33333333-3333-4333-8333-333333333311', '22222222-2222-4222-8222-222222222206', 'CRF-CRY-002-16', '16-inch / Graphite', '{"Size":"16\"","Color":"Graphite"}'::jsonb, 299900, NULL, 295, TRUE, 2),
  ('33333333-3333-4333-8333-333333333312', '22222222-2222-4222-8222-222222222207', 'CRF-LGT-001-BLK', 'Anodized Black', '{"Finish":"Anodized Black"}'::jsonb, 459900, 529900, 610, TRUE, 1),
  ('33333333-3333-4333-8333-333333333313', '22222222-2222-4222-8222-222222222208', 'CRF-INP-001-75', '75% Layout (315mm)', '{"Layout":"75%"}'::jsonb, 219900, NULL, 340, TRUE, 1),
  ('33333333-3333-4333-8333-333333333314', '22222222-2222-4222-8222-222222222208', 'CRF-INP-001-TKL', 'TKL Layout (360mm)', '{"Layout":"TKL"}'::jsonb, 239900, NULL, 390, TRUE, 2)
ON CONFLICT (sku) DO NOTHING;

-- Inventory (includes one low-stock & one out-of-stock variant to demonstrate UI states)
INSERT INTO public.inventory (variant_id, quantity_on_hand, quantity_reserved, low_stock_threshold, allow_backorder) VALUES
  ('33333333-3333-4333-8333-333333333301', 28, 0, 5, FALSE),
  ('33333333-3333-4333-8333-333333333302', 4, 0, 5, FALSE),
  ('33333333-3333-4333-8333-333333333303', 19, 0, 5, FALSE),
  ('33333333-3333-4333-8333-333333333304', 0, 0, 5, FALSE),
  ('33333333-3333-4333-8333-333333333305', 42, 0, 8, FALSE),
  ('33333333-3333-4333-8333-333333333306', 15, 0, 4, FALSE),
  ('33333333-3333-4333-8333-333333333307', 11, 0, 4, FALSE),
  ('33333333-3333-4333-8333-333333333308', 35, 0, 6, FALSE),
  ('33333333-3333-4333-8333-333333333309', 16, 0, 6, FALSE),
  ('33333333-3333-4333-8333-333333333310', 22, 0, 5, FALSE),
  ('33333333-3333-4333-8333-333333333311', 12, 0, 5, FALSE),
  ('33333333-3333-4333-8333-333333333312', 14, 0, 4, FALSE),
  ('33333333-3333-4333-8333-333333333313', 9, 0, 3, FALSE),
  ('33333333-3333-4333-8333-333333333314', 7, 0, 3, FALSE)
ON CONFLICT (variant_id) DO NOTHING;

-- Product Images (Cohesive local COREF studio samples in public/images/)
INSERT INTO public.product_images (product_id, url, alt_text, sort_order, is_primary) VALUES
  ('22222222-2222-4222-8222-222222222201', '/images/mono-felt-desk-mat.jpg', 'Mono Felt Desk Mat with natural cork corner', 1, TRUE),
  ('22222222-2222-4222-8222-222222222202', '/images/axis-laptop-stand.jpg', 'Axis Machined Laptop Stand anodized black', 1, TRUE),
  ('22222222-2222-4222-8222-222222222203', '/images/pulse-gan-charger.jpg', 'Pulse 100W GaN Charger compact cube', 1, TRUE),
  ('22222222-2222-4222-8222-222222222204', '/images/arc-magnetic-dock.jpg', 'Arc Magnetic Desk Dock matte slate', 1, TRUE),
  ('22222222-2222-4222-8222-222222222205', '/images/vault-tech-organizer.jpg', 'Vault Tech Organizer open view', 1, TRUE),
  ('22222222-2222-4222-8222-222222222206', '/images/folio-laptop-sleeve.jpg', 'Folio Matte Laptop Sleeve magnetic closure', 1, TRUE),
  ('22222222-2222-4222-8222-222222222207', '/images/luma-monitor-light.jpg', 'Luma Monitor Light Bar with wireless dial puck', 1, TRUE),
  ('22222222-2222-4222-8222-222222222208', '/images/tempo-walnut-wrist-rest.jpg', 'Tempo Walnut Wrist Rest beside mechanical keyboard', 1, TRUE);

-- Development Coupons
INSERT INTO public.coupons (code, description, discount_type, discount_value, min_order_paise, max_discount_paise, usage_limit_total, usage_limit_per_user, is_active) VALUES
  ('COREF10', '10% off your first COREF order (up to ₹750)', 'percentage', 1000, 199900, 75000, 1000, 1, TRUE),
  ('DESK500', 'Flat ₹500 off orders above ₹4,999', 'fixed_amount', 50000, 499900, NULL, 500, 2, TRUE)
ON CONFLICT (code) DO NOTHING;
