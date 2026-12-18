import type { Metadata } from "next";
import { ResetForm } from "@/components/auth/ResetForm";

export const metadata: Metadata = {
  title: "Choose a New Password",
  robots: { index: false },
};

export const instant = false;

interface Props {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function ResetPasswordPage({ searchParams }: Props) {
  const sp = await searchParams;
  const token = typeof sp.token === "string" ? sp.token : undefined;

  return (
    <div className="container-site flex justify-center py-10 lg:py-16">
      <div className="w-full max-w-md">
        <ResetForm token={token} />
      </div>
    </div>
  );
}
