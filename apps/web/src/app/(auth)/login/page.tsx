import Link from "next/link";
import { AuthCard } from "@/features/auth/components/AuthCard";
import { CredentialsForm } from "@/features/auth/components/CredentialsForm";
import { OAuthButtons } from "@/features/auth/components/OAuthButtons";
import { withReturnTo } from "@/lib/return-path";

const ERRORS: Record<string, string> = {
  account_exists:
    "Акаунт із цією поштою вже є. Увійдіть так, як реєструвалися.",
  sign_in_failed: "Не вдалося увійти. Спробуйте ще раз або виберіть інший спосіб.",
  sign_in_expired: "Вхід тривав задовго або почався в іншому вікні. Спробуйте ще раз.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; returnTo?: string }>;
}) {
  const { error, returnTo } = await searchParams;

  return (
    <AuthCard
      title="Вхід"
      subtitle="Увійдіть, щоб зберігати кошик і стежити за знижками"
      footer={
        <>
          Ще немає акаунта?{" "}
          <Link
            href={withReturnTo("/register", returnTo)}
            className="text-ink underline underline-offset-4 hover:text-muted"
          >
            Зареєструватися
          </Link>
        </>
      }
    >
      <div className="flex flex-col gap-6">
        {error && ERRORS[error] && (
          <p role="alert" className="rounded-lg bg-danger/10 px-4 py-3 text-danger">
            {ERRORS[error]}
          </p>
        )}
        <CredentialsForm mode="login" />
        <OAuthButtons />
      </div>
    </AuthCard>
  );
}
