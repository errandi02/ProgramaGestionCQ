export const FLAVOR_LABELS = {
  CLASICA: "Clasica",
  VINA: "Viña",
  PISTACHO: "Pistacho",
  LOTUS: "Lotus"
} as const;

export const FLAVOR_ALIASES: Record<string, keyof typeof FLAVOR_LABELS> = {
  clasica: "CLASICA",
  clasico: "CLASICA",
  clasica_original: "CLASICA",
  vina: "VINA",
  tarta_de_vina: "VINA",
  pistacho: "PISTACHO",
  lotus: "LOTUS"
};

export const EXPECTED_SALES_COLUMNS = [
  "fecha",
  "sabor",
  "unidades_vendidas",
  "precio_unitario",
  "importe_total"
] as const;

export const OPTIONAL_SALES_COLUMNS = ["tipo_venta"] as const;

export const WHOLE_CAKE_EQUIVALENT_UNITS = 8;

export const SALE_TYPE_ALIASES = {
  porcion: "PORTION",
  porción: "PORTION",
  porciones: "PORTION",
  slice: "PORTION",
  individual: "PORTION",
  tarta: "WHOLE_CAKE",
  tarta_completa: "WHOLE_CAKE",
  completa: "WHOLE_CAKE",
  entero: "WHOLE_CAKE",
  entera: "WHOLE_CAKE",
  whole_cake: "WHOLE_CAKE"
} as const;

export const FLAVOR_FINANCIALS = {
  CLASICA: {
    productionCostPerCake: 82.84,
    productionCostPerPortion: 10.35,
    packagingPortion: 6,
    packagingCake: 6,
    portionSalePrice: 35,
    cakeSalePrice: 150
  },
  VINA: {
    productionCostPerCake: 73.37,
    productionCostPerPortion: 9.17,
    packagingPortion: 6,
    packagingCake: 6,
    portionSalePrice: 30,
    cakeSalePrice: 125
  },
  PISTACHO: {
    productionCostPerCake: 129.35,
    productionCostPerPortion: 16.17,
    packagingPortion: 6,
    packagingCake: 6,
    portionSalePrice: 50,
    cakeSalePrice: 240
  },
  LOTUS: {
    productionCostPerCake: 110.3,
    productionCostPerPortion: 13.79,
    packagingPortion: 6,
    packagingCake: 6,
    portionSalePrice: 50,
    cakeSalePrice: 240
  }
} as const;

export const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024;

export const ACCEPTED_EXCEL_MIME_TYPES = [
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/octet-stream"
];
