import Link from "next/link";
import { AuthCard } from "@/features/auth/components/AuthCard";
import { CredentialsForm } from "@/features/auth/components/CredentialsForm";
import { OAuthButtons } from "@/features/auth/components/OAuthButtons";
import { Divider } from "@/components/ui/Divider";

export default function RegisterPage() {
  return (
    <AuthCard
      title="Create an account"
      subtitle="Register to save your shopping carts and track discounts."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-emerald-600 hover:text-emerald-700"
          >
            Log in
          </Link>
        </>
      }
    >
      <div className="flex flex-col gap-6">
        <CredentialsForm mode="register" />
        <Divider />
        <OAuthButtons />
        <p className="text-center text-xs text-neutral-400">
          By registering, you agree to our rules.
        </p>
      </div>
    </AuthCard>
  );
}
