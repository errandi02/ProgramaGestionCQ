import { prisma } from "@/app/prisma/client";
import { FLAVOR_LABELS, WHOLE_CAKE_EQUIVALENT_UNITS } from "@/lib/constants";
import { normalizeDate, toIsoDate } from "@/lib/date";
import type { ProductionPlanMetric, ProductionPlanSummary } from "@/lib/types";

const SUMMER_START_MONTH = 5;
const SUMMER_END_MONTH = 7;

function getStartOfNextDay(date: Date) {
  const nextDay = new Date(date);
  nextDay.setDate(nextDay.getDate() + 1);
  return nextDay;
}

function shiftDays(date: Date, days: number) {
  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + days);
  return nextDate;
}

function isWeekend(date: Date) {
  const day = date.getDay();
  return day === 0 || day === 6;
}

function getSeasonAdjustment(date: Date) {
  const month = date.getMonth();
  const day = date.getDate();

  if (month >= SUMMER_START_MONTH && month <= SUMMER_END_MONTH) {
    return {
      factor: 1.34,
      label: "Temporada alta de verano en Tánger"
    };
  }

  if (month === 8 && day <= 10) {
    return {
      factor: 1.18,
      label: "Inicio de septiembre con demanda aún alta"
    };
  }

  return {
    factor: 1,
    label: "Temporada estándar"
  };
}

function average(numbers: number[]) {
  if (numbers.length === 0) {
    return 0;
  }

  return numbers.reduce((sum, value) => sum + value, 0) / numbers.length;
}

function toDailyMap<
  T extends {
    date: Date;
    flavorId: string;
  }
>(entries: T[], valueGetter: (entry: T) => number) {
  const map = new Map<string, number>();

  for (const entry of entries) {
    const key = `${entry.flavorId}:${toIsoDate(entry.date)}`;
    map.set(key, (map.get(key) ?? 0) + valueGetter(entry));
  }

  return map;
}

export async function getProductionPlanForDate(inputDate: Date): Promise<ProductionPlanSummary> {
  const targetDate = normalizeDate(inputDate);
  const baseDate = shiftDays(targetDate, -1);
  const recentStart = shiftDays(targetDate, -28);
  const targetDayIsWeekend = isWeekend(targetDate);
  const season = getSeasonAdjustment(targetDate);
  const nextDay = getStartOfNextDay(targetDate);
  const previousNextDay = getStartOfNextDay(baseDate);

  const [flavors, yesterdaySales, yesterdayProduction, recentSales] = await Promise.all([
    prisma.productFlavor.findMany({ orderBy: { name: "asc" } }),
    prisma.dailySales.findMany({
      where: {
        date: {
          gte: baseDate,
          lt: previousNextDay
        }
      }
    }),
    prisma.dailyProduction.findMany({
      where: {
        date: {
          gte: baseDate,
          lt: previousNextDay
        }
      }
    }),
    prisma.dailySales.findMany({
      where: {
        date: {
          gte: recentStart,
          lt: nextDay
        }
      }
    })
  ]);

  const yesterdaySalesMap = new Map(yesterdaySales.map((entry) => [entry.flavorId, entry]));
  const yesterdayProductionMap = new Map(
    yesterdayProduction.map((entry) => [entry.flavorId, entry.producedUnits])
  );

  const recentSalesByDay = toDailyMap(recentSales, (entry) => entry.soldUnits);

  const metrics: ProductionPlanMetric[] = flavors.map((flavor) => {
    const yesterdaySale = yesterdaySalesMap.get(flavor.id);
    const soldYesterdayPortions = yesterdaySale?.soldUnits ?? 0;
    const soldYesterdayPortionsUnits = yesterdaySale?.portionsSold ?? 0;
    const soldYesterdayWholeCakes = yesterdaySale?.wholeCakesSold ?? 0;
    const producedYesterday = yesterdayProductionMap.get(flavor.id) ?? 0;
    const leftoverPortions = Math.max(producedYesterday - soldYesterdayPortions, 0);
    const shortageYesterdayPortions = Math.max(soldYesterdayPortions - producedYesterday, 0);

    const flavorRecentDailySales = Array.from(recentSalesByDay.entries())
      .filter(([key]) => key.startsWith(`${flavor.id}:`))
      .map(([, value]) => value);

    const last7DayAveragePortions = average(flavorRecentDailySales.slice(-7));

    const sameDayTypeAveragePortions = average(
      recentSales
        .filter((entry) => entry.flavorId === flavor.id && isWeekend(entry.date) === targetDayIsWeekend)
        .map((entry) => entry.soldUnits)
        .slice(-6)
    );

    const weekendFactor = targetDayIsWeekend ? 1.12 : 1;
    const baselineDemand = Math.max(
      soldYesterdayPortions,
      last7DayAveragePortions * 0.55 + sameDayTypeAveragePortions * 0.45
    );

    const trendReference = Math.max(last7DayAveragePortions, 1);
    const trendFactor = Math.max(
      0.92,
      Math.min(1.15, sameDayTypeAveragePortions > 0 ? sameDayTypeAveragePortions / trendReference : 1)
    );

    const forecastPortions = Math.ceil(
      baselineDemand * season.factor * weekendFactor * trendFactor + shortageYesterdayPortions * 0.7
    );

    const recommendedPortions = Math.max(0, forecastPortions - leftoverPortions);
    const recommendedCakes =
      recommendedPortions === 0 ? 0 : Math.ceil(recommendedPortions / WHOLE_CAKE_EQUIVALENT_UNITS);

    return {
      flavorCode: flavor.code,
      flavorName: FLAVOR_LABELS[flavor.code],
      recommendedCakes,
      recommendedPortions,
      forecastPortions,
      soldYesterdayPortions,
      soldYesterdayPortionsUnits,
      soldYesterdayWholeCakes,
      leftoverPortions,
      shortageYesterdayPortions,
      last7DayAveragePortions,
      sameDayTypeAveragePortions,
      weekendFactor,
      seasonFactor: season.factor,
      trendFactor
    };
  });

  return {
    role: "med",
    targetDate: toIsoDate(targetDate),
    basedOnDate: toIsoDate(baseDate),
    seasonLabel: season.label,
    isWeekend: targetDayIsWeekend,
    totals: {
      recommendedCakes: metrics.reduce((sum, item) => sum + item.recommendedCakes, 0),
      recommendedPortions: metrics.reduce((sum, item) => sum + item.recommendedPortions, 0),
      forecastPortions: metrics.reduce((sum, item) => sum + item.forecastPortions, 0),
      leftoverPortions: metrics.reduce((sum, item) => sum + item.leftoverPortions, 0)
    },
    metrics
  };
}
