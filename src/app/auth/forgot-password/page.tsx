import type { Metadata } from "next";
import { ForgotForm } from "@/components/auth/ForgotForm";

export const metadata: Metadata = {
  title: "Reset Password",
  robots: { index: false },
};

export default function ForgotPasswordPage() {
  return (
    <div className="container-site flex justify-center py-10 lg:py-16">
      <div className="w-full max-w-md">
        <ForgotForm />
      </div>
    </div>
  );
}
