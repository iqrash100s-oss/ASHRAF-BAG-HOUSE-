import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AddressBook } from "@/components/account/AddressBook";

export default async function AccountAddressesPage() {
  const user = await requireUser();

  const addresses = await prisma.address.findMany({
    where: { userId: user.id },
    orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }],
  });

  return (
    <AddressBook
      addresses={addresses.map((a) => ({
        id: a.id,
        label: a.label,
        fullName: a.fullName,
        phone: a.phone,
        line1: a.line1,
        line2: a.line2,
        city: a.city,
        region: a.region,
        postalCode: a.postalCode,
        country: a.country,
        isDefault: a.isDefault,
      }))}
    />
  );
}
