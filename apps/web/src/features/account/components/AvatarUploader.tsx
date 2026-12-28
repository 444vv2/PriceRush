"use client";

import { useRef, useState, type ChangeEvent } from "react";
import Image from "next/image";
import { ApiError } from "@/lib/api-client";
import { API_URL } from "@/lib/api-url";
import { uploadAvatar } from "../api";
import type { CurrentUser } from "../types";

interface AvatarUploaderProps {
  user: CurrentUser;
  avatarUrl: string | null;
  onUploaded: (avatarUrl: string) => void;
}

/** Photo, name and email of the signed-in user. */
export function AvatarUploader({
  user,
  avatarUrl,
  onUploaded,
}: AvatarUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);
    setIsUploading(true);
    try {
      const result = await uploadAvatar(file);
      onUploaded(result.avatarUrl);
    } catch (err) {
      const isRefused = err instanceof ApiError && [400, 413].includes(err.status);
      setError(
        isRefused
          ? "Це фото не підійде. Виберіть JPEG, PNG, WebP або GIF до 5 МБ."
          : "Не вдалося завантажити фото. Спробуйте пізніше.",
      );
    } finally {
      setIsUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div>
      <div className="flex items-center gap-4">
        <AvatarPreview avatarUrl={avatarUrl} displayName={user.displayName ?? user.email} />

        <div className="min-w-0 flex-1">
          {user.displayName && (
            <p className="truncate font-display text-xl font-semibold">{user.displayName}</p>
          )}
          <p className="truncate text-muted">{user.email}</p>
        </div>

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={isUploading}
          className="min-h-11 shrink-0 underline underline-offset-4 hover:text-muted disabled:opacity-50"
        >
          {isUploading ? "Завантажуємо…" : "Змінити фото"}
        </button>
      </div>
      {error && <p role="alert" className="mt-2 text-danger">{error}</p>}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
}

interface AvatarPreviewProps {
  avatarUrl: string | null;
  displayName: string;
}

function AvatarPreview({ avatarUrl, displayName }: AvatarPreviewProps) {
  if (!avatarUrl) {
    return (
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-panel font-display text-xl font-semibold">
        {displayName.charAt(0).toUpperCase()}
      </span>
    );
  }

  const resolvedUrl = avatarUrl.startsWith("http")
    ? avatarUrl
    : `${API_URL}${avatarUrl}`;

  return (
    <Image
      src={resolvedUrl}
      alt={displayName}
      width={64}
      height={64}
      className="h-16 w-16 rounded-full object-cover"
    />
  );
}
