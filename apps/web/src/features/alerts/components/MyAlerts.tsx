"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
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
      <h2 className="text-lg font-semibold">Мої сповіщення</h2>

      {isLoading && <p className="text-sm text-gray-500">Завантаження…</p>}
      {(error || removeError) && (
        <p role="alert" className="text-sm text-red-600">
          {error ?? "Не вдалося вимкнути сповіщення. Спробуйте ще раз."}
        </p>
      )}
      {!isLoading && !error && alerts.length === 0 && (
        <p className="text-sm text-gray-500">
          Поки що порожньо. Відкрийте товар і натисніть «Сповістити про ціну».
        </p>
      )}

      {alerts.length > 0 && (
        <ul className="grid gap-5 sm:grid-cols-[repeat(auto-fill,minmax(20rem,1fr))]">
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
      <div className="flex h-full items-center gap-4 rounded-xl border border-green-500 bg-white p-4 shadow-[0_4px_20px_rgb(34_197_94/0.25)] transition duration-200 group-hover:-translate-y-1.5 group-hover:shadow-[0_12px_32px_rgb(34_197_94/0.45)]">
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt=""
            width={64}
            height={64}
            className="h-16 w-16 shrink-0 rounded-md object-contain"
          />
        ) : (
          <div className="h-16 w-16 shrink-0 rounded-md bg-gray-100" />
        )}

        <div className="min-w-0 flex-1">
          <Link
            href={`/products/${product.id}`}
            className="line-clamp-2 text-sm font-medium hover:underline"
          >
            {product.name}
          </Link>
          <p className="mt-1 text-xs text-gray-500">
            {targetPrice ? `Коли буде до ${targetPrice} грн` : "Будь-яка знижка"}
            {product.lowestPrice && ` · зараз ${product.lowestPrice.price} грн`}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onRemove(alert.id)}
          aria-label={`Вимкнути сповіщення: ${product.name}`}
          className="shrink-0 text-sm text-red-600 hover:text-red-700"
        >
          Вимкнути
        </button>
      </div>
    </li>
  );
}
