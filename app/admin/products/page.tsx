import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { ProductsTable, type ProductRow } from "@/components/admin/ProductsTable";

export const metadata: Metadata = { title: "Products" };
export const instant = false;

const PAGE_SIZE = 12;
type Filter = "all" | "published" | "draft" | "low";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; filter?: string; page?: string }>;
}) {
  await requireAdmin();
  const sp = await searchParams;

  const q = (sp.q ?? "").trim().slice(0, 80);
  const filter: Filter =
    sp.filter === "published" || sp.filter === "draft" || sp.filter === "low"
      ? sp.filter
      : "all";
  const page = Math.max(1, Math.min(500, Number(sp.page) || 1));

  const where = {
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" as const } },
            { sku: { contains: q, mode: "insensitive" as const } },
            { slug: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
    ...(filter === "published" ? { published: true } : {}),
    ...(filter === "draft" ? { published: false } : {}),
    ...(filter === "low" ? { published: true, stock: { lte: 5 } } : {}),
  };

  const [total, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      orderBy: [{ published: "desc" }, { stock: "asc" }, { createdAt: "desc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        id: true,
        name: true,
        nameAr: true,
        sku: true,
        price: true,
        discountPrice: true,
        stock: true,
        published: true,
      },
    }),
  ]);

  const rows: ProductRow[] = products;

  return (
    <ProductsTable
      rows={rows}
      total={total}
      page={page}
      pageSize={PAGE_SIZE}
      q={q}
      filter={filter}
    />
  );
}
