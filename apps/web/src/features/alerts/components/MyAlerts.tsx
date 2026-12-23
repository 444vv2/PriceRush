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
    <section className="space-y-4">
      <h2 className="font-display text-2xl font-semibold">Мої сповіщення</h2>

      {isLoading && <p className="text-sm text-muted">Завантаження…</p>}
      {(error || removeError) && (
        <p role="alert" className="text-sm text-danger">
          {error ?? "Не вдалося вимкнути сповіщення. Спробуйте ще раз."}
        </p>
      )}
      {!isLoading && !error && alerts.length === 0 && (
        <p className="text-sm text-muted">
          Поки що порожньо. Відкрийте товар і збережіть умову в блоці «Сповістити про ціну».
        </p>
      )}

      {alerts.length > 0 && (
        <ul className="grid gap-5 sm:grid-cols-[repeat(auto-fill,minmax(19rem,1fr))]">
          {alerts.map((alert) => (
            <AlertCard key={alert.id} alert={alert} onRemove={handleRemove} />
          ))}
        </ul>
      )}
    </section>
  );
}

interface AlertCardProps {
  alert: PriceAlert;
  onRemove: (id: string) => void;
}

function AlertCard({ alert, onRemove }: AlertCardProps) {
  const { product, targetPrice } = alert;

  return (
    // The card moves inside a still <li>, so hovering its bottom edge does not flicker.
    <li className="group">
      <div className="flex h-full items-center gap-4 rounded-[14px] border border-accent bg-panel p-4 shadow-[0_4px_20px_rgb(255_174_74/0.15)] transition duration-200 group-hover:-translate-y-1.5 group-hover:shadow-[0_12px_32px_rgb(255_174_74/0.3)]">
        <ProductPhoto imageUrl={product.imageUrl} size={64} />

        <div className="min-w-0 flex-1">
          <Link
            href={`/products/${product.id}`}
            className="line-clamp-2 text-sm font-medium hover:underline"
          >
            {product.name}
          </Link>
          <p className="mt-1 text-sm text-muted">
            {targetPrice ? `Коли буде до ${formatPrice(targetPrice)} грн` : "Будь-яка знижка"}
            {product.lowestPrice && `, зараз ${formatPrice(product.lowestPrice.price)} грн`}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onRemove(alert.id)}
          aria-label={`Вимкнути сповіщення: ${product.name}`}
          className="shrink-0 text-sm text-danger underline underline-offset-4"
        >
          Вимкнути
        </button>
      </div>
    </li>
  );
}
