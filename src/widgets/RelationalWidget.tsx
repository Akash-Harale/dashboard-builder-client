import { memo } from "react";
import {
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { RelationalData } from "../types/chartSchemas";
import { transformRelational } from "../utils/transformers";
import type { ChartWidgetProps } from "./registry";

const PALETTE = ["#6366f1", "#22d3ee", "#f472b6", "#facc15"];

function RelationalWidget({ data }: ChartWidgetProps<RelationalData>) {
  const groups = transformRelational(data);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <ScatterChart margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
        <XAxis
          type="number"
          dataKey="x"
          name={data.xLabel}
          tick={{ fill: "#94a3b8", fontSize: 12 }}
          label={{ value: data.xLabel, position: "insideBottom", offset: -2, fill: "#94a3b8" }}
        />
        <YAxis
          type="number"
          dataKey="y"
          name={data.yLabel}
          tick={{ fill: "#94a3b8", fontSize: 12 }}
          label={{ value: data.yLabel, angle: -90, position: "insideLeft", fill: "#94a3b8" }}
        />
        <Tooltip
          cursor={{ strokeDasharray: "3 3" }}
          contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 8 }}
          labelStyle={{ color: "#e2e8f0" }}
        />
        <Legend wrapperStyle={{ fontSize: 12, color: "#94a3b8" }} />
        {groups.map((g, idx) => (
          <Scatter
            key={g.group}
            name={g.group}
            data={g.points}
            fill={PALETTE[idx % PALETTE.length]}
          />
        ))}
      </ScatterChart>
    </ResponsiveContainer>
  );
}

export default memo(RelationalWidget);
