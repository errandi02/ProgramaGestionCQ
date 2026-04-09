import { readFileSync } from "node:fs";
import { join } from "node:path";
import { toIsoDate } from "../lib/date";
import { parseSalesWorkbook } from "../lib/excel";

function toArrayBuffer(buffer: Buffer) {
  return buffer.buffer.slice(
    buffer.byteOffset,
    buffer.byteOffset + buffer.byteLength
  ) as ArrayBuffer;
}

async function main() {
  const filePath = join(process.cwd(), "sample-data", "ventas-ejemplo.xlsx");
  const file = readFileSync(filePath);
  const result = parseSalesWorkbook(toArrayBuffer(file));

  console.log("Archivo validado correctamente.");
  console.log(JSON.stringify({
    sheetName: result.sheetName,
    rowCount: result.rowCount,
    columnMap: result.columnMap,
    rows: result.rows.map((row) => ({
      ...row,
      date: toIsoDate(row.date)
    }))
  }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
