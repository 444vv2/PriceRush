"use client";

import { useState } from "react";
import { useCurrentUser } from "@/features/account/useCurrentUser";
import { ProfileCard } from "@/features/account/components/ProfileCard";
import { AvatarUploader } from "@/features/account/components/AvatarUploader";
import { MyAlerts } from "@/features/alerts/components/MyAlerts";
import { TelegramLinkCard } from "@/features/account/components/TelegramLinkCard";

export default function AccountPage() {
  const { user, isLoading, error, refetch } = useCurrentUser();
  const [uploadedAvatarUrl, setUploadedAvatarUrl] = useState<string | null>(
    null,
  );

  if (isLoading) {
    return <p className="p-6 text-sm text-gray-500">Loading...</p>;
  }

  if (error) {
    return <p className="p-6 text-sm text-red-600">{error}</p>;
  }

  if (!user) {
    return null;
  }

  const avatarUrl = uploadedAvatarUrl ?? user.avatarUrl;

  return (
    <div className="grid gap-8 p-4 sm:p-6 xl:grid-cols-[28rem_minmax(0,1fr)]">
      <div className="max-w-md space-y-6">
        <h1 className="text-lg font-semibold">Account</h1>

        <AvatarUploader
          avatarUrl={avatarUrl}
          displayName={user.displayName ?? user.email}
          onUploaded={setUploadedAvatarUrl}
        />

        <ProfileCard user={user} />

        <TelegramLinkCard user={user} onChanged={refetch} />
      </div>

      <MyAlerts />
    </div>
  );
}
