"use client";

import {
  Legend,
  Line,
  LineChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import type { DashboardFlavorMetric } from "@/lib/types";

export function ProductionVsSalesChart({ data }: { data: DashboardFlavorMetric[] }) {
  return (
    <div className="h-80 w-full">
      <ResponsiveContainer>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="4 4" stroke="#e9d6c4" />
          <XAxis dataKey="flavorName" stroke="#6e301c" />
          <YAxis stroke="#6e301c" />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="producedUnits" stroke="#be5728" strokeWidth={3} />
          <Line type="monotone" dataKey="soldUnits" stroke="#6d9773" strokeWidth={3} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
