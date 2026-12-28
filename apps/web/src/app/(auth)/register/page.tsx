import Link from "next/link";
import { AuthCard } from "@/features/auth/components/AuthCard";
import { CredentialsForm } from "@/features/auth/components/CredentialsForm";
import { OAuthButtons } from "@/features/auth/components/OAuthButtons";
import { withReturnTo } from "@/lib/return-path";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ returnTo?: string }>;
}) {
  const { returnTo } = await searchParams;

  return (
    <AuthCard
      title="Реєстрація"
      subtitle="Створіть акаунт, щоб зберігати кошик і стежити за знижками"
      footer={
        <>
          Уже є акаунт?{" "}
          <Link
            href={withReturnTo("/login", returnTo)}
            className="text-ink underline underline-offset-4 hover:text-muted"
          >
            Увійти
          </Link>
        </>
      }
    >
      <div className="flex flex-col gap-6">
        <CredentialsForm mode="register" />
        <OAuthButtons />
      </div>
    </AuthCard>
  );
}
