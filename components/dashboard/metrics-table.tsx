import type { DashboardFlavorMetric } from "@/lib/types";
import { toCurrency, toPercent } from "@/lib/utils";

export function MetricsTable({ data }: { data: DashboardFlavorMetric[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-left text-sm">
        <thead>
          <tr className="border-b border-brand-100 text-brand-700">
            <th className="pb-3 pr-4">Sabor</th>
            <th className="pb-3 pr-4">Vendidas</th>
            <th className="pb-3 pr-4">Ingresos</th>
            <th className="pb-3 pr-4">Producción</th>
            <th className="pb-3 pr-4">Stock sobrante</th>
            <th className="pb-3">% vendido</th>
          </tr>
        </thead>
        <tbody>
          {data.map((item) => (
            <tr key={item.flavorCode} className="border-b border-brand-50">
              <td className="py-3 pr-4 font-medium">{item.flavorName}</td>
              <td className="py-3 pr-4">
                <div>{item.soldUnits} porciones eq.</div>
                <div className="text-xs text-brand-600">
                  {item.portionsSold} porciones · {item.wholeCakesSold} tartas
                </div>
              </td>
              <td className="py-3 pr-4">{toCurrency(item.revenue)}</td>
              <td className="py-3 pr-4">{item.producedUnits} porciones</td>
              <td className="py-3 pr-4">{item.remainingStock} porciones</td>
              <td className="py-3">{toPercent(item.soldPercentage)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
