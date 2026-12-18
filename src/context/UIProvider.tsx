"use client";

/* ============================================================
 * Global UI state: the Quick View modal shared by product
 * cards, search results and rails.
 * ============================================================ */
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import type { Product } from "@/types";

interface UIValue {
  quickView: Product | null;
  openQuickView: (product: Product) => void;
  closeQuickView: () => void;
}

const UIContext = createContext<UIValue | null>(null);

export function UIProvider({ children }: { children: ReactNode }) {
  const [quickView, setQuickView] = useState<Product | null>(null);

  const openQuickView = useCallback((product: Product) => setQuickView(product), []);
  const closeQuickView = useCallback(() => setQuickView(null), []);

  return (
    <UIContext.Provider value={{ quickView, openQuickView, closeQuickView }}>
      {children}
    </UIContext.Provider>
  );
}

export function useUI(): UIValue {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error("useUI must be used within UIProvider");
  return ctx;
}
