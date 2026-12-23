"use client";

import { useState } from "react";
import { IconTelegram } from "@/components/ui/icons";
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
    } catch (err: any) {
      setError(err?.message ?? "Не вдалося згенерувати посилання для Telegram.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUnlink = async () => {
    if (!confirm("Ви впевнені, що хочете відв'язати Telegram? Ви більше не отримуватимете сповіщення про знижки.")) {
      return;
    }
    setIsUnlinking(true);
    setError(null);
    try {
      await unlinkTelegram();
      await onChanged();
      setGeneratedLink(null);
    } catch (err: any) {
      setError(err?.message ?? "Не вдалося відв'язати Telegram.");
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

  const handleCheckStatus = async () => {
    await onChanged();
  };

  return (
    <section className="rounded-[14px] bg-panel p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0088cc] text-white">
            <IconTelegram className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-xl font-semibold">
              Сповіщення в Telegram
            </h2>
            <p className="text-base text-muted">
              Повідомлення, щойно на вибраний товар з&apos;явиться знижка
            </p>
          </div>
        </div>

        <div>
          {isLinked ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/15 px-2.5 py-1 text-sm font-medium text-accent ring-1 ring-accent ring-inset">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              Підключено
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-board px-2.5 py-1 text-sm font-medium text-ink ring-1 ring-line ring-inset">
              <span className="h-1.5 w-1.5 rounded-full bg-muted" />
              Не підключено
            </span>
          )}
        </div>
      </div>

      <div className="mt-4 border-t border-line pt-4">
        {error && (
          <div className="mb-4 rounded-md bg-danger/10 p-3 text-base text-danger">
            {error}
          </div>
        )}

        {isLinked ? (
          <div className="space-y-4">
            <p className="text-base text-ink">
              Ваш Telegram успішно синхронізовано! Бот надсилатиме вам картки товарів з актуальною ціною, розміром знижки та назвою магазину щойно з&apos;явиться знижка.
            </p>
            {user.telegramChatId && (
              <div className="flex items-center justify-between text-base text-muted bg-board rounded-md p-2.5">
                <span>Telegram Chat ID:</span>
                <span className="font-mono font-medium text-ink">
                  {user.telegramChatId}
                </span>
              </div>
            )}
            <div className="flex justify-end">
              <button
                type="button"
                disabled={isUnlinking}
                onClick={handleUnlink}
                className="rounded-full border min-h-11 border-danger/60 bg-panel px-4 text-base font-medium text-danger hover:bg-danger/10 hover:border-danger disabled:opacity-50 cursor-pointer"
              >
                {isUnlinking ? "Відв'язування..." : "Відв'язати Telegram"}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-base text-ink">
              Підключіть бота PriceRush, а потім увімкніть сповіщення на сторінці товару. Стежимо за цінами в супермаркетах Львова (АТБ, Сільпо, Рукавичка тощо).
            </p>

            {!generatedLink ? (
              <button
                type="button"
                disabled={isGenerating}
                onClick={handleGenerateLink}
                className="inline-flex items-center gap-2 rounded-full min-h-11 bg-[#0077b5] px-5 text-base font-semibold text-white hover:bg-[#0088cc] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0088cc] disabled:opacity-50 cursor-pointer"
              >
                <IconTelegram className="h-4 w-4" />
                {isGenerating ? "Генерація посилання..." : "Підключити Telegram"}
              </button>
            ) : (
              <div className="rounded-lg border border-line bg-board p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-base font-semibold text-ink">
                      Посилання для підключення створено
                    </h3>
                    <p className="text-base text-ink mt-1">
                      Перейдіть за посиланням або відкрийте бота в Telegram та натисніть кнопку <b>Start</b>. Посилання активне 15 хвилин.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setGeneratedLink(null)}
                    className="text-muted hover:text-ink text-base cursor-pointer ml-2"
                  >
                    ✕
                  </button>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <a
                    href={generatedLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full min-h-11 bg-[#0077b5] px-4 text-base font-medium text-white hover:bg-[#0088cc] cursor-pointer"
                  >
                    <IconTelegram className="h-3.5 w-3.5" />
                    Відкрити в Telegram
                  </a>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center rounded-full border border-line bg-panel min-h-11 px-4 text-base font-medium text-ink hover:bg-line/50 cursor-pointer"
                  >
                    {copied ? "Скопійовано! ✓" : "Скопіювати посилання"}
                  </button>
                  <button
                    type="button"
                    onClick={handleCheckStatus}
                    className="inline-flex items-center rounded-full border border-line bg-panel min-h-11 px-4 text-base font-medium text-ink hover:bg-line/50 cursor-pointer"
                  >
                    Перевірити статус
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
