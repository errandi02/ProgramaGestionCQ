import { EXPECTED_SALES_COLUMNS, WHOLE_CAKE_EQUIVALENT_UNITS } from "@/lib/constants";
import { AppError } from "@/lib/errors";
import { isValid, parse, parseISO } from "date-fns";
import * as XLSX from "xlsx";
import { normalizeDate } from "@/lib/date";
import {
  getMissingSalesColumns,
  mapSalesHeaders,
  resolveFlavorCode,
  resolveSaleType
} from "@/lib/sales-mapper";
import type { SalesImportRow } from "@/lib/types";

function excelDateToJsDate(value: unknown) {
  if (value instanceof Date) {
    return value;
  }

  if (typeof value === "number") {
    const date = XLSX.SSF.parse_date_code(value);
    if (!date) {
      return null;
    }

    return new Date(date.y, date.m - 1, date.d);
  }

  if (typeof value === "string") {
    const trimmedValue = value.trim();
    const candidates = [
      parse(trimmedValue, "yyyy-MM-dd", new Date()),
      parse(trimmedValue, "dd/MM/yyyy", new Date()),
      parse(trimmedValue, "d/M/yyyy", new Date()),
      parseISO(trimmedValue)
    ];
    const parsed = candidates.find((candidate) => isValid(candidate));
    return parsed ?? null;
  }

  return null;
}

export function parseSalesWorkbook(buffer: ArrayBuffer) {
  const workbook = XLSX.read(buffer, { type: "array" });
  const firstSheetName = workbook.SheetNames[0];

  if (!firstSheetName) {
    throw new AppError("El archivo Excel no contiene hojas.");
  }

  const sheet = workbook.Sheets[firstSheetName];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: "",
    raw: true
  });

  if (rows.length === 0) {
    throw new AppError("El Excel no contiene filas de datos.");
  }

  const headers = Object.keys(rows[0]);
  const columnMap = mapSalesHeaders(headers);
  const missingColumns = getMissingSalesColumns(columnMap);

  if (missingColumns.length > 0) {
    throw new AppError(
      `No se pudieron mapear las columnas requeridas. Faltan: ${missingColumns.join(", ")}. Columnas esperadas: ${EXPECTED_SALES_COLUMNS.join(", ")}.`
    );
  }

  const parsedRows: SalesImportRow[] = rows.map((row, index) => {
    const rawDate = excelDateToJsDate(row[columnMap.date!]);
    const rawFlavor = String(row[columnMap.flavor!] ?? "");
    const rawSaleType = String(columnMap.saleType ? row[columnMap.saleType] ?? "" : "");
    const flavorCode = resolveFlavorCode(rawFlavor);
    const saleType = resolveSaleType(rawSaleType);
    const saleQuantity = Number(row[columnMap.soldUnits!]);
    const unitPrice = Number(row[columnMap.unitPrice!]);
    const totalRevenue = Number(row[columnMap.totalRevenue!]);

    if (!rawDate) {
      throw new AppError(`Fila ${index + 2}: la fecha no es válida.`);
    }

    if (!flavorCode) {
      throw new AppError(
        `Fila ${index + 2}: el sabor "${rawFlavor}" no está soportado. Usa Clasica, Viña, Pistacho o Lotus.`
      );
    }

    if ([saleQuantity, unitPrice, totalRevenue].some((value) => Number.isNaN(value))) {
      throw new AppError(`Fila ${index + 2}: unidades o importes inválidos.`);
    }

    if (saleQuantity < 0 || unitPrice < 0 || totalRevenue < 0) {
      throw new AppError(`Fila ${index + 2}: no se permiten valores negativos.`);
    }

    const soldUnits =
      saleType === "WHOLE_CAKE"
        ? saleQuantity * WHOLE_CAKE_EQUIVALENT_UNITS
        : saleQuantity;

    return {
      date: normalizeDate(rawDate),
      flavorCode,
      saleType,
      saleQuantity,
      soldUnits,
      unitPrice,
      totalRevenue
    };
  });

  return {
    sheetName: firstSheetName,
    rowCount: parsedRows.length,
    rows: parsedRows,
    columnMap
  };
}
