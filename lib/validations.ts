import { ACCEPTED_EXCEL_MIME_TYPES, FLAVOR_LABELS, MAX_UPLOAD_SIZE_BYTES } from "@/lib/constants";
import { AppError } from "@/lib/errors";
import { z } from "zod";

const flavorCodes = Object.keys(FLAVOR_LABELS) as Array<keyof typeof FLAVOR_LABELS>;

export const productionPayloadSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "La fecha de producción no es válida."),
  entries: z
    .array(
      z.object({
        flavorCode: z.enum(flavorCodes as [keyof typeof FLAVOR_LABELS, ...(keyof typeof FLAVOR_LABELS)[]]),
        producedUnits: z.coerce.number().int().min(0),
        notes: z.string().trim().max(250).optional().or(z.literal(""))
      })
    )
    .min(1)
});

export function validateSalesFile(file: File) {
  const extension = file.name.toLowerCase().split(".").pop();

  if (!extension || !["xlsx", "xls"].includes(extension)) {
    throw new AppError("El archivo debe tener extensión .xlsx o .xls.");
  }

  if (file.size === 0) {
    throw new AppError("El archivo está vacío.");
  }

  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    throw new AppError("El archivo supera el tamaño máximo de 5 MB.");
  }

  if (file.type && !ACCEPTED_EXCEL_MIME_TYPES.includes(file.type)) {
    throw new AppError("El tipo de archivo no corresponde a un Excel válido.");
  }
}
