import { memo } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TemporalData } from "../types/chartSchemas";
import { transformTemporal } from "../utils/transformers";
import type { ChartWidgetProps } from "./registry";

const LINE_COLOR = "#22d3ee";

function TemporalWidget({ data }: ChartWidgetProps<TemporalData>) {
  const rows = transformTemporal(data);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={rows} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
        <XAxis dataKey="dateLabel" tick={{ fill: "#94a3b8", fontSize: 11 }} minTickGap={24} />
        <YAxis tick={{ fill: "#94a3b8", fontSize: 12 }} />
        <Tooltip
          contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 8 }}
          labelStyle={{ color: "#e2e8f0" }}
        />
        <Line
          type="monotone"
          dataKey="value"
          stroke={LINE_COLOR}
          strokeWidth={2}
          dot={false}
          name={data.series}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

export default memo(TemporalWidget);
