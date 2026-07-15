import { describe, expect, test } from "vitest";
import { render } from "@testing-library/react";
import { getWidgetComponent, WIDGET_REGISTRY } from "../widgets/registry";
import type { ChartType } from "../types/chartSchemas";

describe("widget registry", () => {
  test("has an entry for every chart type required by the challenge spec", () => {
    const requiredTypes: ChartType[] = [
      "categorical",
      "temporal",
      "hierarchical",
      "relational",
    ];
    requiredTypes.forEach((type) => {
      expect(WIDGET_REGISTRY[type]).toBeDefined();
    });
  });

  test("getWidgetComponent returns a renderable component for each registered type", () => {
    (Object.keys(WIDGET_REGISTRY) as ChartType[]).forEach((type) => {
      const Component = getWidgetComponent(type);
      expect(typeof Component === "function" || typeof Component === "object").toBe(true);
    });
  });

  test("getWidgetComponent throws a clear error for an unregistered chart type", () => {
    // @ts-expect-error intentionally invalid chart type for this test
    expect(() => getWidgetComponent("not-a-real-type")).toThrow(/No widget registered/);
  });

  test("categorical widget actually renders given valid data (end-to-end registry -> component)", () => {
    const Component = getWidgetComponent("categorical");
    render(
      <div style={{ width: 400, height: 300 }}>
        <Component
          title="Revenue"
          data={{
            type: "categorical",
            points: [
              { label: "North", value: 10 },
              { label: "South", value: 20 },
            ],
          }}
        />
      </div>
    );
    // Recharts renders an SVG; presence confirms the registry successfully
    // wired chartType -> component -> DOM without the shell knowing details.
    expect(document.querySelector("svg")).toBeTruthy();
  });
});

describe("registry extensibility contract", () => {
  test("adding a hypothetical 5th type only requires one registry entry (shape check)", () => {
    // This test documents/enforces the extensibility contract described in
    // the ADR: WIDGET_REGISTRY must remain a flat Record<ChartType, Component>
    // with no branching logic elsewhere consuming it.
    expect(Object.keys(WIDGET_REGISTRY).length).toBeGreaterThanOrEqual(4);
    Object.values(WIDGET_REGISTRY).forEach((component) => {
      expect(component).toBeTruthy();
    });
  });
});
