-- CreateEnum
CREATE TYPE "FlavorCode" AS ENUM ('CLASICA', 'VINA', 'PISTACHO', 'LOTUS');

-- CreateTable
CREATE TABLE "ProductFlavor" (
    "id" TEXT NOT NULL,
    "code" "FlavorCode" NOT NULL,
    "name" TEXT NOT NULL,
    "unitLabel" TEXT NOT NULL DEFAULT 'porciones',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProductFlavor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DailyProduction" (
    "id" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "flavorId" TEXT NOT NULL,
    "producedUnits" INTEGER NOT NULL,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DailyProduction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DailySales" (
    "id" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "flavorId" TEXT NOT NULL,
    "soldUnits" INTEGER NOT NULL,
    "unitPrice" DECIMAL(10,2) NOT NULL,
    "totalRevenue" DECIMAL(10,2) NOT NULL,
    "sourceReportId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DailySales_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UploadedReport" (
    "id" TEXT NOT NULL,
    "originalName" TEXT NOT NULL,
    "reportDate" TIMESTAMP(3) NOT NULL,
    "rowCount" INTEGER NOT NULL,
    "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UploadedReport_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ProductFlavor_code_key" ON "ProductFlavor"("code");

-- CreateIndex
CREATE UNIQUE INDEX "ProductFlavor_name_key" ON "ProductFlavor"("name");

-- CreateIndex
CREATE INDEX "DailyProduction_date_idx" ON "DailyProduction"("date");

-- CreateIndex
CREATE UNIQUE INDEX "DailyProduction_date_flavorId_key" ON "DailyProduction"("date", "flavorId");

-- CreateIndex
CREATE INDEX "DailySales_date_idx" ON "DailySales"("date");

-- CreateIndex
CREATE UNIQUE INDEX "DailySales_date_flavorId_key" ON "DailySales"("date", "flavorId");

-- CreateIndex
CREATE INDEX "UploadedReport_reportDate_idx" ON "UploadedReport"("reportDate");

-- AddForeignKey
ALTER TABLE "DailyProduction" ADD CONSTRAINT "DailyProduction_flavorId_fkey" FOREIGN KEY ("flavorId") REFERENCES "ProductFlavor"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DailySales" ADD CONSTRAINT "DailySales_flavorId_fkey" FOREIGN KEY ("flavorId") REFERENCES "ProductFlavor"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DailySales" ADD CONSTRAINT "DailySales_sourceReportId_fkey" FOREIGN KEY ("sourceReportId") REFERENCES "UploadedReport"("id") ON DELETE SET NULL ON UPDATE CASCADE;
