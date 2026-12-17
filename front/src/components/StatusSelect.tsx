"use client";

import { useState } from "react";
import { STATUS_OPTIONS, statusInfo } from "@/lib/status";
import type { OfferStatus } from "@/lib/types";
import { ChevronDownIcon } from "./Icons";

interface StatusSelectProps {
  status: OfferStatus;
  /** Nombre de la oferta, para que los lectores de pantalla distingan unos selectores de otros. */
  offerName: string;
  onChange: (status: OfferStatus) => Promise<void>;
}

// Etiqueta de estado que a la vez es el selector para cambiarlo.
export function StatusSelect({ status, offerName, onChange }: StatusSelectProps) {
  const [sending, setSending] = useState<OfferStatus | null>(null);
  const value = sending ?? status;

  async function handleChange(next: OfferStatus) {
    setSending(next);
    try {
      await onChange(next);
    } finally {
      setSending(null);
    }
  }

  return (
    <span className="relative inline-flex min-w-0">
      <select
        aria-label={`Estado de ${offerName}`}
        value={value}
        disabled={sending !== null}
        onChange={(event) => void handleChange(event.target.value as OfferStatus)}
        className={`h-10 cursor-pointer appearance-none rounded-full border-2 border-espresso pl-4 pr-9 text-sm font-bold disabled:cursor-wait disabled:opacity-60 ${statusInfo(value).tone}`}
      >
        {STATUS_OPTIONS.map((option) => (
          <option key={option.value} value={option.value} className="bg-cream">
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
    </span>
  );
}
