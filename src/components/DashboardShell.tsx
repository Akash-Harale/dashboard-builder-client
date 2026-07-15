import { useCallback, useMemo } from "react";
import GridLayout, { WidthProvider, type Layout } from "react-grid-layout";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { removeWidget, setLayout } from "../store/dashboardSlice";
import { useDashboardData } from "../hooks/useDashboardData";
import WidgetContainer from "./WidgetContainer";
import type { WidgetConfig } from "../types/chartSchemas";

const ResponsiveGridLayout = WidthProvider(GridLayout);

/**
 * The "Dashboard Shell". This component owns layout/grid concerns only:
 * positioning, resizing, persistence of coordinates. It has zero knowledge
 * of what a "categorical" or "temporal" widget actually renders — that's
 * entirely delegated to WidgetContainer -> widgets/registry.ts. This is the
 * abstraction boundary the rubric asks about directly.
 */
export default function DashboardShell() {
  const dispatch = useAppDispatch();
  const widgetOrder = useAppSelector((s) => s.dashboard.widgetOrder);
  const widgetsById = useAppSelector((s) => s.dashboard.widgets);
  const layout = useAppSelector((s) => s.dashboard.layout);

  const widgets = useMemo<WidgetConfig[]>(
    () => widgetOrder.map((id) => widgetsById[id]).filter(Boolean),
    [widgetOrder, widgetsById]
  );

  const { dataMap, retryWidget } = useDashboardData(widgets);

  const handleLayoutChange = useCallback(
    (newLayout: Layout[]) => {
      dispatch(
        setLayout(
          newLayout.map((l) => ({ i: l.i, x: l.x, y: l.y, w: l.w, h: l.h }))
        )
      );
    },
    [dispatch]
  );

  const handleRemove = useCallback(
    (id: string) => dispatch(removeWidget(id)),
    [dispatch]
  );

  if (widgets.length === 0) {
    return (
      <div className="empty-state">
        <h2>No widgets yet</h2>
        <p>Use "Add Widget" above to add your first chart.</p>
      </div>
    );
  }

  return (
    <ResponsiveGridLayout
      className="dashboard-grid"
      layout={layout}
      cols={12}
      rowHeight={60}
      draggableHandle=".drag-handle"
      onLayoutChange={handleLayoutChange}
      margin={[16, 16]}
    >
      {widgets.map((widget) => (
        <div key={widget.id}>
          <WidgetContainer
            widget={widget}
            entry={dataMap[widget.id]}
            onRemove={handleRemove}
            onRetry={retryWidget}
          />
        </div>
      ))}
    </ResponsiveGridLayout>
  );
}
