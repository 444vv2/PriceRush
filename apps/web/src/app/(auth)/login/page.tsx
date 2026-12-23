import Link from "next/link";
import { AuthCard } from "@/features/auth/components/AuthCard";
import { CredentialsForm } from "@/features/auth/components/CredentialsForm";
import { OAuthButtons } from "@/features/auth/components/OAuthButtons";
import { Divider } from "@/components/ui/Divider";

const ERRORS: Record<string, string> = {
  account_exists:
    "An account with this email already exists. Sign in the way you signed up.",
  sign_in_expired: "The sign-in took too long or was started elsewhere. Please try again.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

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
        {error && ERRORS[error] && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {ERRORS[error]}
          </p>
        )}
        <CredentialsForm mode="login" />

        <Divider />
        <OAuthButtons />
      </div>
    </AuthCard>
  );
}
