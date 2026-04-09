import {
  EXPECTED_SALES_COLUMNS,
  FLAVOR_ALIASES,
  SALE_TYPE_ALIASES
} from "@/lib/constants";
import type { SaleType, SalesColumnMap } from "@/lib/types";

export function normalizeHeader(value: string) {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, "_");
}

export function resolveFlavorCode(value: string) {
  const normalized = normalizeHeader(value);
  return FLAVOR_ALIASES[normalized] ?? null;
}

export function resolveSaleType(value: string): SaleType {
  const normalized = normalizeHeader(value);

  if (!normalized) {
    return "PORTION";
  }

  return (SALE_TYPE_ALIASES[normalized as keyof typeof SALE_TYPE_ALIASES] ?? "PORTION") as SaleType;
}

export function mapSalesHeaders(headers: string[]): SalesColumnMap {
  const normalizedHeaders = headers.map((header) => normalizeHeader(header));

  return {
    date: headers[normalizedHeaders.indexOf("fecha")] ?? null,
    flavor: headers[normalizedHeaders.indexOf("sabor")] ?? null,
    saleType:
      headers[normalizedHeaders.indexOf("tipo_venta")] ??
      headers[normalizedHeaders.indexOf("tipo")] ??
      headers[normalizedHeaders.indexOf("unidad_venta")] ??
      headers[normalizedHeaders.indexOf("formato_venta")] ??
      null,
    soldUnits:
      headers[normalizedHeaders.indexOf("unidades_vendidas")] ??
      headers[normalizedHeaders.indexOf("unidades")] ??
      null,
    unitPrice:
      headers[normalizedHeaders.indexOf("precio_unitario")] ??
      headers[normalizedHeaders.indexOf("precio")] ??
      null,
    totalRevenue:
      headers[normalizedHeaders.indexOf("importe_total")] ??
      headers[normalizedHeaders.indexOf("importe")] ??
      null
  };
}

export function getMissingSalesColumns(columnMap: SalesColumnMap) {
  return EXPECTED_SALES_COLUMNS.filter((column) => {
    if (column === "fecha") {
      return !columnMap.date;
    }

    if (column === "sabor") {
      return !columnMap.flavor;
    }

    if (column === "unidades_vendidas") {
      return !columnMap.soldUnits;
    }

    if (column === "precio_unitario") {
      return !columnMap.unitPrice;
    }

    return !columnMap.totalRevenue;
  });
}
