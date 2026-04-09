import { cn, toCurrency, toPercent } from "@/lib/utils";

type StatCardProps = {
  label: string;
  value: number;
  kind?: "number" | "currency" | "percent";
  className?: string;
  helperText?: string;
};

export function StatCard({ label, value, kind = "number", className, helperText }: StatCardProps) {
  const formatted =
    kind === "currency" ? toCurrency(value) : kind === "percent" ? toPercent(value) : value;

  return (
    <div className={cn("rounded-3xl bg-brand-50 px-5 py-4", className)}>
      <p className="text-sm font-medium text-brand-700">{label}</p>
      <p className="mt-2 font-display text-3xl text-ink">{formatted}</p>
      {helperText ? <p className="mt-2 text-xs text-brand-700">{helperText}</p> : null}
    </div>
  );
}
