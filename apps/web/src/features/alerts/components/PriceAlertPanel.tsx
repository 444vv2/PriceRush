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
    <section className="rounded-xl bg-panel p-4 sm:p-6">
      <h2 className="mb-4 font-display text-xl font-semibold">Сповістити про ціну</h2>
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
        <p role="status" className="font-medium">
          Увімкнено:{" "}
          {alert.targetPrice ? `коли буде до ${formatPrice(alert.targetPrice)} грн` : "будь-яка знижка"}
        </p>
      )}

      <fieldset>
        <legend className="sr-only">Коли сповіщати</legend>
        <label className="flex min-h-10 items-center gap-3">
          <input
            type="radio"
            name="alert-mode"
            checked={isAnyDrop}
            onChange={() => setIsAnyDrop(true)}
          />
          Про будь-яку знижку
        </label>
        <label className="flex min-h-10 items-center gap-3">
          <input
            type="radio"
            name="alert-mode"
            checked={!isAnyDrop}
            onChange={() => setIsAnyDrop(false)}
          />
          Коли ціна буде не вища за мою
        </label>
      </fieldset>

      <div className="flex flex-wrap gap-3">
        {!isAnyDrop && (
          <label className="flex min-h-12 min-w-36 flex-1 items-center gap-2 rounded-lg border border-bar bg-board px-4 focus-within:border-ink">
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
            <span className="text-muted">грн</span>
          </label>
        )}
        <Button type="submit" variant="outline" isLoading={isPending}>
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

      <p className="text-sm text-muted">
        {!isAnyDrop && currentPrice && `Зараз найнижча ціна ${formatPrice(currentPrice)} грн. `}
        Повідомлення надходять у Telegram. Підключити його можна в розділі{" "}
        <Link href="/account" className="text-ink underline underline-offset-4 hover:text-muted">
          Акаунт
        </Link>
        .
      </p>
    </form>
  );
}
