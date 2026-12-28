"use client";

import { useState } from "react";
import { Button, buttonClasses } from "@/components/ui/Button";
import { getTelegramLink, unlinkTelegram } from "../api";
import type { CurrentUser } from "../types";

interface TelegramLinkCardProps {
  user: CurrentUser;
  onChanged: () => Promise<void>;
}

export function TelegramLinkCard({ user, onChanged }: TelegramLinkCardProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isUnlinking, setIsUnlinking] = useState(false);
  const [generatedLink, setGeneratedLink] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const isLinked = Boolean(user.telegramChatId || user.isTelegramLinked);

  const handleGenerateLink = async () => {
    setIsGenerating(true);
    setError(null);
    try {
      const res = await getTelegramLink();
      setGeneratedLink(res.link);
      // Auto-open in new tab for convenience
      window.open(res.link, "_blank", "noopener,noreferrer");
    } catch {
      setError("Не вдалося згенерувати посилання для Telegram. Спробуйте ще раз.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUnlink = async () => {
    if (!confirm("Ви впевнені, що хочете відв’язати Telegram? Ви більше не отримуватимете сповіщення про знижки.")) {
      return;
    }
    setIsUnlinking(true);
    setError(null);
    try {
      await unlinkTelegram();
      await onChanged();
      setGeneratedLink(null);
    } catch {
      setError("Не вдалося відв’язати Telegram. Спробуйте ще раз.");
    } finally {
      setIsUnlinking(false);
    }
  };

  const handleCopy = () => {
    if (!generatedLink) return;
    navigator.clipboard.writeText(generatedLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="border-t border-line pt-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-xl font-semibold">Сповіщення в Telegram</h2>
        <span className="text-sm whitespace-nowrap text-muted">
          {isLinked ? "Підключено" : "Не підключено"}
        </span>
      </div>
      <p className="mt-1 text-muted">
        {isLinked
          ? "Бот напише, щойно на вибраний товар з’явиться знижка"
          : generatedLink
            ? "Відкрийте бота й натисніть Start. Посилання діє 15 хвилин, потім створіть нове."
            : "Підключіть бота, щоб дізнаватися про знижки на вибрані товари"}
      </p>

      {error && (
        <p role="alert" className="mt-3 text-danger">
          {error}
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        {isLinked ? (
          <Button variant="outline" disabled={isUnlinking} onClick={handleUnlink}>
            {isUnlinking ? "Відв’язуємо…" : "Відв’язати"}
          </Button>
        ) : generatedLink ? (
          <>
            <a
              href={generatedLink}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses()}
            >
              Відкрити Telegram
            </a>
            {/* Without HTTPS, as on a phone in the local network, there is no clipboard. */}
            {window.isSecureContext && (
              <Button variant="outline" onClick={handleCopy}>
                {copied ? "Скопійовано" : "Скопіювати посилання"}
              </Button>
            )}
            <Button variant="outline" onClick={onChanged}>
              Перевірити підключення
            </Button>
            <Button variant="outline" disabled={isGenerating} onClick={handleGenerateLink}>
              Нове посилання
            </Button>
          </>
        ) : (
          <Button disabled={isGenerating} onClick={handleGenerateLink}>
            {isGenerating ? "Створюємо посилання…" : "Підключити Telegram"}
          </Button>
        )}
      </div>
    </section>
  );
}
