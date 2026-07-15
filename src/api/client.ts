import axios from "axios";
import type { ChartType, ChartTypeMeta, LayoutItem, WidgetConfig } from "../types/chartSchemas";

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000/api";

const http = axios.create({ baseURL: API_BASE_URL, timeout: 8000 });

export interface DashboardPayload {
  id: string;
  name: string;
  widgets: WidgetConfig[];
  layout: LayoutItem[];
  updatedAt?: string;
}

export async function fetchRegistry(): Promise<ChartTypeMeta[]> {
  const { data } = await http.get<{ chartTypes: ChartTypeMeta[] }>("/registry");
  return data.chartTypes;
}

export async function fetchDashboard(id: string): Promise<DashboardPayload> {
  const { data } = await http.get<{ dashboard: DashboardPayload }>(`/dashboards/${id}`);
  return data.dashboard;
}

export async function saveDashboard(payload: DashboardPayload): Promise<DashboardPayload> {
  const { data } = await http.put<{ dashboard: DashboardPayload }>(
    `/dashboards/${payload.id}`,
    payload
  );
  return data.dashboard;
}

export interface BatchDataRequestItem {
  dataSourceId: string;
  chartType: ChartType;
}
export interface BatchDataResultOk {
  dataSourceId: string;
  ok: true;
  data: unknown;
}
export interface BatchDataResultErr {
  dataSourceId: string;
  ok: false;
  error: string;
}
export type BatchDataResult = BatchDataResultOk | BatchDataResultErr;

/** Fetches data for many widgets in a single round trip. Server runs these concurrently. */
export async function fetchBatchData(
  requests: BatchDataRequestItem[]
): Promise<BatchDataResult[]> {
  if (requests.length === 0) return [];
  const { data } = await http.post<{ results: BatchDataResult[] }>("/data/batch", {
    requests,
  });
  return data.results;
}

/** Fetches a single widget's data — used for the manual "retry" action. */
export async function fetchSingleData(
  dataSourceId: string,
  chartType: ChartType
): Promise<unknown> {
  const { data } = await http.get<{ dataSourceId: string; data: unknown }>(
    `/data/${dataSourceId}`,
    { params: { chartType } }
  );
  return data.data;
}
