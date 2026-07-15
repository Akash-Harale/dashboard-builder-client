import { describe, expect, test } from "vitest";
import {
  transformCategorical,
  transformTemporal,
  transformHierarchical,
  flattenHierarchical,
  transformRelational,
  validateChartData,
} from "../utils/transformers";
import type {
  CategoricalData,
  TemporalData,
  HierarchicalData,
  RelationalData,
} from "../types/chartSchemas";

describe("transformCategorical", () => {
  test("maps points to label/value rows preserving order", () => {
    const input: CategoricalData = {
      type: "categorical",
      points: [
        { label: "North", value: 10 },
        { label: "South", value: 20 },
      ],
    };
    expect(transformCategorical(input)).toEqual([
      { label: "North", value: 10, color: undefined },
      { label: "South", value: 20, color: undefined },
    ]);
  });
});

describe("transformTemporal", () => {
  test("sorts points chronologically even if input is out of order", () => {
    const input: TemporalData = {
      type: "temporal",
      series: "sessions",
      granularity: "day",
      points: [
        { timestamp: "2026-01-03T00:00:00Z", value: 3 },
        { timestamp: "2026-01-01T00:00:00Z", value: 1 },
        { timestamp: "2026-01-02T00:00:00Z", value: 2 },
      ],
    };
    const result = transformTemporal(input);
    expect(result.map((r) => r.value)).toEqual([1, 2, 3]);
  });

  test("produces a human readable dateLabel for each point", () => {
    const input: TemporalData = {
      type: "temporal",
      series: "sessions",
      granularity: "day",
      points: [{ timestamp: "2026-03-15T00:00:00Z", value: 5 }],
    };
    const result = transformTemporal(input);
    expect(result[0].dateLabel).toBeTruthy();
    expect(typeof result[0].dateLabel).toBe("string");
  });
});

describe("transformHierarchical / flattenHierarchical", () => {
  const input: HierarchicalData = {
    type: "hierarchical",
    root: {
      name: "Total",
      children: [
        { name: "Eng", children: [{ name: "Infra", value: 10 }, { name: "QA", value: 5 }] },
        { name: "Sales", value: 8 },
      ],
    },
  };

  test("preserves tree shape while renaming value -> size for the chart library", () => {
    const result = transformHierarchical(input);
    expect(result.name).toBe("Total");
    expect(result.children?.[0].name).toBe("Eng");
    expect(result.children?.[0].children?.[0]).toEqual({
      name: "Infra",
      size: 10,
      children: undefined,
    });
  });

  test("flattens leaf nodes into path/value rows", () => {
    const rows = flattenHierarchical(input);
    expect(rows).toEqual([
      { path: "Total / Eng / Infra", value: 10 },
      { path: "Total / Eng / QA", value: 5 },
      { path: "Total / Sales", value: 8 },
    ]);
  });
});

describe("transformRelational", () => {
  test("groups points by their `group` field", () => {
    const input: RelationalData = {
      type: "relational",
      xLabel: "spend",
      yLabel: "conversions",
      points: [
        { id: "1", x: 1, y: 2, group: "A" },
        { id: "2", x: 3, y: 4, group: "B" },
        { id: "3", x: 5, y: 6, group: "A" },
      ],
    };
    const result = transformRelational(input);
    expect(result).toHaveLength(2);
    const groupA = result.find((g) => g.group === "A");
    expect(groupA?.points).toHaveLength(2);
  });

  test("falls back to a 'default' group when ungrouped", () => {
    const input: RelationalData = {
      type: "relational",
      xLabel: "x",
      yLabel: "y",
      points: [{ id: "1", x: 1, y: 1 }],
    };
    const result = transformRelational(input);
    expect(result).toEqual([{ group: "default", points: [{ id: "1", x: 1, y: 1, size: undefined }] }]);
  });
});

describe("validateChartData", () => {
  test("accepts well-formed categorical data", () => {
    const raw = { type: "categorical", points: [{ label: "A", value: 1 }] };
    const result = validateChartData(raw);
    expect(result.ok).toBe(true);
  });

  test("rejects malformed data (points not an array) without throwing", () => {
    const raw = { type: "categorical", points: "not-an-array" };
    const result = validateChartData(raw);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.message).toContain("points");
    }
  });

  test("rejects an unknown chart type", () => {
    const raw = { type: "pie-of-mystery", points: [] };
    const result = validateChartData(raw);
    expect(result.ok).toBe(false);
  });

  test("rejects completely garbage input without throwing", () => {
    expect(() => validateChartData(null)).not.toThrow();
    expect(() => validateChartData(undefined)).not.toThrow();
    expect(() => validateChartData("just a string")).not.toThrow();
    expect(validateChartData(42).ok).toBe(false);
  });
});
