import { z } from "zod";

/**
 * These schemas intentionally mirror backend/src/schemas/chartSchemas.ts.
 * Keeping a duplicate (rather than sharing a package) is a deliberate
 * trade-off for this POC — see ADR.md. In a real monorepo this would live
 * in a shared `packages/contracts` workspace consumed by both sides.
 *
 * The frontend re-validates every API response against these schemas.
 * This is what lets a single malformed widget response fail gracefully
 * (caught by WidgetContainer) instead of crashing the whole dashboard.
 */

export const CategoricalPointSchema = z.object({
  label: z.string(),
  value: z.number(),
  color: z.string().optional(),
});
export const CategoricalDataSchema = z.object({
  type: z.literal("categorical"),
  unit: z.string().optional(),
  points: z.array(CategoricalPointSchema).min(1),
});
export type CategoricalData = z.infer<typeof CategoricalDataSchema>;

export const TemporalPointSchema = z.object({
  timestamp: z.string(),
  value: z.number(),
});
export const TemporalDataSchema = z.object({
  type: z.literal("temporal"),
  series: z.string(),
  granularity: z.enum(["minute", "hour", "day", "week", "month"]),
  points: z.array(TemporalPointSchema).min(1),
});
export type TemporalData = z.infer<typeof TemporalDataSchema>;

export interface HierarchicalNode {
  name: string;
  value?: number;
  children?: HierarchicalNode[];
}
export const HierarchicalNodeSchema: z.ZodType<HierarchicalNode> = z.lazy(() =>
  z.object({
    name: z.string(),
    value: z.number().optional(),
    children: z.array(HierarchicalNodeSchema).optional(),
  })
);
export const HierarchicalDataSchema = z.object({
  type: z.literal("hierarchical"),
  root: HierarchicalNodeSchema,
});
export type HierarchicalData = z.infer<typeof HierarchicalDataSchema>;

export const RelationalPointSchema = z.object({
  id: z.string(),
  x: z.number(),
  y: z.number(),
  group: z.string().optional(),
  size: z.number().optional(),
});
export const RelationalDataSchema = z.object({
  type: z.literal("relational"),
  xLabel: z.string(),
  yLabel: z.string(),
  points: z.array(RelationalPointSchema).min(1),
});
export type RelationalData = z.infer<typeof RelationalDataSchema>;

export const ChartDataSchema = z.discriminatedUnion("type", [
  CategoricalDataSchema,
  TemporalDataSchema,
  HierarchicalDataSchema,
  RelationalDataSchema,
]);
export type ChartData = z.infer<typeof ChartDataSchema>;

export const ChartTypeSchema = z.enum([
  "categorical",
  "temporal",
  "hierarchical",
  "relational",
]);
export type ChartType = z.infer<typeof ChartTypeSchema>;

export interface WidgetConfig {
  id: string;
  chartType: ChartType;
  title: string;
  dataSourceId: string;
  options?: Record<string, unknown>;
}

export interface LayoutItem {
  i: string;
  x: number;
  y: number;
  w: number;
  h: number;
  minW?: number;
  minH?: number;
}

export interface ChartTypeMeta {
  chartType: ChartType;
  label: string;
  description: string;
  defaultDataSourceId: string;
  availableDataSourceIds: string[];
}
