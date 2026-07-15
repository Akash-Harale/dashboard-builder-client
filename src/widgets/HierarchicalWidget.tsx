import { memo } from "react";
import { ResponsiveContainer, Tooltip, Treemap } from "recharts";
import type { HierarchicalData } from "../types/chartSchemas";
import { transformHierarchical } from "../utils/transformers";
import type { ChartWidgetProps } from "./registry";

const PALETTE = ["#6366f1", "#22d3ee", "#f472b6", "#facc15", "#34d399", "#fb923c"];

function HierarchicalWidget({ data }: ChartWidgetProps<HierarchicalData>) {
  const root = transformHierarchical(data);
  const children = root.children ?? [];

  return (
    <ResponsiveContainer width="100%" height="100%">
      <Treemap
        data={children}
        dataKey="size"
        nameKey="name"
        stroke="#0f172a"
        fill="#6366f1"
        content={(props: unknown) => <ColoredCell {...(props as CellProps)} />}
      >
        <Tooltip
          contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 8 }}
          labelStyle={{ color: "#e2e8f0" }}
        />
      </Treemap>
    </ResponsiveContainer>
  );
}

interface CellProps {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  index?: number;
  name?: string;
}

function ColoredCell({ x = 0, y = 0, width = 0, height = 0, index = 0, name }: CellProps) {
  const color = PALETTE[index % PALETTE.length];
  const showLabel = width > 40 && height > 24;
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        style={{ fill: color, stroke: "#0f172a", strokeWidth: 2 }}
      />
      {showLabel && (
        <text x={x + 6} y={y + 18} fill="#0f172a" fontSize={12} fontWeight={600}>
          {name}
        </text>
      )}
    </g>
  );
}

export default memo(HierarchicalWidget);
