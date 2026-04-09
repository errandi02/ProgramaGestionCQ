import { CalendarDays, ChefHat, Factory, TrendingUp } from "lucide-react";
import { LogoutButton } from "@/components/auth/logout-button";
import { PageShell } from "@/components/layout/page-shell";
import { SectionCard } from "@/components/shared/section-card";
import { StatCard } from "@/components/shared/stat-card";
import type { ProductionPlanSummary } from "@/lib/types";

export function EmployeeProductionPage({ data }: { data: ProductionPlanSummary }) {
  return (
    <PageShell className="gap-6">
      <section className="grid gap-6 lg:grid-cols-[1.35fr,0.95fr]">
        <div className="rounded-[32px] bg-accent px-6 py-7 text-white shadow-card">
          <p className="text-sm uppercase tracking-[0.2em] text-white/80">Plan de Producción</p>
          <h1 className="mt-3 max-w-2xl font-display text-4xl leading-tight md:text-5xl">
            Esto es lo que tienes que producir hoy.
          </h1>
          <p className="mt-4 max-w-2xl text-sm text-white/90 md:text-base">
            La recomendación se calcula con ventas de ayer, sobrante, tendencia reciente, fin de semana
            y temporada alta de Tánger.
          </p>
          <div className="mt-6 flex flex-wrap gap-3 text-sm">
            <div className="flex items-center gap-2 rounded-2xl bg-white/10 px-4 py-3">
              <CalendarDays className="h-4 w-4" />
              <span>Hoy: {data.targetDate}</span>
            </div>
            <div className="flex items-center gap-2 rounded-2xl bg-white/10 px-4 py-3">
              <TrendingUp className="h-4 w-4" />
              <span>Base: ventas del {data.basedOnDate}</span>
            </div>
          </div>
          <div className="mt-4">
            <LogoutButton />
          </div>
        </div>

        <SectionCard className="bg-gradient-to-br from-white to-brand-50">
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-brand-600">
            Resumen de hoy
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <StatCard label="Tartas a producir" value={data.totals.recommendedCakes} />
            <StatCard label="Porciones objetivo" value={data.totals.recommendedPortions} />
            <StatCard label="Demanda prevista" value={data.totals.forecastPortions} />
            <StatCard label="Sobrante descontado" value={data.totals.leftoverPortions} />
          </div>
          <div className="mt-5 rounded-2xl bg-brand-50 px-4 py-3 text-sm text-brand-800">
            {data.seasonLabel}. {data.isWeekend ? "Hoy es fin de semana." : "Hoy no es fin de semana."}
          </div>
        </SectionCard>
      </section>

      <SectionCard>
        <div className="mb-5 flex items-center gap-3">
          <ChefHat className="h-5 w-5 text-brand-700" />
          <div>
            <h2 className="font-display text-2xl text-ink">Producción por sabor</h2>
            <p className="text-sm text-brand-700">
              Prioridad máxima: que no falte producto y que el sobrante sea casi nulo.
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {data.metrics.map((item) => (
            <div
              key={item.flavorCode}
              className="rounded-[28px] border border-brand-100 bg-brand-50/70 p-5"
            >
              <p className="text-sm font-medium uppercase tracking-[0.14em] text-brand-700">
                {item.flavorName}
              </p>
              <p className="mt-3 font-display text-5xl text-ink">{item.recommendedCakes}</p>
              <p className="mt-1 text-sm text-brand-700">
                tartas a producir hoy
              </p>

              <div className="mt-5 space-y-2 text-sm text-brand-900">
                <div className="flex items-center justify-between">
                  <span>Objetivo</span>
                  <strong>{item.recommendedPortions} porciones</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span>Vendidas ayer</span>
                  <strong>{item.soldYesterdayPortions} porciones eq.</strong>
                </div>
                <div className="flex items-center justify-between text-xs text-brand-700">
                  <span>Desglose ayer</span>
                  <strong>
                    {item.soldYesterdayPortionsUnits} porciones · {item.soldYesterdayWholeCakes} tartas
                  </strong>
                </div>
                <div className="flex items-center justify-between">
                  <span>Sobrante ayer</span>
                  <strong>{item.leftoverPortions}</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span>Demanda prevista</span>
                  <strong>{item.forecastPortions}</strong>
                </div>
              </div>

              <div className="mt-5 rounded-2xl bg-white px-4 py-3 text-xs text-brand-700">
                <p>Media 7 días: {item.last7DayAveragePortions.toFixed(1)} porciones</p>
                <p>Media día similar: {item.sameDayTypeAveragePortions.toFixed(1)} porciones</p>
                <p>Factor fin de semana: x{item.weekendFactor.toFixed(2)}</p>
                <p>Factor temporada: x{item.seasonFactor.toFixed(2)}</p>
                <p>Factor tendencia: x{item.trendFactor.toFixed(2)}</p>
                {item.shortageYesterdayPortions > 0 ? (
                  <p>Se corrige falta de ayer: +{item.shortageYesterdayPortions} porciones</p>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard>
        <div className="mb-4 flex items-center gap-3">
          <Factory className="h-5 w-5 text-brand-700" />
          <div>
            <h2 className="font-display text-2xl text-ink">Orden de trabajo clara</h2>
            <p className="text-sm text-brand-700">Haz primero los sabores con mayor demanda prevista.</p>
          </div>
        </div>
        <ol className="space-y-3 text-sm text-brand-900">
          {data.metrics
            .filter((item) => item.recommendedCakes > 0)
            .sort((a, b) => b.recommendedCakes - a.recommendedCakes)
            .map((item, index) => (
              <li key={item.flavorCode} className="rounded-2xl bg-brand-50 px-4 py-3">
                <strong>{index + 1}. {item.flavorName}</strong>: producir {item.recommendedCakes} tartas.
              </li>
            ))}
        </ol>
      </SectionCard>
    </PageShell>
  );
}
