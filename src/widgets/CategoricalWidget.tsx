import { memo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { CategoricalData } from "../types/chartSchemas";
import { transformCategorical } from "../utils/transformers";
import type { ChartWidgetProps } from "./registry";

const BAR_COLOR = "#6366f1";

function CategoricalWidget({ data }: ChartWidgetProps<CategoricalData>) {
  const rows = transformCategorical(data);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={rows} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
        <XAxis dataKey="label" tick={{ fill: "#94a3b8", fontSize: 12 }} />
        <YAxis
          tick={{ fill: "#94a3b8", fontSize: 12 }}
          label={
            data.unit
              ? { value: data.unit, angle: -90, position: "insideLeft", fill: "#94a3b8" }
              : undefined
          }
        />
        <Tooltip
          contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 8 }}
          labelStyle={{ color: "#e2e8f0" }}
        />
        <Bar dataKey="value" fill={BAR_COLOR} radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

// Widgets are memoized so an unrelated layout re-render (e.g. resizing a
// sibling widget) never re-renders widgets whose data/title haven't changed.
export default memo(CategoricalWidget);
