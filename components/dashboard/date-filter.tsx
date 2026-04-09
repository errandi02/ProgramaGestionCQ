"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { formatDateInput } from "@/lib/date";

export function DateFilter({ value }: { value: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  return (
    <input
      type="date"
      defaultValue={formatDateInput(new Date(value))}
      className="rounded-2xl border border-brand-200 bg-white px-4 py-3 text-sm shadow-sm outline-none ring-brand-300 transition focus:ring-2"
      onChange={(event) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set("date", event.target.value);
        router.push(`/?${params.toString()}`);
      }}
    />
  );
}
