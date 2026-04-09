import { CalendarDays, ChartColumn, Package, Upload } from "lucide-react";
import { LogoutButton } from "@/components/auth/logout-button";
import { DailyPerformanceChart } from "@/components/charts/daily-performance-chart";
import { ProductionVsSalesChart } from "@/components/charts/production-vs-sales-chart";
import { MetricsTable } from "@/components/dashboard/metrics-table";
import { DateFilter } from "@/components/dashboard/date-filter";
import { ProductionForm } from "@/components/forms/production-form";
import { SalesUploadForm } from "@/components/forms/sales-upload-form";
import { PageShell } from "@/components/layout/page-shell";
import { SectionCard } from "@/components/shared/section-card";
import { StatCard } from "@/components/shared/stat-card";
import type { DashboardSummary } from "@/lib/types";

export function DashboardPage({ initialData }: { initialData: DashboardSummary }) {
  return (
    <PageShell className="gap-6">
      <section className="grid gap-6 lg:grid-cols-[1.5fr,0.9fr]">
        <div className="rounded-[32px] bg-brand-900 px-6 py-7 text-white shadow-card">
          <p className="text-sm uppercase tracking-[0.2em] text-brand-100">Cheesecake Daily Ops</p>
          <h1 className="mt-3 max-w-xl font-display text-4xl leading-tight md:text-5xl">
            Control diario de ventas, producción y stock con importación desde Excel.
          </h1>
          <p className="mt-4 max-w-2xl text-sm text-brand-100/90 md:text-base">
            Sube el reporte del día anterior, registra producción y revisa el rendimiento por sabor
            desde un único dashboard.
          </p>
          <div className="mt-6 flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-3 text-sm">
            <CalendarDays className="h-4 w-4" />
            <span>Fecha activa: {initialData.date}</span>
          </div>
          <div className="mt-4">
            <LogoutButton />
          </div>
        </div>
        <SectionCard className="flex flex-col justify-between bg-gradient-to-br from-white to-brand-50">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.18em] text-brand-600">
              Filtro diario
            </p>
            <h2 className="mt-2 font-display text-3xl text-ink">Selecciona la fecha a analizar</h2>
          </div>
          <div className="mt-6">
            <DateFilter value={initialData.date} />
            <p className="mt-3 text-sm text-brand-700">
              Si cambias la fecha, el dashboard recargará métricas, tablas y gráficas de ese día.
            </p>
          </div>
        </SectionCard>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Vendidas (porciones eq.)" value={initialData.totals.soldUnits} />
        <StatCard label="Ingresos (MAD)" value={initialData.totals.revenue} kind="currency" />
        <StatCard label="Producción (porciones)" value={initialData.totals.producedUnits} />
        <StatCard label="% vendido" value={initialData.totals.soldPercentage} kind="percent" />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr,0.8fr]">
        <SectionCard>
          <div className="mb-5 flex items-center gap-3">
            <ChartColumn className="h-5 w-5 text-brand-700" />
            <div>
              <h2 className="font-display text-2xl text-ink">Ingresos por sabor</h2>
              <p className="text-sm text-brand-700">Comparativa rápida por producto.</p>
            </div>
          </div>
          <DailyPerformanceChart data={initialData.metrics} />
        </SectionCard>
        <SectionCard>
          <div className="mb-5 flex items-center gap-3">
            <Package className="h-5 w-5 text-brand-700" />
            <div>
              <h2 className="font-display text-2xl text-ink">Producción vs ventas</h2>
              <p className="text-sm text-brand-700">Visualiza desviaciones y stock sobrante.</p>
            </div>
          </div>
          <ProductionVsSalesChart data={initialData.metrics} />
        </SectionCard>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.1fr,0.9fr]">
        <SectionCard>
          <h2 className="font-display text-2xl text-ink">Detalle por sabor</h2>
          <p className="mb-5 mt-2 text-sm text-brand-700">
            Tabla diaria con ventas, producción, ingresos, stock y porcentaje vendido.
          </p>
          <MetricsTable data={initialData.metrics} />
        </SectionCard>

        <div className="grid gap-6">
          <SectionCard>
            <div className="mb-5 flex items-center gap-3">
              <Upload className="h-5 w-5 text-brand-700" />
              <div>
                <h2 className="font-display text-2xl text-ink">Importar ventas</h2>
                <p className="text-sm text-brand-700">
                  El parser detecta y mapea columnas automáticamente, incluyendo porciones y tartas completas.
                </p>
              </div>
            </div>
            <SalesUploadForm />
            {initialData.reportInfo ? (
              <div className="mt-5 rounded-2xl bg-brand-50 px-4 py-3 text-sm text-brand-800">
                Último reporte: {initialData.reportInfo.originalName} ({initialData.reportInfo.rowCount} filas)
              </div>
            ) : null}
          </SectionCard>

          <SectionCard>
            <div className="mb-5 flex items-center gap-3">
              <Package className="h-5 w-5 text-brand-700" />
              <div>
                <h2 className="font-display text-2xl text-ink">Registrar producción</h2>
                <p className="text-sm text-brand-700">
                  Introduce la producción del día para cada sabor.
                </p>
              </div>
            </div>
            <ProductionForm date={initialData.date} />
          </SectionCard>
        </div>
      </section>

      <SectionCard>
        <div className="mb-5 flex items-center gap-3">
          <Package className="h-5 w-5 text-brand-700" />
          <div>
            <h2 className="font-display text-2xl text-ink">Tartas vendidas del mes</h2>
            <p className="text-sm text-brand-700">
              Total mensual de tartas completas vendidas y desglose por sabor.
            </p>
          </div>
        </div>

        <div className="grid gap-4 xl:grid-cols-[280px,280px,280px,1fr]">
          <div className="rounded-3xl bg-brand-50 px-5 py-5">
            <p className="text-sm font-medium text-brand-700">Total tartas vendidas</p>
            <p className="mt-2 font-display text-5xl text-ink">
              {initialData.monthly.totalWholeCakesSold}
            </p>
            <p className="mt-2 text-sm text-brand-700">{initialData.monthly.monthLabel}</p>
          </div>

          <StatCard
            label="Facturación mensual"
            value={initialData.monthly.revenue}
            kind="currency"
            helperText={initialData.monthly.monthLabel}
          />

          <StatCard
            label="Beneficio mensual"
            value={initialData.monthly.profit}
            kind="currency"
            helperText={`Margen ${initialData.monthly.profitMarginPercentage.toFixed(1)}%`}
          />

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {initialData.monthly.wholeCakesByFlavor.map((item) => (
              <div key={item.flavorCode} className="rounded-3xl border border-brand-100 bg-white px-5 py-4">
                <p className="text-sm font-medium text-brand-700">{item.flavorName}</p>
                <p className="mt-2 font-display text-4xl text-ink">{item.wholeCakesSold}</p>
                <p className="mt-1 text-xs text-brand-700">tartas vendidas este mes</p>
              </div>
            ))}
          </div>
        </div>
      </SectionCard>
    </PageShell>
  );
}
