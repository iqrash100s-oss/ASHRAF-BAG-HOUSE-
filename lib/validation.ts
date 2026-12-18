/* ============================================================
 * Shared Zod schemas — client + server validation (Phase 3+).
 * ============================================================ */
import { z } from "zod";

/** One cart line as the client sends it. */
export const cartLineInput = z.object({
  productId: z.string().min(1).max(64),
  color: z.string().max(64).optional(),
  size: z.string().max(32).optional(),
  qty: z.number().int().min(1).max(99).optional(),
});

/** POST /api/cart — single line or a bulk push (initial local→server merge). */
export const addToCartSchema = z.union([
  cartLineInput,
  z.object({ lines: z.array(cartLineInput).min(1).max(50) }),
]);

/** PUT /api/cart — replace the whole cart (hydration merge). */
export const replaceCartSchema = z.object({
  lines: z.array(cartLineInput).max(50),
});

/** PATCH /api/cart — quantity change by lineId (qty 0 = remove). */
export const updateCartSchema = z.object({
  lineId: z.string().min(3).max(160),
  qty: z.number().int().min(0).max(99),
});

/** POST /api/wishlist — one product or a bulk union push. */
export const wishlistInput = z.object({
  productId: z.string().min(1).max(64),
});

export const addWishlistSchema = z.union([
  wishlistInput,
  z.object({ productIds: z.array(z.string().min(1).max(64)).min(1).max(50) }),
]);

export type CartLineInput = z.infer<typeof cartLineInput>;

/* ------------------------- auth (Phase 4) ------------------------- */

const email = z
  .string()
  .trim()
  .min(3, "Enter your email")
  .max(254, "Email is too long")
  .toLowerCase();

const password = z.string().min(8, "Password must be at least 8 characters").max(128);

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  email,
  password,
  phone: z
    .string()
    .trim()
    .max(20, "Phone number is too long")
    .regex(/^[0-9+\-\s()]*$/, "Phone contains invalid characters")
    .optional()
    .or(z.literal("")),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password").max(128),
});

export const forgotSchema = z.object({ email });

export const resetSchema = z.object({
  token: z.string().min(10).max(200),
  password,
});

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  phone: z
    .string()
    .trim()
    .max(20)
    .regex(/^[0-9+\-\s()]*$/, "Phone contains invalid characters")
    .optional()
    .or(z.literal("")),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Enter your current password").max(128),
  newPassword: password,
});

export const addressSchema = z.object({
  label: z.string().trim().max(30).optional().or(z.literal("")),
  fullName: z.string().trim().min(2, "Enter the full name").max(80),
  phone: z
    .string()
    .trim()
    .min(5, "Enter a phone number")
    .max(20)
    .regex(/^[0-9+\-\s()]*$/, "Phone contains invalid characters"),
  line1: z.string().trim().min(3, "Enter the street address").max(120),
  line2: z.string().trim().max(120).optional().or(z.literal("")),
  city: z.string().trim().min(2, "Enter the city").max(60),
  region: z.string().trim().max(60).optional().or(z.literal("")),
  postalCode: z.string().trim().max(12).optional().or(z.literal("")),
  country: z.string().trim().min(2).max(2).optional().or(z.literal("")),
  isDefault: z.boolean().optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type AddressInput = z.infer<typeof addressSchema>;

/* ------------------------- checkout (Phase 5) ------------------------- */

export const checkoutItemSchema = z.object({
  productId: z.string().min(1).max(64),
  color: z.string().max(64).optional(),
  size: z.string().max(32).optional(),
  qty: z.number().int().min(1).max(20),
});

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, "Enter the full name").max(80),
  email,
  phone: z
    .string()
    .trim()
    .min(5, "Enter a phone number")
    .max(20)
    .regex(/^[0-9+\-\s()]*$/, "Phone contains invalid characters"),
  note: z.string().trim().max(500).optional().or(z.literal("")),
  address: z.object({
    line1: z.string().trim().min(3, "Enter the street address").max(120),
    line2: z.string().trim().max(120).optional().or(z.literal("")),
    city: z.string().trim().min(2, "Enter the city").max(60),
    region: z.string().trim().max(60).optional().or(z.literal("")),
    postal: z.string().trim().max(12).optional().or(z.literal("")),
    country: z.string().trim().min(2).max(2).optional().or(z.literal("")),
  }),
  paymentMethod: z.enum(["cod", "tap", "stripe"]),
  items: z.array(checkoutItemSchema).min(1, "Your bag is empty").max(30),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

/* ------------------------- admin (Phase 6) ------------------------- */

const minorUnits = z
  .number()
  .int()
  .min(0)
  .max(100_000_000);

const slugString = z
  .string()
  .trim()
  .min(2)
  .max(80)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "lowercase-kebab-case only");

export const adminProductSchema = z.object({
  name: z.string().trim().min(2).max(120),
  nameAr: z.string().trim().min(2).max(120),
  slug: slugString,
  description: z.string().trim().max(4000),
  descriptionAr: z.string().trim().max(4000),
  price: minorUnits,
  discountPrice: z.number().int().min(0).max(100_000_000).nullable(),
  stock: z.number().int().min(0).max(1_000_000),
  sku: z.string().trim().min(3).max(40),
  published: z.boolean(),
  colors: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(40),
        nameAr: z.string().trim().min(1).max(40),
        hex: z.string().regex(/^#[0-9a-fA-F]{6}$/),
      }),
    )
    .max(12),
  sizes: z.array(z.string().trim().min(1).max(20)).max(20),
  images: z.array(z.string().trim().min(1).max(300)).max(10),
  categoryIds: z.array(z.string().min(1)).max(6),
});

export type AdminProductInput = z.infer<typeof adminProductSchema>;

export const bannerSchema = z.object({
  placement: z.enum(["announcement", "offer"]),
  titleEn: z.string().trim().min(1).max(140),
  titleAr: z.string().trim().min(1).max(140),
  subtitleEn: z.string().trim().max(300),
  subtitleAr: z.string().trim().max(300),
  link: z
    .string()
    .trim()
    .max(300)
    .refine((v) => v === "" || v.startsWith("/") || v.startsWith("http"), {
      message: "must be a relative path or https URL",
    }),
  image: z.string().trim().max(300),
  enabled: z.boolean(),
  sortOrder: z.number().int().min(0).max(9999),
});

export const settingsSchema = z.object({
  freeShippingThreshold: z.number().int().min(0).max(10_000_000),
  flatShippingFee: z.number().int().min(0).max(1_000_000),
  codEnabled: z.boolean(),
});

export const orderStatusSchema = z.object({
  status: z.enum(["CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"]),
  note: z.string().trim().max(300).optional(),
});

/** Review submission (Phase 7) — one per user per product, verified purchase. */
export const reviewSchema = z.object({
  productId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().max(100).optional(),
  body: z.string().trim().min(5).max(2000),
});
