import type { ComponentType } from "react";
import type { ChartData, ChartType } from "../types/chartSchemas";
import CategoricalWidget from "./CategoricalWidget";
import TemporalWidget from "./TemporalWidget";
import HierarchicalWidget from "./HierarchicalWidget";
import RelationalWidget from "./RelationalWidget";

export interface ChartWidgetProps<T extends ChartData = ChartData> {
  data: T;
  title: string;
}

/**
 * ---------------------------------------------------------------------------
 * THE registry.
 * ---------------------------------------------------------------------------
 * This is the single place that knows "chart type X renders with component Y".
 * WidgetContainer / DashboardShell never switch on chartType themselves —
 * they look it up here. To add a 5th chart type:
 *   1. Add the type + schema on the backend (and frontend types/chartSchemas.ts)
 *   2. Write a <FooWidget /> component
 *   3. Add one line to this map
 * No other file in the rendering pipeline changes.
 * ---------------------------------------------------------------------------
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const WIDGET_REGISTRY: Record<ChartType, ComponentType<any>> = {
  categorical: CategoricalWidget,
  temporal: TemporalWidget,
  hierarchical: HierarchicalWidget,
  relational: RelationalWidget,
};

export function getWidgetComponent(chartType: ChartType) {
  const component = WIDGET_REGISTRY[chartType];
  if (!component) {
    throw new Error(`No widget registered for chart type "${chartType}"`);
  }
  return component;
}
