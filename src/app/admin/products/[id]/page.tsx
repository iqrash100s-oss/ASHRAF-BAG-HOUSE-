import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { ProductForm, type ProductInitial } from "@/components/admin/ProductForm";

export const metadata: Metadata = { title: "Edit product" };
export const instant = false;

interface ColorRow {
  name?: unknown;
  nameAr?: unknown;
  hex?: unknown;
}

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;

  const [product, categories] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: {
        images: { orderBy: { sortOrder: "asc" } },
        categories: { select: { id: true } },
      },
    }),
    prisma.category.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);
  if (!product) notFound();

  const rawColors = Array.isArray(product.colors) ? (product.colors as ColorRow[]) : [];
  const initial: ProductInitial = {
    id: product.id,
    name: product.name,
    nameAr: product.nameAr,
    slug: product.slug,
    description: product.description,
    descriptionAr: product.descriptionAr,
    price: product.price,
    discountPrice: product.discountPrice,
    stock: product.stock,
    sku: product.sku,
    published: product.published,
    colors: rawColors
      .filter((c) => c && typeof c.name === "string")
      .map((c) => ({
        name: String(c.name),
        nameAr: typeof c.nameAr === "string" ? c.nameAr : String(c.name),
        hex: typeof c.hex === "string" && /^#[0-9a-fA-F]{6}$/.test(c.hex) ? c.hex : "#1c1a17",
      })),
    sizes: product.sizes,
    images: product.images.map((img) => img.url),
    categoryIds: product.categories.map((c) => c.id),
  };

  return <ProductForm mode="edit" initial={initial} categories={categories} />;
}
