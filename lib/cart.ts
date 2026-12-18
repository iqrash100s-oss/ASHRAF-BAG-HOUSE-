/* ============================================================
 * Cart & wishlist server operations (Phase 3+, owner-aware in Phase 4).
 *
 * Owner resolution order:
 *   1. signed-in session (userId)  — the account owns the rows
 *   2. anonymous `abh-guest` httpOnly cookie
 *
 * In Phase 4 login/register call mergeGuestIntoUser() so browsing
 * state moves onto the account seamlessly.
 *
 * NOTE: server-only module — import from route handlers / server
 * components, never from client components.
 * ============================================================ */
import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";
import { prisma } from "./db";
import { getSessionUser } from "./auth";
import type { CartItem } from "@/types";

export const GUEST_COOKIE = "abh-guest";

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  secure: process.env.NODE_ENV === "production",
  maxAge: 60 * 60 * 24 * 365, //1 year
};

export type Owner = { userId: string } | { guestId: string };

/** Read the guest id (never sets a cookie — safe for GETs). */
export async function readGuestId(): Promise<string | null> {
  const store = await cookies();
  return store.get(GUEST_COOKIE)?.value ?? null;
}

/** Read or create the guest id (sets the cookie — mutations only). */
export async function ensureGuestId(): Promise<string> {
  const store = await cookies();
  const existing = store.get(GUEST_COOKIE)?.value;
  if (existing) return existing;
  const id = `g_${randomUUID()}`;
  store.set(GUEST_COOKIE, id, COOKIE_OPTIONS);
  return id;
}

/** Who owns cart/wishlist rows for this request? Session wins. */
export async function resolveOwner(): Promise<Owner | null> {
  const user = await getSessionUser();
  if (user) return { userId: user.id };
  const guestId = await readGuestId();
  return guestId ? { guestId } : null;
}

/** Like resolveOwner, but mints a guest cookie when nobody owns anything. */
export async function ensureOwner(): Promise<Owner> {
  const existing = await resolveOwner();
  if (existing) return existing;
  return { guestId: await ensureGuestId() };
}

function cartWhere(owner: Owner) {
  return "userId" in owner ? { userId: owner.userId } : { guestId: owner.guestId };
}

function wishWhere(owner: Owner) {
  return "userId" in owner ? { userId: owner.userId } : { guestId: owner.guestId };
}

/** `productId__color__size` — same format the client uses (lib lineId). */
export function parseLineId(lineId: string): {
  productId: string;
  color: string;
  size: string;
} | null {
  const parts = lineId.split("__");
  if (parts.length !== 3) return null;
  const [productId, color, size] = parts;
  if (!productId) return null;
  return { productId, color: color ?? "", size: size ?? "" };
}

const lineInclude = {
  include: {
    product: {
      include: { images: { orderBy: { sortOrder: "asc" as const }, take: 1 } },
    },
  },
} as const;

type LineRecord = {
  id: string;
  color: string;
  size: string;
  quantity: number;
  product: {
    id: string;
    slug: string;
    name: string;
    nameAr: string;
    stock: number;
    published: boolean;
    price: number;
    discountPrice: number | null;
    images: { url: string }[];
  };
};

/** DB row → client CartItem; null = drop (unpublished / out of stock). */
function toLineDTO(line: LineRecord): CartItem | null {
  const p = line.product;
  if (!p.published || p.stock <= 0) return null;
  return {
    productId: p.id,
    slug: p.slug,
    name: p.name,
    nameAr: p.nameAr,
    image: p.images[0]?.url ?? `/images/products/${p.slug}.jpg`,
    price: p.discountPrice ?? p.price,
    color: line.color || undefined,
    size: line.size || undefined,
    qty: Math.min(line.quantity, p.stock),
    maxQty: p.stock,
  };
}

/**
 * Hydrated cart lines for the owner. Prunes rows that became
 * unpublished or sold out, and clamps qty to current stock.
 */
export async function getCartLines(owner: Owner): Promise<CartItem[]> {
  const cart = await prisma.cart.findUnique({
    where: cartWhere(owner),
    include: {
      items: {
        ...lineInclude,
        orderBy: { addedAt: "asc" },
      },
    },
  });
  if (!cart) return [];

  const lines: CartItem[] = [];
  const pruneIds: string[] = [];
  for (const raw of cart.items) {
    const dto = toLineDTO(raw as unknown as LineRecord);
    if (dto) lines.push(dto);
    else pruneIds.push(raw.id);
  }
  if (pruneIds.length > 0) {
    await prisma.cartItem.deleteMany({ where: { id: { in: pruneIds } } });
  }
  return lines;
}

async function getOrCreateCart(owner: Owner) {
  const where = cartWhere(owner);
  const existing = await prisma.cart.findUnique({ where });
  if (existing) return existing;
  return prisma.cart.create({
    data: "userId" in owner ? { userId: owner.userId } : { guestId: owner.guestId },
  });
}

/** Add (or increment) one line. Throws if the product can't be bought. */
export async function addLine(
  owner: Owner,
  input: { productId: string; color?: string; size?: string; qty?: number },
): Promise<void> {
  const product = await prisma.product.findUnique({
    where: { id: input.productId },
    select: { id: true, stock: true, published: true },
  });
  if (!product || !product.published || product.stock <= 0) {
    throw new Error("PRODUCT_UNAVAILABLE");
  }

  const cart = await getOrCreateCart(owner);
  const color = input.color ?? "";
  const size = input.size ?? "";
  const qty = Math.max(1, input.qty ?? 1);

  const existing = await prisma.cartItem.findUnique({
    where: {
      cartId_productId_color_size: {
        cartId: cart.id,
        productId: product.id,
        color,
        size,
      },
    },
  });

  if (existing) {
    await prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity: Math.min(existing.quantity + qty, product.stock) },
    });
  } else {
    await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        productId: product.id,
        color,
        size,
        quantity: Math.min(qty, product.stock),
      },
    });
  }
}

/** Set a line's quantity (0 removes it). Returns false if line missing. */
export async function setLineQty(
  owner: Owner,
  lineId: string,
  qty: number,
): Promise<boolean> {
  const parsed = parseLineId(lineId);
  if (!parsed) return false;
  const cart = await prisma.cart.findUnique({ where: cartWhere(owner) });
  if (!cart) return false;

  const existing = await prisma.cartItem.findUnique({
    where: {
      cartId_productId_color_size: {
        cartId: cart.id,
        productId: parsed.productId,
        color: parsed.color,
        size: parsed.size,
      },
    },
  });
  if (!existing) return false;

  if (qty <= 0) {
    await prisma.cartItem.delete({ where: { id: existing.id } });
    return true;
  }

  const product = await prisma.product.findUnique({
    where: { id: parsed.productId },
    select: { stock: true },
  });
  const max = Math.max(1, product?.stock ?? qty);
  await prisma.cartItem.update({
    where: { id: existing.id },
    data: { quantity: Math.min(qty, max) },
  });
  return true;
}

/** Remove one line by lineId. */
export async function removeLine(owner: Owner, lineId: string): Promise<boolean> {
  const parsed = parseLineId(lineId);
  if (!parsed) return false;
  const cart = await prisma.cart.findUnique({ where: cartWhere(owner) });
  if (!cart) return false;
  const res = await prisma.cartItem.deleteMany({
    where: {
      cartId: cart.id,
      productId: parsed.productId,
      color: parsed.color,
      size: parsed.size,
    },
  });
  return res.count > 0;
}

/** Empty the cart. */
export async function clearLines(owner: Owner): Promise<void> {
  const cart = await prisma.cart.findUnique({ where: cartWhere(owner) });
  if (!cart) return;
  await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
}

/** Replace the entire cart (hydration merge). Lines are clamped on read. */
export async function replaceLines(
  owner: Owner,
  lines: { productId: string; color?: string; size?: string; qty?: number }[],
): Promise<void> {
  const cart = await getOrCreateCart(owner);
  await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
  if (lines.length === 0) return;

  const products = await prisma.product.findMany({
    where: { id: { in: lines.map((l) => l.productId) }, published: true, stock: { gt: 0 } },
    select: { id: true, stock: true },
  });
  const stockById = new Map(products.map((p) => [p.id, p.stock]));

  for (const line of lines) {
    const stock = stockById.get(line.productId);
    if (!stock) continue; // skip unavailable products
    const qty = Math.max(1, line.qty ?? 1);
    await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        productId: line.productId,
        color: line.color ?? "",
        size: line.size ?? "",
        quantity: Math.min(qty, stock),
      },
    });
  }
}

/* ------------------------- wishlist ------------------------- */

export async function getWishlistIds(owner: Owner): Promise<string[]> {
  const rows = await prisma.wishlist.findMany({
    where: wishWhere(owner),
    select: { productId: true },
    orderBy: { createdAt: "asc" },
  });
  return rows.map((r) => r.productId);
}

/** Add to wishlist (idempotent). Throws if product unavailable. */
export async function addWishlist(owner: Owner, productId: string): Promise<void> {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { id: true, published: true },
  });
  if (!product || !product.published) throw new Error("PRODUCT_UNAVAILABLE");

  const where = wishWhere(owner);
  const existing = await prisma.wishlist.findFirst({
    where: { ...where, productId },
  });
  if (existing) return;
  await prisma.wishlist.create({
    data: {
      ...( "userId" in owner ? { userId: owner.userId } : { guestId: owner.guestId }),
      productId,
    },
  });
}

export async function removeWishlist(owner: Owner, productId: string): Promise<void> {
  await prisma.wishlist.deleteMany({ where: { ...wishWhere(owner), productId } });
}

/* ------------------------- guest → user merge (Phase 4) ------------------------- */

/**
 * Attach a browsing guest's cart & wishlist to the signed-in user.
 * Cart lines merge (qty summed, clamped to stock); wishlist rows move
 * over unless the user already saved the product. Idempotent.
 */
export async function mergeGuestIntoUser(
  guestId: string | null | undefined,
  userId: string,
): Promise<void> {
  if (!guestId || guestId === userId) return;

  const guestCart = await prisma.cart.findUnique({
    where: { guestId },
    include: { items: true },
  });

  if (guestCart) {
    const userCart = await prisma.cart.findUnique({ where: { userId } });

    if (!userCart) {
      // Simple case: the guest cart becomes the user's cart.
      await prisma.cart.update({
        where: { id: guestCart.id },
        data: { userId, guestId: null },
      });
    } else {
      for (const line of guestCart.items) {
        const product = await prisma.product.findUnique({
          where: { id: line.productId },
          select: { stock: true },
        });
        const stock = product?.stock ?? 0;
        if (stock <= 0) continue;

        const existing = await prisma.cartItem.findUnique({
          where: {
            cartId_productId_color_size: {
              cartId: userCart.id,
              productId: line.productId,
              color: line.color,
              size: line.size,
            },
          },
        });
        if (existing) {
          await prisma.cartItem.update({
            where: { id: existing.id },
            data: { quantity: Math.min(existing.quantity + line.quantity, stock) },
          });
        } else {
          await prisma.cartItem.create({
            data: {
              cartId: userCart.id,
              productId: line.productId,
              color: line.color,
              size: line.size,
              quantity: Math.min(line.quantity, stock),
            },
          });
        }
      }
      await prisma.cart.delete({ where: { id: guestCart.id } }); // cascades guest lines
    }
  }

  // Wishlist: move rows over, drop duplicates.
  const guestWishes = await prisma.wishlist.findMany({ where: { guestId } });
  for (const wish of guestWishes) {
    const already = await prisma.wishlist.findUnique({
      where: { userId_productId: { userId, productId: wish.productId } },
    });
    if (already) {
      await prisma.wishlist.delete({ where: { id: wish.id } });
    } else {
      await prisma.wishlist.update({
        where: { id: wish.id },
        data: { userId, guestId: null },
      });
    }
  }
}
