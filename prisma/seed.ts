import { PrismaClient, FlavorCode } from "@prisma/client";

const prisma = new PrismaClient();

const flavors = [
  { code: FlavorCode.CLASICA, name: "Clasica" },
  { code: FlavorCode.VINA, name: "Viña" },
  { code: FlavorCode.PISTACHO, name: "Pistacho" },
  { code: FlavorCode.LOTUS, name: "Lotus" }
];

async function main() {
  for (const flavor of flavors) {
    await prisma.productFlavor.upsert({
      where: { code: flavor.code },
      update: { name: flavor.name },
      create: flavor
    });
  }

  const targetDate = new Date(2026, 2, 29);
  const dbFlavors = await prisma.productFlavor.findMany();
  const flavorMap = new Map(dbFlavors.map((flavor) => [flavor.code, flavor.id]));

  const sampleProduction = [
    { code: FlavorCode.CLASICA, producedUnits: 18 },
    { code: FlavorCode.VINA, producedUnits: 14 },
    { code: FlavorCode.PISTACHO, producedUnits: 12 },
    { code: FlavorCode.LOTUS, producedUnits: 9 }
  ];

  const report = await prisma.uploadedReport.upsert({
    where: { id: "seed-report-2026-03-29" },
    update: {
      originalName: "ventas-ejemplo-seed.xlsx",
      reportDate: targetDate,
      rowCount: 4
    },
    create: {
      id: "seed-report-2026-03-29",
      originalName: "ventas-ejemplo-seed.xlsx",
      reportDate: targetDate,
      rowCount: 4
    }
  });

  for (const item of sampleProduction) {
    await prisma.dailyProduction.upsert({
      where: {
        date_flavorId: {
          date: targetDate,
          flavorId: flavorMap.get(item.code)!
        }
      },
      update: {
        producedUnits: item.producedUnits
      },
      create: {
        date: targetDate,
        flavorId: flavorMap.get(item.code)!,
        producedUnits: item.producedUnits
      }
    });
  }

  const sampleSales = [
    {
      code: FlavorCode.CLASICA,
      soldUnits: 15,
      portionsSold: 15,
      wholeCakesSold: 0,
      unitPrice: "28.00",
      totalRevenue: "420.00"
    },
    {
      code: FlavorCode.VINA,
      soldUnits: 10,
      portionsSold: 10,
      wholeCakesSold: 0,
      unitPrice: "32.00",
      totalRevenue: "320.00"
    },
    {
      code: FlavorCode.PISTACHO,
      soldUnits: 12,
      portionsSold: 0,
      wholeCakesSold: 1,
      unitPrice: "45.00",
      totalRevenue: "540.00"
    },
    {
      code: FlavorCode.LOTUS,
      soldUnits: 6,
      portionsSold: 6,
      wholeCakesSold: 0,
      unitPrice: "34.00",
      totalRevenue: "204.00"
    }
  ];

  for (const item of sampleSales) {
    await prisma.dailySales.upsert({
      where: {
        date_flavorId: {
          date: targetDate,
          flavorId: flavorMap.get(item.code)!
        }
      },
      update: {
        soldUnits: item.soldUnits,
        portionsSold: item.portionsSold,
        wholeCakesSold: item.wholeCakesSold,
        unitPrice: item.unitPrice,
        totalRevenue: item.totalRevenue,
        sourceReportId: report.id
      },
      create: {
        date: targetDate,
        flavorId: flavorMap.get(item.code)!,
        soldUnits: item.soldUnits,
        portionsSold: item.portionsSold,
        wholeCakesSold: item.wholeCakesSold,
        unitPrice: item.unitPrice,
        totalRevenue: item.totalRevenue,
        sourceReportId: report.id
      }
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
