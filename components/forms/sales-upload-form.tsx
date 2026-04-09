"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

export function SalesUploadForm() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  async function handleSubmit(formData: FormData) {
    startTransition(async () => {
      const response = await fetch("/api/sales/upload", {
        method: "POST",
        body: formData
      });

      const payload = await response.json();
      if (response.ok) {
        formRef.current?.reset();
        setMessage(
          `Excel importado: ${payload.rowCount} filas, ${payload.importedDateCount} fechas y ${payload.importedFlavorCount} combinaciones guardadas.`
        );
        router.refresh();
      } else {
        setMessage(payload.error ?? "No se pudo importar el archivo.");
      }
    });
  }

  return (
    <form ref={formRef} action={handleSubmit} className="space-y-4">
      <div className="rounded-3xl border border-dashed border-brand-300 bg-brand-50/60 p-5">
        <label className="mb-3 block text-sm font-medium text-brand-700">Archivo Excel</label>
        <input
          name="file"
          type="file"
          accept=".xlsx,.xls"
          className="block w-full text-sm text-brand-900 file:mr-4 file:rounded-xl file:border-0 file:bg-brand-600 file:px-4 file:py-2 file:text-white"
          required
        />
        <p className="mt-3 text-xs text-brand-700">
          Columnas requeridas: fecha, sabor, unidades_vendidas, precio_unitario, importe_total. Opcional: tipo_venta.
        </p>
      </div>
      <button
        type="submit"
        disabled={isPending}
        className="rounded-2xl bg-accent px-5 py-3 text-sm font-medium text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isPending ? "Importando..." : "Subir Excel de ventas"}
      </button>
      {message ? <p className="text-sm text-brand-800">{message}</p> : null}
    </form>
  );
}
