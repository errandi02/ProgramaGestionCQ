"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { FLAVOR_LABELS } from "@/lib/constants";

type ProductionFormProps = {
  date: string;
};

export function ProductionForm({ date }: ProductionFormProps) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  async function handleSubmit(formData: FormData) {
    const entries = Object.entries(FLAVOR_LABELS).map(([flavorCode]) => ({
      flavorCode,
      producedUnits: Number(formData.get(flavorCode)),
      notes: String(formData.get(`${flavorCode}_notes`) ?? "")
    }));

    startTransition(async () => {
      const response = await fetch("/api/production", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ date, entries })
      });

      const payload = await response.json();
      if (response.ok) {
        setMessage("Producción guardada correctamente.");
        router.refresh();
        return;
      }

      setMessage(payload.error ?? "No se pudo guardar.");
    });
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      {Object.entries(FLAVOR_LABELS).map(([code, label]) => (
        <div key={code} className="grid gap-3 md:grid-cols-[1fr,160px,1fr]">
          <div>
            <label className="mb-2 block text-sm font-medium text-brand-700">{label}</label>
            <input
              name={code}
              type="number"
              min={0}
              defaultValue={0}
              className="w-full rounded-2xl border border-brand-200 px-4 py-3 outline-none ring-brand-300 transition focus:ring-2"
            />
          </div>
          <div className="md:pt-7">
            <span className="block rounded-2xl bg-brand-50 px-4 py-3 text-center text-sm text-brand-800">
              unidades
            </span>
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-brand-700">Notas</label>
            <input
              name={`${code}_notes`}
              type="text"
              placeholder="Opcional"
              className="w-full rounded-2xl border border-brand-200 px-4 py-3 outline-none ring-brand-300 transition focus:ring-2"
            />
          </div>
        </div>
      ))}
      <button
        type="submit"
        disabled={isPending}
        className="rounded-2xl bg-brand-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isPending ? "Guardando..." : "Guardar producción"}
      </button>
      {message ? <p className="text-sm text-brand-800">{message}</p> : null}
    </form>
  );
}
