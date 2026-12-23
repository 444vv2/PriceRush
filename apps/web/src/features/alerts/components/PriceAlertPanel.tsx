"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { formatPrice } from "@/lib/format";
import type { PriceAlert } from "../api";
import { useMyAlerts } from "../useMyAlerts";

interface PriceAlertPanelProps {
  productId: string;
  /** Cheapest current price, shown as a hint for the target. */
  currentPrice?: string;
}

export function PriceAlertPanel({ productId, currentPrice }: PriceAlertPanelProps) {
  const { alerts, isLoading, error, save, remove } = useMyAlerts();
  const alert = alerts.find((item) => item.product.id === productId);

  return (
    <section className="rounded-[14px] bg-panel p-4 sm:p-6">
      <h2 className="mb-4 font-display text-[26px] font-semibold">Сповістити про ціну</h2>
      {isLoading || error ? (
        <Notice isError={Boolean(error)}>{error ?? "Завантаження…"}</Notice>
      ) : (
        // The key resets the form to the saved alert after it is saved or removed.
        <PriceAlertForm
          key={alert ? `${alert.id}|${alert.targetPrice}` : "none"}
          alert={alert}
          currentPrice={currentPrice}
          onSave={(targetPrice) => save(productId, targetPrice)}
          onRemove={remove}
        />
      )}
    </section>
  );
}

interface PriceAlertFormProps {
  alert?: PriceAlert;
  currentPrice?: string;
  onSave: (targetPrice: string | null) => Promise<void>;
  onRemove: (id: string) => Promise<void>;
}

function PriceAlertForm({ alert, currentPrice, onSave, onRemove }: PriceAlertFormProps) {
  const [isAnyDrop, setIsAnyDrop] = useState(!alert?.targetPrice);
  const [target, setTarget] = useState(alert?.targetPrice ?? "");
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (action: () => Promise<void>) => {
    setIsPending(true);
    setError(null);
    try {
      await action();
    } catch {
      setError("Не вдалося зберегти зміни. Спробуйте ще раз.");
    } finally {
      setIsPending(false);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void run(() => onSave(isAnyDrop ? null : target));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {alert && (
        <p role="status" className="font-semibold text-accent">
          Увімкнено:{" "}
          {alert.targetPrice ? `коли буде до ${formatPrice(alert.targetPrice)} грн` : "будь-яка знижка"}
        </p>
      )}

      <fieldset className="text-[17px]">
        <legend className="sr-only">Коли сповіщати</legend>
        <label className="flex min-h-10 items-center gap-2.5">
          <input
            type="radio"
            name="alert-mode"
            checked={isAnyDrop}
            onChange={() => setIsAnyDrop(true)}
            className="h-5 w-5"
          />
          Про будь-яку знижку
        </label>
        <label className="flex min-h-10 items-center gap-2.5">
          <input
            type="radio"
            name="alert-mode"
            checked={!isAnyDrop}
            onChange={() => setIsAnyDrop(false)}
            className="h-5 w-5"
          />
          Коли ціна буде не вища за мою
        </label>
      </fieldset>

      <div className="flex flex-wrap gap-2.5">
        {!isAnyDrop && (
          <label className="flex min-h-12 min-w-36 flex-1 items-center gap-2 rounded-full border border-muted px-[18px] text-lg focus-within:border-accent">
            <input
              type="number"
              inputMode="decimal"
              aria-label="Цільова ціна, грн"
              min="0.01"
              max="999999"
              step="0.01"
              required
              autoFocus={!alert}
              value={target}
              onChange={(event) => setTarget(event.target.value)}
              className="min-w-0 flex-1 bg-transparent outline-none"
            />
            грн
          </label>
        )}
        <Button type="submit" isLoading={isPending}>
          {alert ? "Змінити" : "Зберегти"}
        </Button>
        {alert && (
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={() => run(() => onRemove(alert.id))}
          >
            Вимкнути
          </Button>
        )}
      </div>

      {error && (
        <p role="alert" className="text-danger">
          {error}
        </p>
      )}

      <p className="text-[15px] text-muted">
        {!isAnyDrop && currentPrice && `Зараз найнижча ціна ${formatPrice(currentPrice)} грн. `}
        Повідомлення надходять у Telegram. Підключити його можна в розділі{" "}
        <Link href="/account" className="text-ink underline underline-offset-4 hover:text-accent">
          Акаунт
        </Link>
        .
      </p>
    </form>
  );
}
