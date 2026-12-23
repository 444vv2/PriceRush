"use client";

import { useState } from "react";
import { useCurrentUser } from "@/features/account/useCurrentUser";
import { ProfileCard } from "@/features/account/components/ProfileCard";
import { AvatarUploader } from "@/features/account/components/AvatarUploader";
import { Notice } from "@/components/ui/Notice";
import { SignOutButton } from "@/features/auth/components/SignOutButton";
import { MyAlerts } from "@/features/alerts/components/MyAlerts";
import { TelegramLinkCard } from "@/features/account/components/TelegramLinkCard";

export default function AccountPage() {
  const { user, isLoading, error, refetch } = useCurrentUser();
  const [uploadedAvatarUrl, setUploadedAvatarUrl] = useState<string | null>(
    null,
  );

  if (isLoading) return <Notice>Завантаження…</Notice>;
  if (error) return <Notice isError>{error}</Notice>;
  if (!user) {
    return null;
  }

  const avatarUrl = uploadedAvatarUrl ?? user.avatarUrl;

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,28rem)_minmax(0,1fr)]">
      <div className="space-y-5">
        <h1 className="font-display text-[38px] leading-none font-bold sm:text-5xl">Акаунт</h1>

        <AvatarUploader
          avatarUrl={avatarUrl}
          displayName={user.displayName ?? user.email}
          onUploaded={setUploadedAvatarUrl}
        />

        <ProfileCard user={user} />

        <TelegramLinkCard user={user} onChanged={refetch} />

        <SignOutButton />
      </div>

      <MyAlerts />
    </div>
  );
}
