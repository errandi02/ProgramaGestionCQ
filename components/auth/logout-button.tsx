"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

export function LogoutButton() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={isPending}
      className="rounded-2xl border border-white/25 bg-white/10 px-4 py-2 text-sm text-white transition hover:bg-white/20 disabled:opacity-60"
      onClick={() =>
        startTransition(async () => {
          await fetch("/api/auth/logout", { method: "POST" });
          router.push("/login");
          router.refresh();
        })
      }
    >
      {isPending ? "Saliendo..." : "Cerrar sesión"}
    </button>
  );
}
