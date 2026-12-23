"use client";

import { useRef, useState, type ChangeEvent } from "react";
import Image from "next/image";
import { uploadAvatar } from "../api";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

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
      setError("Cannot upload avatar. Please try again later.");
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
          className="rounded-md border border-gray-200 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50"
        >
          {isUploading ? "Uploading…" : "Change Photo"}
        </button>
        {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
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
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 text-lg font-medium text-gray-500">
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
