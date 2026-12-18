-- Phase 3: guest carts & wishlists (anonymous browser persistence via httpOnly cookie).
-- Generated to match prisma/schema.prisma (guest_cart).

-- Cart: userId becomes optional (Phase 4 login), new unique guestId
ALTER TABLE "Cart" ALTER COLUMN "userId" DROP NOT NULL;
ALTER TABLE "Cart" ADD COLUMN "guestId" TEXT;
CREATE UNIQUE INDEX "Cart_guestId_key" ON "Cart"("guestId");

-- CartItem: colour/size as plain strings ("" = none) replace variantId
ALTER TABLE "CartItem" DROP CONSTRAINT "CartItem_variantId_fkey";
DROP INDEX "CartItem_cartId_productId_variantId_key";
ALTER TABLE "CartItem" DROP COLUMN "variantId";
ALTER TABLE "CartItem" ADD COLUMN "color" TEXT NOT NULL DEFAULT '';
ALTER TABLE "CartItem" ADD COLUMN "size" TEXT NOT NULL DEFAULT '';
CREATE UNIQUE INDEX "CartItem_cartId_productId_color_size_key" ON "CartItem"("cartId", "productId", "color", "size");

-- Wishlist: userId becomes optional, new unique (guestId, productId)
ALTER TABLE "Wishlist" ALTER COLUMN "userId" DROP NOT NULL;
ALTER TABLE "Wishlist" ADD COLUMN "guestId" TEXT;
CREATE UNIQUE INDEX "Wishlist_guestId_productId_key" ON "Wishlist"("guestId", "productId");
