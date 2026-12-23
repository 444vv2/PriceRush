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
    <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-xs">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0088cc]/10 text-[#0088cc]">
            <IconTelegram className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-gray-900">
              Сповіщення в Telegram
            </h2>
            <p className="text-xs text-gray-500">
              Повідомлення, щойно на вибраний товар з&apos;явиться знижка
            </p>
          </div>
        </div>

        <div>
          {isLinked ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-600/20 ring-inset">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Підключено
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-50 px-2.5 py-1 text-xs font-medium text-gray-600 ring-1 ring-gray-500/10 ring-inset">
              <span className="h-1.5 w-1.5 rounded-full bg-gray-400" />
              Не підключено
            </span>
          )}
        </div>
      </div>

      <div className="mt-4 border-t border-gray-100 pt-4">
        {error && (
          <div className="mb-4 rounded-md bg-red-50 p-3 text-xs text-red-700">
            {error}
          </div>
        )}

        {isLinked ? (
          <div className="space-y-4">
            <p className="text-xs text-gray-600">
              Ваш Telegram успішно синхронізовано! Бот надсилатиме вам картки товарів з актуальною ціною, розміром знижки та назвою магазину щойно з&apos;явиться знижка.
            </p>
            {user.telegramChatId && (
              <div className="flex items-center justify-between text-xs text-gray-500 bg-gray-50 rounded-md p-2.5">
                <span>Telegram Chat ID:</span>
                <span className="font-mono font-medium text-gray-700">
                  {user.telegramChatId}
                </span>
              </div>
            )}
            <div className="flex justify-end">
              <button
                type="button"
                disabled={isUnlinking}
                onClick={handleUnlink}
                className="rounded-md border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 hover:border-red-300 disabled:opacity-50 cursor-pointer"
              >
                {isUnlinking ? "Відв'язування..." : "Відв'язати Telegram"}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-xs text-gray-600">
              Підключіть бота PriceRush, а потім увімкніть сповіщення на сторінці товару. Стежимо за цінами в супермаркетах Львова (АТБ, Сільпо, Рукавичка тощо).
            </p>

            {!generatedLink ? (
              <button
                type="button"
                disabled={isGenerating}
                onClick={handleGenerateLink}
                className="inline-flex items-center gap-2 rounded-md bg-[#0088cc] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#0077b5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0088cc] disabled:opacity-50 cursor-pointer"
              >
                <IconTelegram className="h-4 w-4" />
                {isGenerating ? "Генерація посилання..." : "Підключити Telegram"}
              </button>
            ) : (
              <div className="rounded-lg border border-blue-100 bg-blue-50/60 p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-xs font-semibold text-blue-900">
                      Посилання для підключення створено
                    </h3>
                    <p className="text-xs text-blue-700 mt-1">
                      Перейдіть за посиланням або відкрийте бота в Telegram та натисніть кнопку <b>Start</b>. Посилання активне 15 хвилин.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setGeneratedLink(null)}
                    className="text-gray-400 hover:text-gray-600 text-sm cursor-pointer ml-2"
                  >
                    ✕
                  </button>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <a
                    href={generatedLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#0088cc] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#0077b5] cursor-pointer"
                  >
                    <IconTelegram className="h-3.5 w-3.5" />
                    Відкрити в Telegram
                  </a>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 cursor-pointer"
                  >
                    {copied ? "Скопійовано! ✓" : "Скопіювати посилання"}
                  </button>
                  <button
                    type="button"
                    onClick={handleCheckStatus}
                    className="inline-flex items-center rounded-md border border-blue-200 bg-white px-3 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-50 cursor-pointer"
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
