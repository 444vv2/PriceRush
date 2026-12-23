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
    <section className="space-y-3 rounded-lg border border-gray-200 bg-white p-6">
      <h2 className="text-sm font-semibold text-gray-900">Мої сповіщення</h2>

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
        <ul className="divide-y divide-gray-100">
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
    <li className="flex items-center gap-3 py-3">
      {product.imageUrl ? (
        <Image
          src={product.imageUrl}
          alt=""
          width={48}
          height={48}
          className="h-12 w-12 shrink-0 rounded-md object-contain"
        />
      ) : (
        <div className="h-12 w-12 shrink-0 rounded-md bg-gray-100" />
      )}

      <div className="min-w-0 flex-1">
        <Link
          href={`/products/${product.id}`}
          className="block truncate text-sm font-medium hover:underline"
        >
          {product.name}
        </Link>
        <p className="text-xs text-gray-500">
          {targetPrice ? `Коли буде до ${targetPrice} грн` : "Будь-яке падіння ціни"}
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
    </li>
  );
}
