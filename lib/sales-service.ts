import { prisma } from "@/app/prisma/client";
import { normalizeDate } from "@/lib/date";
import { AppError } from "@/lib/errors";
import { parseSalesWorkbook } from "@/lib/excel";
import { validateSalesFile } from "@/lib/validations";

export async function importSalesReport(file: File) {
  validateSalesFile(file);
  const parsedWorkbook = parseSalesWorkbook(await file.arrayBuffer());
  const importedDates = [...new Set(parsedWorkbook.rows.map((row) => row.date.getTime()))].map(
    (timestamp) => new Date(timestamp)
  );
  const reportDate = normalizeDate(
    parsedWorkbook.rows[parsedWorkbook.rows.length - 1]?.date ?? new Date()
  );
  const flavors = await prisma.productFlavor.findMany();
  const flavorMap = new Map<string, string>(flavors.map((item) => [item.code, item.id]));
  const aggregatedRows = new Map<
    string,
    {
      date: Date;
      flavorCode: string;
      soldUnits: number;
      portionsSold: number;
      wholeCakesSold: number;
      totalRevenue: number;
    }
  >();

  for (const row of parsedWorkbook.rows) {
    if (!flavorMap.has(row.flavorCode)) {
      throw new AppError(`El sabor ${row.flavorCode} no existe en la base de datos.`);
    }

    const key = `${row.date.toISOString()}-${row.flavorCode}`;
    const existing = aggregatedRows.get(key);

    if (existing) {
      aggregatedRows.set(key, {
        ...existing,
        soldUnits: existing.soldUnits + row.soldUnits,
        portionsSold:
          existing.portionsSold + (row.saleType === "PORTION" ? row.saleQuantity : 0),
        wholeCakesSold:
          existing.wholeCakesSold + (row.saleType === "WHOLE_CAKE" ? row.saleQuantity : 0),
        totalRevenue: Number((existing.totalRevenue + row.totalRevenue).toFixed(2))
      });
      continue;
    }

    aggregatedRows.set(key, {
      date: normalizeDate(row.date),
      flavorCode: row.flavorCode,
      soldUnits: row.soldUnits,
      portionsSold: row.saleType === "PORTION" ? row.saleQuantity : 0,
      wholeCakesSold: row.saleType === "WHOLE_CAKE" ? row.saleQuantity : 0,
      totalRevenue: row.totalRevenue
    });
  }

  return prisma.$transaction(async (tx) => {
    await tx.dailySales.deleteMany({
      where: {
        date: {
          in: importedDates
        }
      }
    });

    const report = await tx.uploadedReport.create({
      data: {
        originalName: file.name,
        reportDate,
        rowCount: parsedWorkbook.rowCount
      }
    });

    for (const row of aggregatedRows.values()) {
      const unitPrice = row.soldUnits === 0 ? 0 : Number((row.totalRevenue / row.soldUnits).toFixed(2));

      await tx.dailySales.create({
        data: {
          date: row.date,
          flavorId: flavorMap.get(row.flavorCode)!,
          soldUnits: row.soldUnits,
          portionsSold: row.portionsSold,
          wholeCakesSold: row.wholeCakesSold,
          unitPrice,
          totalRevenue: row.totalRevenue,
          sourceReportId: report.id
        }
      });
    }

    return {
      success: true,
      reportId: report.id,
      rowCount: parsedWorkbook.rowCount,
      importedFlavorCount: aggregatedRows.size,
      importedDateCount: importedDates.length,
      reportDate: reportDate.toISOString(),
      columnMap: parsedWorkbook.columnMap
    };
  });
}
