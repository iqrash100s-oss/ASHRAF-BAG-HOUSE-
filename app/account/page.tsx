import { getSessionUser } from "@/lib/auth";
import { requireUser } from "@/lib/auth";
import { ProfileSection } from "@/components/account/ProfileSection";

export default async function AccountProfilePage() {
  await requireUser(); // layout already guards — keeps data local to the page
  const user = await getSessionUser();
  if (!user) return null;

  return <ProfileSection user={user} />;
}
