"use client";

import type { ReactNode } from "react";
import { ThemeProvider } from "@/context/ThemeProvider";
import { SettingsProvider } from "@/context/SettingsProvider";
import { AuthProvider } from "@/context/AuthProvider";
import { CartProvider } from "@/context/CartProvider";
import { UIProvider } from "@/context/UIProvider";
import { QuickViewModal } from "@/components/products/QuickViewModal";

/** Single composition point for all client-side providers. */
export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <SettingsProvider>
        <AuthProvider>
          <CartProvider>
            <UIProvider>
              {children}
              <QuickViewModal />
            </UIProvider>
          </CartProvider>
        </AuthProvider>
      </SettingsProvider>
    </ThemeProvider>
  );
}
