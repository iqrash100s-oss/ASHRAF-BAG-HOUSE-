"use client";

/* ============================================================
 * Shopping cart + wishlist state.
 *  • localStorage mirror → instant hydration + offline fallback
 *  • PostgreSQL via /api/cart & /api/wishlist → durable persistence
 *    (anonymous `abh-guest` httpOnly cookie; Phase 4 migrates it to
 *    the logged-in user)
 *
 * Load: local hydrate instantly → fetch server → union-merge → push
 * differences. Mutations are optimistic locally and synced in the
 * background (never blocks the UI; API down = local stays authoritative).
 * The public API of this hook is unchanged since Phase 1.
 * ============================================================ */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { CartItem, Product } from "@/types";
import { fetchStoreConfig } from "@/lib/store-config";
import { site } from "@/lib/site";

const CART_KEY = "abh-cart";
const WISHLIST_KEY = "abh-wishlist";

/** Stable identity for a cart line (product + variant). */
export function lineId(item: Pick<CartItem, "productId" | "color" | "size">): string {
  return `${item.productId}__${item.color ?? ""}__${item.size ?? ""}`;
}

interface AddOptions {
  color?: string;
  size?: string;
  qty?: number;
}

interface StoreValue {
  items: CartItem[];
  addItem: (product: Product, options?: AddOptions) => void;
  removeItem: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  clearCart: () => void;
  count: number;
  subtotal: number;
  /** Amount (SAR minor units) still needed to unlock free shipping. */
  freeShippingRemaining: number;
  /** Active free-shipping threshold (admin-configurable, minor units). */
  freeShippingThreshold: number;
  isWished: (productId: string) => boolean;
  toggleWishlist: (product: Product) => void;
  removeWishlist: (productId: string) => void;
  wishlistIds: string[];
}

const StoreContext = createContext<StoreValue | null>(null);

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T) : fallback;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* quota / private mode */
  }
}

/** Fire-and-forget sync — failures keep the local mirror authoritative. */
function sync(url: string, init?: RequestInit): void {
  const headers = new Headers(init?.headers);
  if (init?.body) headers.set("content-type", "application/json");
  void fetch(url, { ...init, headers }).catch(() => {
    /* API/DB unreachable → local-only mode */
  });
}

/** Union by line id; qty = max(local, server); server copy wins on data. */
function mergeCart(local: CartItem[], server: CartItem[]): CartItem[] {
  const map = new Map<string, CartItem>();
  for (const s of server) map.set(lineId(s), s);
  for (const l of local) {
    const key = lineId(l);
    const existing = map.get(key);
    if (!existing) map.set(key, l);
    else if (l.qty > existing.qty) map.set(key, { ...existing, qty: l.qty });
  }
  return [...map.values()];
}

function sameLines(a: CartItem[], b: CartItem[]): boolean {
  if (a.length !== b.length) return false;
  const map = new Map(b.map((i) => [lineId(i), i]));
  return a.every((i) => map.get(lineId(i))?.qty === i.qty);
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  // Guards: mutations fired during initial reconcile must not be clobbered.
  const mutationsRef = useRef(0);
  const wishRef = useRef<string[]>([]);
  useEffect(() => {
    wishRef.current = wishlistIds;
  }, [wishlistIds]);

  // Hydrate from localStorage once, then reconcile with the server.
  useEffect(() => {
    const localCart = safeRead<CartItem[]>(CART_KEY, []);
    const localWish = safeRead<string[]>(WISHLIST_KEY, []);
    setItems(localCart);
    setWishlistIds(localWish);
    setHydrated(true);

    let cancelled = false;
    (async () => {
      try {
        const [cartRes, wishRes] = await Promise.all([
          fetch("/api/cart"),
          fetch("/api/wishlist"),
        ]);
        if (!cartRes.ok || !wishRes.ok) return; // API down → stay local
        const serverCart = (((await cartRes.json()).items ?? []) as CartItem[]) || [];
        const serverIds = (((await wishRes.json()).ids ?? []) as string[]) || [];
        if (cancelled || mutationsRef.current > 0) return;

        // Cart: merge local ↔ server, push any difference.
        const merged = mergeCart(localCart, serverCart);
        setItems(merged);
        if (!sameLines(merged, serverCart)) {
          sync("/api/cart", {
            method: "PUT",
            body: JSON.stringify({
              lines: merged.map((i) => ({
                productId: i.productId,
                color: i.color,
                size: i.size,
                qty: i.qty,
              })),
            }),
          });
        }

        // Wishlist: union, save any ids the server is missing.
        const union = Array.from(new Set([...localWish, ...serverIds]));
        setWishlistIds(union);
        const missing = union.filter((id) => !serverIds.includes(id));
        if (missing.length > 0) {
          sync("/api/wishlist", {
            method: "POST",
            body: JSON.stringify({ productIds: missing }),
          });
        }
      } catch {
        /* offline → local mirror stays authoritative */
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // localStorage mirrors (instant hydration on next visit / fallback).
  useEffect(() => {
    if (!hydrated) return;
    safeWrite(CART_KEY, items);
  }, [items, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    safeWrite(WISHLIST_KEY, wishlistIds);
  }, [wishlistIds, hydrated]);

  const addItem = useCallback((product: Product, options: AddOptions = {}) => {
    mutationsRef.current += 1;
    const color = options.color ?? product.colors[0]?.name;
    const size = options.size ?? product.sizes?.[0];
    const qty = Math.max(1, options.qty ?? 1);

    setItems((current) => {
      const id = lineId({ productId: product.id, color, size });
      const existing = current.find((item) => lineId(item) === id);
      if (existing) {
        return current.map((item) =>
          lineId(item) === id
            ? { ...item, qty: Math.min(item.qty + qty, item.maxQty) }
            : item,
        );
      }
      const unitPrice = product.discountPrice ?? product.price;
      return [
        ...current,
        {
          productId: product.id,
          slug: product.slug,
          name: product.name,
          nameAr: product.nameAr,
          image: product.images[0],
          price: unitPrice,
          color,
          size,
          qty: Math.min(qty, product.stock),
          maxQty: product.stock,
        },
      ];
    });

    sync("/api/cart", {
      method: "POST",
      body: JSON.stringify({ productId: product.id, color, size, qty }),
    });
  }, []);

  const removeItem = useCallback((id: string) => {
    mutationsRef.current += 1;
    setItems((current) => current.filter((item) => lineId(item) !== id));
    sync(`/api/cart?lineId=${encodeURIComponent(id)}`, { method: "DELETE" });
  }, []);

  const setQty = useCallback((id: string, qty: number) => {
    mutationsRef.current += 1;
    setItems((current) =>
      current
        .map((item) =>
          lineId(item) === id ? { ...item, qty: Math.min(Math.max(qty, 0), item.maxQty) } : item,
        )
        .filter((item) => item.qty > 0),
    );
    if (qty <= 0) {
      sync(`/api/cart?lineId=${encodeURIComponent(id)}`, { method: "DELETE" });
    } else {
      sync("/api/cart", {
        method: "PATCH",
        body: JSON.stringify({ lineId: id, qty }),
      });
    }
  }, []);

  const clearCart = useCallback(() => {
    mutationsRef.current += 1;
    setItems([]);
    sync("/api/cart?clear=1", { method: "DELETE" });
  }, []);

  const toggleWishlist = useCallback((product: Product) => {
    mutationsRef.current += 1;
    const has = wishRef.current.includes(product.id);
    setWishlistIds((current) =>
      has ? current.filter((id) => id !== product.id) : [...current, product.id],
    );
    if (has) {
      sync(`/api/wishlist?productId=${encodeURIComponent(product.id)}`, {
        method: "DELETE",
      });
    } else {
      sync("/api/wishlist", {
        method: "POST",
        body: JSON.stringify({ productId: product.id }),
      });
    }
  }, []);

  const removeWishlist = useCallback((productId: string) => {
    mutationsRef.current += 1;
    setWishlistIds((current) => current.filter((id) => id !== productId));
    sync(`/api/wishlist?productId=${encodeURIComponent(productId)}`, {
      method: "DELETE",
    });
  }, []);

  const count = useMemo(() => items.reduce((sum, item) => sum + item.qty, 0), [items]);
  const subtotal = useMemo(() => items.reduce((sum, item) => sum + item.price * item.qty, 0), [items]);

  // Admin-configurable threshold (site.ts default until /api/config lands).
  const [storeThreshold, setStoreThreshold] = useState<number>(
    site.freeShippingThreshold,
  );
  useEffect(() => {
    let alive = true;
    fetchStoreConfig()
      .then((c) => {
        if (alive) setStoreThreshold(c.freeShippingThreshold);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  const freeShippingRemaining = useMemo(
    () => Math.max(0, storeThreshold - subtotal),
    [subtotal, storeThreshold],
  );

  const isWished = useCallback((productId: string) => wishlistIds.includes(productId), [wishlistIds]);

  const value: StoreValue = {
    items,
    addItem,
    removeItem,
    setQty,
    clearCart,
    count,
    subtotal,
    freeShippingRemaining,
    freeShippingThreshold: storeThreshold,
    isWished,
    toggleWishlist,
    removeWishlist,
    wishlistIds,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useCart(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
