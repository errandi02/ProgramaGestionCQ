import { format, isValid, parseISO, startOfDay } from "date-fns";
import { AppError } from "@/lib/errors";

export function getDateFromSearchParams(value?: string | string[]) {
  const normalizedValue = Array.isArray(value) ? value[0] : value;

  if (!normalizedValue) {
    return startOfDay(new Date());
  }

  const parsed = parseISO(normalizedValue);
  return isValid(parsed) ? startOfDay(parsed) : startOfDay(new Date());
}

export function normalizeDate(value: Date | string) {
  const date = typeof value === "string" ? parseISO(value) : value;

  if (!isValid(date)) {
    throw new AppError("La fecha proporcionada no es válida.");
  }

  return startOfDay(date);
}

export function formatDateInput(value: Date) {
  return format(value, "yyyy-MM-dd");
}

export function toIsoDate(value: Date) {
  return format(normalizeDate(value), "yyyy-MM-dd");
}
