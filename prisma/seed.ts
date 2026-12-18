/* ============================================================
 * Database seed — loads categories + sample products.
 * Run:  npx tsx prisma/seed.ts        (after migrate)
 * ============================================================ */
import { PrismaClient } from "@prisma/client";
import type { Prisma } from "@prisma/client";
import { SAMPLE_PRODUCTS } from "../src/lib/sample-catalog";
import { CATEGORIES } from "../src/lib/constants";

const prisma = new PrismaClient();

async function main() {
  // Idempotency guard (Phase 9): a live catalog is never re-seeded —
  // the upsert's update branch would overwrite admin edits on every
  // deploy. First deploy seeds automatically; later runs skip unless
  // you pass --force (npx prisma db seed -- --force).
  const existing = await prisma.product.count();
  if (existing > 0 && !process.argv.includes("--force")) {
    console.log(`✓ already seeded (${existing} products) — skipping`);
    return;
  }

  // --- Categories ---
  for (const cat of CATEGORIES) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, nameAr: cat.nameAr, image: cat.image },
      create: { slug: cat.slug, name: cat.name, nameAr: cat.nameAr, image: cat.image },
    });
  }
  console.log(`✓ ${CATEGORIES.length} categories`);

  // --- Products ---
  for (const p of SAMPLE_PRODUCTS) {
    const base = {
      slug: p.slug,
      name: p.name,
      nameAr: p.nameAr,
      description: p.description,
      descriptionAr: p.descriptionAr,
      price: p.price,
      discountPrice: p.discountPrice ?? null,
      sku: p.sku,
      brand: p.brand,
      stock: p.stock,
      colors: p.colors as unknown as Prisma.InputJsonValue,
      sizes: p.sizes ?? [],
      rating: p.rating,
      reviewCount: p.reviewCount,
      sold: p.sold,
      featured: p.featured ?? false,
      isNew: p.isNew ?? false,
      bestSeller: p.bestSeller ?? false,
      published: true,
      createdAt: new Date(p.createdAt),
    };
    const imageRows = p.images.map((url, i) => ({ url, alt: p.name, sortOrder: i }));
    const categorySlugs = p.categories.map((slug) => ({ slug }));

    await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        ...base,
        categories: { set: categorySlugs },
        images: { deleteMany: {}, create: imageRows },
      },
      create: {
        ...base,
        categories: { connect: categorySlugs },
        images: { create: imageRows },
      },
    });
  }
  console.log(`✓ ${SAMPLE_PRODUCTS.length} products`);

  const total = await prisma.product.count();
  const cats = await prisma.category.count();
  console.log(`✓ database ready — ${total} products, ${cats} categories`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (err) => {
    console.error("seed failed:", err);
    await prisma.$disconnect();
    process.exit(1);
  });
