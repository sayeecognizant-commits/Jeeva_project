export const SHOWROOM_CATEGORIES = [
  {
    name: "Chandeliers & Lighting",
    shortName: "Chandeliers & Lighting",
    slug: "chandeliers-lighting",
    image: "/images/showroom/cat-chandeliers.jpg",
    description:
      "Crystal chandeliers, contemporary pendant lights, luxury hotel lighting, wall lamps, and architectural illumination sourced directly from specialist Chinese lighting manufacturers.",
    subcategories: [
      "Crystal Chandeliers",
      "Modern Chandeliers",
      "Contemporary Pendant Lights",
      "Designer Ceiling Lights",
      "Wall Lamps",
      "Decorative Lighting",
      "Luxury Hotel Lighting",
      "Architectural Lighting",
    ],
  },
  {
    name: "Stools & Chairs",
    shortName: "Stools & Chairs",
    slug: "stools-chairs",
    image: "/images/showroom/cat-stools-chairs.jpg",
    description:
      "Sculptural bar stools, counter stools, luxury dining chairs, accent lounge chairs, and contemporary executive seating crafted for residences and hospitality spaces.",
    subcategories: [
      "Bar Stools",
      "Counter Stools",
      "Luxury Dining Chairs",
      "Accent Chairs",
      "Designer Lounge Chairs",
      "Contemporary Office Chairs",
    ],
  },
  {
    name: "Tables & Dining Furniture",
    shortName: "Tables",
    slug: "tables-dining",
    image: "/images/showroom/cat-tables.jpg",
    description:
      "Statement marble dining tables, coffee tables, console tables, centre tables, and designer conference tables curated for architectural interiors.",
    subcategories: [
      "Marble Dining Tables",
      "Luxury Dining Tables",
      "Coffee Tables",
      "Side Tables",
      "Console Tables",
      "Centre Tables",
      "Office Tables",
      "Designer Conference Tables",
    ],
  },
  {
    name: "Luxury Sofas & Living Room",
    shortName: "Sofas",
    slug: "sofas-living",
    image: "/images/showroom/cat-sofas.jpg",
    description:
      "Modular sectionals, L-shaped silhouettes, luxury fabric and leather sofas, and refined lounge seating tailored for contemporary living rooms and hotel suites.",
    subcategories: [
      "Modern Sectional Sofas",
      "L-Shaped Sofas",
      "Luxury Fabric Sofas",
      "Leather Sofas",
      "Modular Sofas",
      "Lounge Seating",
      "Accent Furniture",
    ],
  },
  {
    name: "Modular Kitchens",
    shortName: "Modular Kitchens",
    slug: "modular-kitchens",
    image: "/images/showroom/cat-kitchens.jpg",
    description:
      "Contemporary modular kitchens, luxury cabinetry, waterfall kitchen islands, intelligent storage systems, and custom wardrobes engineered to project dimensions.",
    subcategories: [
      "Contemporary Modular Kitchens",
      "Luxury Kitchen Cabinets",
      "Kitchen Islands",
      "Kitchen Storage Systems",
      "Kitchen Accessories",
      "Modern Wardrobes",
      "Custom Kitchen Solutions",
    ],
  },
  {
    name: "Architectural & Interior Products",
    shortName: "Architectural Products",
    slug: "architectural-products",
    image: "/images/showroom/cat-architectural.jpg",
    description:
      "Decorative wall panels, marble and stone finishes, luxury flooring, cladding, glass and metal partitions, architectural hardware, and bespoke fittings.",
    subcategories: [
      "Decorative Wall Panels",
      "Marble and Stone Finishes",
      "Luxury Flooring",
      "Interior Wall Cladding",
      "Decorative Partitions",
      "Glass and Metal Fixtures",
      "Architectural Hardware",
      "Door Handles and Fittings",
    ],
  },
  {
    name: "Home Décor & Accessories",
    shortName: "Home Décor",
    slug: "home-decor",
    image: "/images/showroom/cat-decor.jpg",
    description:
      "Decorative mirrors, sculptural vases, curated wall art, and refined finishing objects that complete luxury residences, villas, and boutique spaces.",
    subcategories: [
      "Decorative Mirrors",
      "Vases",
      "Sculptures",
      "Wall Art",
      "Decorative Accessories",
      "Luxury Home Décor",
    ],
  },
] as const;

export const SITE_CONFIG = {
  name: "COREF",
  legalName: "COREF Architectural Imports Private Limited",
  tagline: "Redefining Spaces Through Global Design.",
  description:
    "Discover exceptional architectural products, luxury furniture and contemporary interior solutions, directly sourced from leading manufacturers in China and brought to India.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  currency: "INR",
  locale: "en-IN",
  supportEmail: "enquiries@coref.in",
  supportPhone: "+91 80 4123 8900",
  whatsappNumber: "918041238900", // Replace with live WhatsApp Business number (country code + digits)
  location: "Indiranagar, Bengaluru, Karnataka 560038, India",
  announcement:
    "International Designs. Direct Imports from China to India · B2B, Project & Residential Enquiries Open",
  social: {
    instagram: "https://instagram.com",
    linkedin: "https://linkedin.com",
    pinterest: "https://pinterest.com",
  },
  navLinks: [
    { label: "Home", href: "/" },
    { label: "About Us", href: "/about" },
    { label: "Projects", href: "/projects" },
    { label: "China Imports", href: "/china-imports" },
    { label: "Contact Us", href: "/contact" },
  ],
  collectionLinks: SHOWROOM_CATEGORIES.map((c) => ({
    label: c.shortName,
    href: `/categories/${c.slug}`,
  })),
  footerLinks: {
    collections: SHOWROOM_CATEGORIES.map((c) => ({
      label: c.shortName,
      href: `/categories/${c.slug}`,
    })),
    company: [
      { label: "Home", href: "/" },
      { label: "About Us", href: "/about" },
      { label: "All Collections", href: "/shop" },
      { label: "Projects & Inspirations", href: "/projects" },
      { label: "China Imports Process", href: "/china-imports" },
      { label: "Request a Quote", href: "/contact?type=quote" },
    ],
    policies: [
      { label: "Privacy Policy", href: "/policies/privacy" },
      { label: "Terms & Conditions", href: "/policies/terms" },
      { label: "Shipping & Delivery", href: "/policies/shipping" },
      { label: "Cancellation & Refunds", href: "/policies/refunds" },
    ],
  },
} as const;

export function buildWhatsAppUrl(message?: string): string {
  const defaultMsg =
    message ??
    "Hello COREF, I would like to enquire about your imported architectural products and luxury furniture collection.";
  return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(defaultMsg)}`;
}

export const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
] as const;
