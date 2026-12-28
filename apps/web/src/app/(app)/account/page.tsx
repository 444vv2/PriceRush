"use client";

import { useState } from "react";
import { useCurrentUser } from "@/features/account/useCurrentUser";
import { AvatarUploader } from "@/features/account/components/AvatarUploader";
import { Notice } from "@/components/ui/Notice";
import { PageTitle } from "@/components/ui/PageTitle";
import { SignOutButton } from "@/features/auth/components/SignOutButton";
import { MyAlerts } from "@/features/alerts/components/MyAlerts";
import { TelegramLinkCard } from "@/features/account/components/TelegramLinkCard";

export default function AccountPage() {
  const { user, isLoading, error, refetch } = useCurrentUser();
  const [uploadedAvatarUrl, setUploadedAvatarUrl] = useState<string | null>(
    null,
  );

  if (isLoading) return <Notice>Завантаження…</Notice>;
  if (!user) return error && <Notice isError>{error}</Notice>;

  const avatarUrl = uploadedAvatarUrl ?? user.avatarUrl;

  return (
    <div className="space-y-8">
      <PageTitle>Акаунт</PageTitle>
      {error && <Notice isError>{error}</Notice>}

      <div className="grid gap-10 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:gap-16">
        <div className="space-y-6">
          <AvatarUploader user={user} avatarUrl={avatarUrl} onUploaded={setUploadedAvatarUrl} />

          <TelegramLinkCard user={user} onChanged={refetch} />

          <div className="border-t border-line pt-5">
            <SignOutButton />
          </div>
        </div>

        <MyAlerts />
      </div>
    </div>
  );
}
