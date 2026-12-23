import Link from "next/link";
import { AuthCard } from "@/features/auth/components/AuthCard";
import { CredentialsForm } from "@/features/auth/components/CredentialsForm";
import { OAuthButtons } from "@/features/auth/components/OAuthButtons";
import { Divider } from "@/components/ui/Divider";

export default function RegisterPage() {
  return (
    <AuthCard
      title="Реєстрація"
      subtitle="Створіть акаунт, щоб зберігати кошик і стежити за знижками."
      footer={
        <>
          Уже є акаунт?{" "}
          <Link
            href="/login"
            className="font-medium text-accent hover:text-accent"
          >
            Увійти
          </Link>
        </>
      }
    >
      <div className="flex flex-col gap-6">
        <CredentialsForm mode="register" />
        <Divider />
        <OAuthButtons />
        <p className="text-center text-sm text-muted">
          Реєструючись, ви погоджуєтеся з нашими правилами.
        </p>
      </div>
    </AuthCard>
  );
}
