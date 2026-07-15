import { useCallback, useEffect, useRef, useState } from "react";
import type { WidgetConfig } from "../types/chartSchemas";
import { fetchBatchData, fetchSingleData } from "../api/client";
import { validateChartData, type ChartData } from "../utils/transformers";
import { ChartDataSchema } from "../types/chartSchemas";

export type WidgetDataStatus = "loading" | "success" | "error";

export interface WidgetDataEntry {
  status: WidgetDataStatus;
  data: ChartData | null;
  error: string | null;
}

export type WidgetDataMap = Record<string, WidgetDataEntry>;

/**
 * Fetches data for every widget in a single concurrent batch request
 * (POST /api/data/batch) instead of one network round-trip per widget.
 * This is the "Async Data Fetching" / concurrency requirement's frontend
 * half: the server resolves all sources in parallel via Promise.allSettled,
 * and this hook fans the combined result back out per-widget.
 *
 * Each widget's data is independently validated against the Zod contract —
 * one malformed/failed source only marks that one entry as "error".
 */
export function useDashboardData(widgets: WidgetConfig[]) {
  const [dataMap, setDataMap] = useState<WidgetDataMap>({});
  // Track widget signature so we only refetch when the *set* of widgets
  // (not layout/position) actually changes.
  const signatureRef = useRef<string>("");

  const runBatchFetch = useCallback(async (targets: WidgetConfig[]) => {
    if (targets.length === 0) {
      setDataMap({});
      return;
    }
    setDataMap((prev) => {
      const next: WidgetDataMap = { ...prev };
      targets.forEach((w) => {
        next[w.id] = { status: "loading", data: prev[w.id]?.data ?? null, error: null };
      });
      return next;
    });

    const results = await fetchBatchData(
      targets.map((w) => ({ dataSourceId: w.dataSourceId, chartType: w.chartType }))
    );

    setDataMap((prev) => {
      const next: WidgetDataMap = { ...prev };
      targets.forEach((widget, idx) => {
        const result = results[idx];
        if (!result || !result.ok) {
          next[widget.id] = {
            status: "error",
            data: null,
            error: result?.ok === false ? result.error : "No response from server",
          };
          return;
        }
        const validated = validateChartData(result.data);
        next[widget.id] = validated.ok
          ? { status: "success", data: validated.data, error: null }
          : { status: "error", data: null, error: `Malformed data: ${validated.message}` };
      });
      return next;
    });
  }, []);

  useEffect(() => {
    const signature = widgets
      .map((w) => `${w.id}:${w.dataSourceId}:${w.chartType}`)
      .sort()
      .join("|");
    if (signature === signatureRef.current) return;
    signatureRef.current = signature;
    runBatchFetch(widgets);
  }, [widgets, runBatchFetch]);

  const retryWidget = useCallback(async (widget: WidgetConfig) => {
    setDataMap((prev) => ({
      ...prev,
      [widget.id]: { status: "loading", data: prev[widget.id]?.data ?? null, error: null },
    }));
    try {
      const raw = await fetchSingleData(widget.dataSourceId, widget.chartType);
      const parsed = ChartDataSchema.safeParse(raw);
      setDataMap((prev) => ({
        ...prev,
        [widget.id]: parsed.success
          ? { status: "success", data: parsed.data, error: null }
          : { status: "error", data: null, error: "Malformed data from server" },
      }));
    } catch (err) {
      setDataMap((prev) => ({
        ...prev,
        [widget.id]: {
          status: "error",
          data: null,
          error: err instanceof Error ? err.message : "Request failed",
        },
      }));
    }
  }, []);

  const refetchAll = useCallback(() => runBatchFetch(widgets), [runBatchFetch, widgets]);

  return { dataMap, retryWidget, refetchAll };
}
