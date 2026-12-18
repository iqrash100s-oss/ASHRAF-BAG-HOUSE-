import type { Metadata } from "next";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { CheckoutPageContent } from "@/components/checkout/CheckoutPageContent";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false },
};

export const instant = false; // reads the session cookie for address prefill

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ canceled?: string }>;
}) {
  // Guests can check out too — the client sends the cart items in the
  // payload; only the address book requires an account.
  const user = await getSessionUser();
  const addresses = user
    ? await prisma.address.findMany({
        where: { userId: user.id },
        orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }],
      })
    : [];

  const { canceled } = await searchParams;

  return (
    <div className="container-site py-10 lg:py-14">
      <CheckoutPageContent
        prefill={
          user
            ? { name: user.name, email: user.email, phone: user.phone ?? "" }
            : null
        }
        addresses={addresses.map((a) => ({
          id: a.id,
          label: a.label,
          fullName: a.fullName,
          phone: a.phone,
          line1: a.line1,
          line2: a.line2 ?? "",
          city: a.city,
          region: a.region ?? "",
          postalCode: a.postalCode ?? "",
          country: a.country,
        }))}
        canceled={Boolean(canceled)}
      />
    </div>
  );
}
