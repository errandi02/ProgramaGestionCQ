import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function toCurrency(value: number) {
  return new Intl.NumberFormat("fr-MA", {
    style: "currency",
    currency: "MAD",
    maximumFractionDigits: 2
  }).format(value);
}

export function toPercent(value: number) {
  return `${value.toFixed(1)}%`;
}

export function clampPercentage(value: number) {
  return Math.max(0, Math.min(100, value));
}
