"use client";

import { useState } from "react";
import Link from "next/link";
import { ProductPhoto } from "@/components/ui/ProductPhoto";
import { formatPrice } from "@/lib/format";
import type { PriceAlert } from "../api";
import { useMyAlerts } from "../useMyAlerts";

export function MyAlerts() {
  const { alerts, isLoading, error, remove } = useMyAlerts();
  const [removeError, setRemoveError] = useState(false);

  const handleRemove = (id: string) => {
    setRemoveError(false);
    remove(id).catch(() => setRemoveError(true));
  };

  return (
    <section>
      <h2 className="pb-3 font-display text-xl font-semibold">Мої сповіщення</h2>

      {isLoading && <p className="text-muted">Завантаження…</p>}
      {(error || removeError) && (
        <p role="alert" className="pb-3 text-danger">
          {error ?? "Не вдалося вимкнути сповіщення. Спробуйте ще раз."}
        </p>
      )}
      {!isLoading && !error && alerts.length === 0 && (
        <p className="text-muted">
          Поки що порожньо. Відкрийте товар і збережіть умову в блоці «Сповістити про ціну».
        </p>
      )}

      {alerts.length > 0 && (
        <ul>
          {alerts.map((alert) => (
            <AlertRow key={alert.id} alert={alert} onRemove={handleRemove} />
          ))}
        </ul>
      )}
    </section>
  );
}

interface AlertRowProps {
  alert: PriceAlert;
  onRemove: (id: string) => void;
}

function AlertRow({ alert, onRemove }: AlertRowProps) {
  const { product, targetPrice } = alert;

  return (
    <li className="flex items-center gap-4 border-t border-line py-3">
      <ProductPhoto imageUrl={product.imageUrl} size={48} className="self-start sm:self-center" />

      <div className="min-w-0 flex-1 sm:flex sm:items-center sm:gap-4">
        <div className="sm:flex-1">
          <Link href={`/products/${product.id}`} className="underline-offset-4 hover:underline">
            {product.name}
          </Link>
          <p className="text-sm text-muted">
            {targetPrice ? `Коли буде до ${formatPrice(targetPrice)} грн` : "Будь-яка знижка"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onRemove(alert.id)}
          aria-label={`Вимкнути сповіщення: ${product.name}`}
          className="min-h-10 text-sm text-muted underline-offset-4 hover:underline"
        >
          Вимкнути
        </button>
      </div>

      {product.lowestPrice && (
        <span className="text-right font-display text-3xl font-semibold sm:w-28">
          {formatPrice(product.lowestPrice.price)}
        </span>
      )}
    </li>
  );
}
