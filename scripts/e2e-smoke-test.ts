import { readFileSync } from "node:fs";
import { join } from "node:path";
import { getDashboardSummary } from "../lib/dashboard-service";
import { saveProduction } from "../lib/production-service";
import { importSalesReport } from "../lib/sales-service";

async function main() {
  const salesFilePath = join(process.cwd(), "sample-data", "ventas-ejemplo.xlsx");
  const salesBuffer = readFileSync(salesFilePath);
  const salesFile = new File([salesBuffer], "ventas-ejemplo.xlsx", {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  });

  const importResult = await importSalesReport(salesFile);

  const productionResult = await saveProduction({
    date: "2026-03-29",
    entries: [
      { flavorCode: "CLASICA", producedUnits: 18, notes: "" },
      { flavorCode: "VINA", producedUnits: 14, notes: "" },
      { flavorCode: "PISTACHO", producedUnits: 12, notes: "" },
      { flavorCode: "LOTUS", producedUnits: 9, notes: "" }
    ]
  });

  const dashboard = await getDashboardSummary(new Date(2026, 2, 29, 12, 0, 0));

  console.log(
    JSON.stringify(
      {
        importResult,
        productionResult,
        dashboard
      },
      null,
      2
    )
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
