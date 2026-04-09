import { FLAVOR_LABELS } from "@/lib/constants";

export type FlavorCode = keyof typeof FLAVOR_LABELS;
export type SaleType = "PORTION" | "WHOLE_CAKE";
export type UserRole = "admin" | "med";

export type DashboardFlavorMetric = {
  flavorCode: string;
  flavorName: string;
  soldUnits: number;
  portionsSold: number;
  wholeCakesSold: number;
  revenue: number;
  producedUnits: number;
  remainingStock: number;
  soldPercentage: number;
};

export type DashboardSummary = {
  date: string;
  totals: {
    soldUnits: number;
    producedUnits: number;
    remainingStock: number;
    revenue: number;
    soldPercentage: number;
  };
  monthly: {
    monthLabel: string;
    revenue: number;
    profit: number;
    profitMarginPercentage: number;
    totalWholeCakesSold: number;
    wholeCakesByFlavor: Array<{
      flavorCode: string;
      flavorName: string;
      wholeCakesSold: number;
    }>;
  };
  reportInfo: {
    uploadedAt: string | null;
    originalName: string | null;
    rowCount: number;
  } | null;
  metrics: DashboardFlavorMetric[];
};

export type SalesImportRow = {
  date: Date;
  flavorCode: FlavorCode;
  saleType: SaleType;
  saleQuantity: number;
  soldUnits: number;
  unitPrice: number;
  totalRevenue: number;
};

export type SalesColumnMap = {
  date: string | null;
  flavor: string | null;
  saleType: string | null;
  soldUnits: string | null;
  unitPrice: string | null;
  totalRevenue: string | null;
};

export type ProductionPlanMetric = {
  flavorCode: string;
  flavorName: string;
  recommendedCakes: number;
  recommendedPortions: number;
  forecastPortions: number;
  soldYesterdayPortions: number;
  soldYesterdayPortionsUnits: number;
  soldYesterdayWholeCakes: number;
  leftoverPortions: number;
  shortageYesterdayPortions: number;
  last7DayAveragePortions: number;
  sameDayTypeAveragePortions: number;
  weekendFactor: number;
  seasonFactor: number;
  trendFactor: number;
};

export type ProductionPlanSummary = {
  role: "med";
  targetDate: string;
  basedOnDate: string;
  seasonLabel: string;
  isWeekend: boolean;
  totals: {
    recommendedCakes: number;
    recommendedPortions: number;
    forecastPortions: number;
    leftoverPortions: number;
  };
  metrics: ProductionPlanMetric[];
};
