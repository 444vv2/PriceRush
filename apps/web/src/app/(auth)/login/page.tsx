import Link from "next/link";
import { AuthCard } from "@/features/auth/components/AuthCard";
import { CredentialsForm } from "@/features/auth/components/CredentialsForm";
import { OAuthButtons } from "@/features/auth/components/OAuthButtons";
import { Divider } from "@/components/ui/Divider";

export default function LoginPage() {
  return (
    <AuthCard
      title="Login"
      subtitle="Log in to save your shopping carts and track discounts."
      footer={
        <>
          No account?{" "}
          <Link
            href="/register"
            className="font-medium text-emerald-600 hover:text-emerald-700"
          >
            Register
          </Link>
        </>
      }
    >
      <div className="flex flex-col gap-6">
        <CredentialsForm mode="login" />

        <Divider />
        <OAuthButtons />
      </div>
    </AuthCard>
  );
}
