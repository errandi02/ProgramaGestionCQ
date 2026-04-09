"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import type { DashboardFlavorMetric } from "@/lib/types";

const colors = ["#be5728", "#6d9773", "#d4985f", "#8b5e3c"];

export function DailyPerformanceChart({ data }: { data: DashboardFlavorMetric[] }) {
  return (
    <div className="h-80 w-full">
      <ResponsiveContainer>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0ddcf" />
          <XAxis dataKey="flavorName" stroke="#6e301c" />
          <YAxis stroke="#6e301c" />
          <Tooltip />
          <Bar dataKey="revenue" radius={[12, 12, 0, 0]}>
            {data.map((entry, index) => (
              <Cell key={entry.flavorCode} fill={colors[index % colors.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
