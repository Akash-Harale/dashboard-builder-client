import {
  ChartDataSchema,
  type CategoricalData,
  type ChartData,
  type HierarchicalData,
  type HierarchicalNode,
  type RelationalData,
  type TemporalData,
} from "../types/chartSchemas";

export type { ChartData };

/**
 * Data Handling layer.
 *
 * Two responsibilities live here, kept deliberately separate:
 *  1. validateChartData — parses/validates *unknown* raw JSON from the API
 *     against the Zod contract. This is the resiliency boundary: malformed
 *     JSON never reaches a chart component, it's caught here and surfaced
 *     as a typed error instead.
 *  2. transformXxx — pure functions that reshape *already-valid* ChartData
 *     into the exact prop shape each chart library / component expects.
 *     Keeping these pure and separate from fetching makes them trivially
 *     unit-testable (see __tests__/transformers.test.ts).
 */

export interface ChartDataValidationError {
  ok: false;
  message: string;
}
export interface ChartDataValidationSuccess {
  ok: true;
  data: ChartData;
}

export function validateChartData(
  raw: unknown
): ChartDataValidationSuccess | ChartDataValidationError {
  const result = ChartDataSchema.safeParse(raw);
  if (!result.success) {
    return {
      ok: false,
      message: result.error.issues
        .map((i) => `${i.path.join(".") || "root"}: ${i.message}`)
        .join("; "),
    };
  }
  return { ok: true, data: result.data };
}

// ---- Categorical → Recharts BarChart rows ----
export interface CategoricalChartRow {
  label: string;
  value: number;
  color?: string;
}
export function transformCategorical(data: CategoricalData): CategoricalChartRow[] {
  return data.points.map((p) => ({
    label: p.label,
    value: p.value,
    color: p.color,
  }));
}

// ---- Temporal → Recharts LineChart rows with formatted date labels ----
export interface TemporalChartRow {
  timestamp: string;
  dateLabel: string;
  value: number;
}
export function transformTemporal(data: TemporalData): TemporalChartRow[] {
  return [...data.points]
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
    .map((p) => ({
      timestamp: p.timestamp,
      dateLabel: formatDateLabel(p.timestamp, data.granularity),
      value: p.value,
    }));
}

function formatDateLabel(iso: string, granularity: TemporalData["granularity"]): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  if (granularity === "minute" || granularity === "hour") {
    return d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
  }
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

// ---- Hierarchical → Recharts Treemap-compatible nested nodes ----
export interface TreemapNode {
  name: string;
  size?: number;
  children?: TreemapNode[];
  [key: string]: unknown;
}
export function transformHierarchical(data: HierarchicalData): TreemapNode {
  const convert = (node: HierarchicalNode): TreemapNode => ({
    name: node.name,
    size: node.value,
    children: node.children ? node.children.map(convert) : undefined,
  });
  return convert(data.root);
}

/** Flattens a hierarchical tree into leaf-level rows, useful for tabular fallback. */
export function flattenHierarchical(
  data: HierarchicalData
): Array<{ path: string; value: number }> {
  const rows: Array<{ path: string; value: number }> = [];
  const walk = (node: HierarchicalNode, path: string[]) => {
    const currentPath = [...path, node.name];
    if (node.children && node.children.length > 0) {
      node.children.forEach((child) => walk(child, currentPath));
    } else if (typeof node.value === "number") {
      rows.push({ path: currentPath.join(" / "), value: node.value });
    }
  };
  walk(data.root, []);
  return rows;
}

// ---- Relational → Recharts ScatterChart rows grouped by series ----
export interface RelationalGroup {
  group: string;
  points: Array<{ id: string; x: number; y: number; size?: number }>;
}
export function transformRelational(data: RelationalData): RelationalGroup[] {
  const groups = new Map<string, RelationalGroup>();
  data.points.forEach((p) => {
    const key = p.group ?? "default";
    if (!groups.has(key)) groups.set(key, { group: key, points: [] });
    groups.get(key)!.points.push({ id: p.id, x: p.x, y: p.y, size: p.size });
  });
  return Array.from(groups.values());
}
