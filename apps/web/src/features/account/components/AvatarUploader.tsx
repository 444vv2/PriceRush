"use client";

import { useRef, useState, type ChangeEvent } from "react";
import Image from "next/image";
import { API_URL } from "@/lib/api-url";
import { uploadAvatar } from "../api";


interface AvatarUploaderProps {
  avatarUrl: string | null;
  displayName: string;
  onUploaded: (avatarUrl: string) => void;
}

export function AvatarUploader({
  avatarUrl,
  displayName,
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
    } catch {
      setError("Не вдалося завантажити фото. Спробуйте пізніше.");
    } finally {
      setIsUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="flex items-center gap-4">
      <AvatarPreview avatarUrl={avatarUrl} displayName={displayName} />

      <div>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={isUploading}
          className="min-h-11 rounded-full border border-muted px-4 hover:border-accent hover:text-accent disabled:opacity-50"
        >
          {isUploading ? "Завантажуємо…" : "Змінити фото"}
        </button>
        {error && <p className="mt-1 text-sm text-danger">{error}</p>}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>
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
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-panel text-lg font-medium text-muted">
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
