import { prisma } from "@/app/prisma/client";
import { normalizeDate } from "@/lib/date";
import { AppError } from "@/lib/errors";
import { productionPayloadSchema } from "@/lib/validations";

export async function saveProduction(payload: unknown) {
  const parsed = productionPayloadSchema.parse(payload);
  const date = normalizeDate(parsed.date);
  const flavors = await prisma.productFlavor.findMany();
  const flavorMap = new Map(flavors.map((item) => [item.code, item.id]));

  for (const entry of parsed.entries) {
    if (!flavorMap.has(entry.flavorCode)) {
      throw new AppError(`El sabor ${entry.flavorCode} no existe en la base de datos.`);
    }
  }

  await prisma.$transaction(
    parsed.entries.map((entry) =>
      prisma.dailyProduction.upsert({
        where: {
          date_flavorId: {
            date,
            flavorId: flavorMap.get(entry.flavorCode)!
          }
        },
        update: {
          producedUnits: entry.producedUnits,
          notes: entry.notes || null
        },
        create: {
          date,
          flavorId: flavorMap.get(entry.flavorCode)!,
          producedUnits: entry.producedUnits,
          notes: entry.notes || null
        }
      })
    )
  );

  return { success: true };
}
