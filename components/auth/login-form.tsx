"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  async function handleSubmit(formData: FormData) {
    const username = String(formData.get("username") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    startTransition(async () => {
      setError(null);

      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ username, password })
      });

      const payload = await response.json();

      if (!response.ok) {
        setError(payload.error ?? "No se pudo iniciar sesión.");
        return;
      }

      router.push("/");
      router.refresh();
    });
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-[32px] border border-brand-100 bg-white/95 p-8 shadow-card">
        <p className="text-sm uppercase tracking-[0.2em] text-brand-600">Acceso interno</p>
        <h1 className="mt-3 font-display text-4xl text-ink">Iniciar sesión</h1>
        <p className="mt-3 text-sm text-brand-700">
          Entra con tu usuario para acceder al panel de administración o al plan de producción del día.
        </p>

        <form action={handleSubmit} className="mt-8 space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-brand-700">Usuario</label>
            <input
              name="username"
              type="text"
              autoComplete="username"
              className="w-full rounded-2xl border border-brand-200 px-4 py-3 outline-none ring-brand-300 transition focus:ring-2"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-brand-700">Contraseña</label>
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              className="w-full rounded-2xl border border-brand-200 px-4 py-3 outline-none ring-brand-300 transition focus:ring-2"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded-2xl bg-brand-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isPending ? "Entrando..." : "Entrar"}
          </button>

          {error ? <p className="text-sm text-red-600">{error}</p> : null}
        </form>
      </div>
    </main>
  );
}
