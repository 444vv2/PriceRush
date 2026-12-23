"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { BellIcon } from "@/components/layout/nav-icons";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import type { PriceAlert } from "../api";
import { useMyAlerts } from "../useMyAlerts";

interface PriceAlertButtonProps {
  productId: string;
  /** Cheapest current price, shown as a hint for the target. */
  currentPrice?: string;
}

export function PriceAlertButton({
  productId,
  currentPrice,
}: PriceAlertButtonProps) {
  const { alerts, isLoading, error, save, remove } = useMyAlerts();
  const dialogRef = useRef<HTMLDialogElement>(null);
  // A new key on every opening resets the form to the saved alert.
  const [openCount, setOpenCount] = useState(0);
  const alert = alerts.find((item) => item.product.id === productId);

  const open = () => {
    setOpenCount((count) => count + 1);
    dialogRef.current?.showModal();
  };
  const close = () => dialogRef.current?.close();

  return (
    <>
      <button
        type="button"
        onClick={open}
        disabled={isLoading || error !== null}
        title={error ?? undefined}
        className={`flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm transition disabled:opacity-50 ${
          alert
            ? "border-green-200 bg-green-50 text-green-700"
            : "border-gray-200 text-gray-600 hover:border-green-200"
        }`}
      >
        <BellIcon className="h-4 w-4" />
        {alert ? "Сповіщення увімкнено" : "Сповістити про ціну"}
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="price-alert-title"
        onClick={(event) => event.target === event.currentTarget && close()}
        className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-lg p-0 backdrop:bg-black/40"
      >
        <PriceAlertForm
          key={openCount}
          alert={alert}
          currentPrice={currentPrice}
          onSave={(targetPrice) => save(productId, targetPrice)}
          onRemove={remove}
          onClose={close}
        />
      </dialog>
    </>
  );
}

interface PriceAlertFormProps {
  alert?: PriceAlert;
  currentPrice?: string;
  onSave: (targetPrice: string | null) => Promise<void>;
  onRemove: (id: string) => Promise<void>;
  onClose: () => void;
}

function PriceAlertForm({
  alert,
  currentPrice,
  onSave,
  onRemove,
  onClose,
}: PriceAlertFormProps) {
  const [isAnyDrop, setIsAnyDrop] = useState(!alert?.targetPrice);
  const [target, setTarget] = useState(alert?.targetPrice ?? "");
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (action: () => Promise<void>) => {
    setIsPending(true);
    setError(null);
    try {
      await action();
      onClose();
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
    <form onSubmit={handleSubmit} className="space-y-5 p-6">
      <h2 id="price-alert-title" className="text-lg font-semibold">
        Сповістити про ціну
      </h2>

      <fieldset className="space-y-3 text-sm">
        <legend className="sr-only">Коли сповіщати</legend>
        <label className="flex items-center gap-3">
          <input
            type="radio"
            name="alert-mode"
            checked={isAnyDrop}
            onChange={() => setIsAnyDrop(true)}
            className="h-4 w-4 accent-green-600"
          />
          Про будь-яке падіння ціни
        </label>
        <label className="flex items-center gap-3">
          <input
            type="radio"
            name="alert-mode"
            checked={!isAnyDrop}
            onChange={() => setIsAnyDrop(false)}
            className="h-4 w-4 accent-green-600"
          />
          Коли ціна впаде до потрібної
        </label>
      </fieldset>

      {!isAnyDrop && (
        <FormField label="Цільова ціна, грн" htmlFor="alert-target">
          <Input
            id="alert-target"
            type="number"
            inputMode="decimal"
            min="0.01"
            max="999999"
            step="0.01"
            required
            autoFocus
            value={target}
            onChange={(event) => setTarget(event.target.value)}
          />
          {currentPrice && (
            <p className="text-xs text-gray-500">
              Зараз найнижча ціна {currentPrice} грн
            </p>
          )}
        </FormField>
      )}

      <p className="text-xs text-gray-500">
        Повідомлення надходять у Telegram. Підключити його можна в розділі{" "}
        <Link href="/account" className="text-green-700 underline">
          Акаунт
        </Link>
        .
      </p>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="flex gap-3">
        <Button type="button" variant="outline" onClick={onClose}>
          Скасувати
        </Button>
        <Button type="submit" isLoading={isPending}>
          Зберегти
        </Button>
      </div>
      {alert && (
        <button
          type="button"
          disabled={isPending}
          onClick={() => run(() => onRemove(alert.id))}
          className="w-full text-sm text-red-600 hover:text-red-700 disabled:opacity-50"
        >
          Вимкнути сповіщення
        </button>
      )}
    </form>
  );
}
