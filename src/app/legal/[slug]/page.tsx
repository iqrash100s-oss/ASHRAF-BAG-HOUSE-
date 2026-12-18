import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LegalContent } from "@/components/legal/LegalContent";
import { LEGAL_DOCS, LEGAL_SLUGS } from "@/i18n/legal";

interface Props {
  params: Promise<{ slug: string }>;
}

// Legal docs are low-frequency, fully prerendered pages — a blocking
// params read is acceptable here (Next16 "instant shell" guidance).
export const instant = false;

export function generateStaticParams() {
  return LEGAL_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const doc = LEGAL_DOCS[slug]?.en;
  if (!doc) return {};
  return {
    title: doc.title,
    description: doc.intro,
    alternates: { canonical: `/legal/${slug}` },
  };
}

export default async function LegalPage({ params }: Props) {
  const { slug } = await params;
  if (!LEGAL_SLUGS.includes(slug)) notFound();
  return <LegalContent slug={slug} />;
}
