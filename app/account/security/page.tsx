import { requireUser } from "@/lib/auth";
import { ChangePasswordForm } from "@/components/account/ChangePasswordForm";

export default async function AccountSecurityPage() {
  await requireUser();
  return <ChangePasswordForm />;
}
