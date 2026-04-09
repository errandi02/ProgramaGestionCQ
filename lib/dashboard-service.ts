import { prisma } from "@/app/prisma/client";
import { FLAVOR_FINANCIALS, FLAVOR_LABELS } from "@/lib/constants";
import { normalizeDate, toIsoDate } from "@/lib/date";
import { clampPercentage } from "@/lib/utils";
import { format } from "date-fns";
import type { DashboardSummary } from "@/lib/types";

export async function getDashboardSummary(inputDate: Date): Promise<DashboardSummary> {
  const date = normalizeDate(inputDate);
  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + 1);
  const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
  const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 1);

  const [flavors, productions, sales, latestReport, monthlySales] = await Promise.all([
    prisma.productFlavor.findMany({
      orderBy: { name: "asc" }
    }),
    prisma.dailyProduction.findMany({
      where: {
        date: {
          gte: date,
          lt: nextDate
        }
      }
    }),
    prisma.dailySales.findMany({
      where: {
        date: {
          gte: date,
          lt: nextDate
        }
      }
    }),
    prisma.uploadedReport.findFirst({
      where: {
        reportDate: {
          gte: date,
          lt: nextDate
        }
      },
      orderBy: {
        uploadedAt: "desc"
      }
    }),
    prisma.dailySales.findMany({
      where: {
        date: {
          gte: monthStart,
          lt: monthEnd
        }
      },
      include: {
        flavor: true
      }
    })
  ]);

  const productionMap = new Map(productions.map((entry) => [entry.flavorId, entry.producedUnits]));
  const salesMap = sales.reduce((acc, entry) => {
    const previous = acc.get(entry.flavorId) ?? {
      soldUnits: 0,
      portionsSold: 0,
      wholeCakesSold: 0,
      revenue: 0
    };
    acc.set(entry.flavorId, {
      soldUnits: previous.soldUnits + entry.soldUnits,
      portionsSold: previous.portionsSold + entry.portionsSold,
      wholeCakesSold: previous.wholeCakesSold + entry.wholeCakesSold,
      revenue: previous.revenue + Number(entry.totalRevenue)
    });
    return acc;
  }, new Map<string, { soldUnits: number; portionsSold: number; wholeCakesSold: number; revenue: number }>());

  const metrics = flavors.map((flavor) => {
    const soldUnits = salesMap.get(flavor.id)?.soldUnits ?? 0;
    const portionsSold = salesMap.get(flavor.id)?.portionsSold ?? 0;
    const wholeCakesSold = salesMap.get(flavor.id)?.wholeCakesSold ?? 0;
    const revenue = salesMap.get(flavor.id)?.revenue ?? 0;
    const producedUnits = productionMap.get(flavor.id) ?? 0;
    const remainingStock = producedUnits - soldUnits;
    const soldPercentage = producedUnits
      ? clampPercentage((soldUnits / producedUnits) * 100)
      : 0;

    return {
      flavorCode: flavor.code,
      flavorName: FLAVOR_LABELS[flavor.code],
      soldUnits,
      portionsSold,
      wholeCakesSold,
      revenue,
      producedUnits,
      remainingStock,
      soldPercentage
    };
  });

  const totals = metrics.reduce(
    (acc, item) => {
      acc.soldUnits += item.soldUnits;
      acc.producedUnits += item.producedUnits;
      acc.remainingStock += item.remainingStock;
      acc.revenue += item.revenue;
      return acc;
    },
    {
      soldUnits: 0,
      producedUnits: 0,
      remainingStock: 0,
      revenue: 0
    }
  );

  const monthlyRevenue = monthlySales.reduce(
    (sum, entry) => sum + Number(entry.totalRevenue),
    0
  );

  const monthlyWholeCakesByFlavorMap = monthlySales.reduce((acc, entry) => {
    const previous = acc.get(entry.flavor.code) ?? 0;
    acc.set(entry.flavor.code, previous + entry.wholeCakesSold);
    return acc;
  }, new Map<string, number>());

  const monthlyProfit = monthlySales.reduce((sum, entry) => {
    const financials = FLAVOR_FINANCIALS[entry.flavor.code];
    const portionProfit =
      entry.portionsSold *
      (financials.portionSalePrice -
        financials.productionCostPerPortion -
        financials.packagingPortion);
    const wholeCakeProfit =
      entry.wholeCakesSold *
      (financials.cakeSalePrice -
        financials.productionCostPerCake -
        financials.packagingCake);

    return sum + portionProfit + wholeCakeProfit;
  }, 0);

  return {
    date: toIsoDate(date),
    totals: {
      ...totals,
      soldPercentage: totals.producedUnits
        ? clampPercentage((totals.soldUnits / totals.producedUnits) * 100)
        : 0
    },
    monthly: {
      monthLabel: format(date, "MMMM yyyy"),
      revenue: monthlyRevenue,
      profit: monthlyProfit,
      profitMarginPercentage: monthlyRevenue
        ? clampPercentage((monthlyProfit / monthlyRevenue) * 100)
        : 0,
      totalWholeCakesSold: monthlySales.reduce(
        (sum, entry) => sum + entry.wholeCakesSold,
        0
      ),
      wholeCakesByFlavor: flavors.map((flavor) => ({
        flavorCode: flavor.code,
        flavorName: FLAVOR_LABELS[flavor.code],
        wholeCakesSold: monthlyWholeCakesByFlavorMap.get(flavor.code) ?? 0
      }))
    },
    reportInfo: latestReport
      ? {
          uploadedAt: latestReport.uploadedAt.toISOString(),
          originalName: latestReport.originalName,
          rowCount: latestReport.rowCount
        }
      : null,
    metrics
  };
}
