import { memo } from "react";
import type { WidgetConfig } from "../types/chartSchemas";
import type { WidgetDataEntry } from "../hooks/useDashboardData";
import { getWidgetComponent } from "../widgets/registry";
import WidgetErrorBoundary from "./WidgetErrorBoundary";

interface Props {
  widget: WidgetConfig;
  entry: WidgetDataEntry | undefined;
  onRemove: (id: string) => void;
  onRetry: (widget: WidgetConfig) => void;
}

function WidgetContainer({ widget, entry, onRemove, onRetry }: Props) {
  const status = entry?.status ?? "loading";

  return (
    <div className="widget-card">
      <div className="widget-card__header drag-handle">
        <div>
          <p className="widget-card__title">{widget.title}</p>
          <p className="widget-card__subtitle">{widget.chartType} · {widget.dataSourceId}</p>
        </div>
        <button
          className="widget-card__remove"
          onClick={() => onRemove(widget.id)}
          aria-label={`Remove ${widget.title}`}
          title="Remove widget"
        >
          ×
        </button>
      </div>

      <div className="widget-card__body">
        {status === "loading" && (
          <div className="widget-status widget-status--loading">
            <div className="spinner" />
            <span>Loading data…</span>
          </div>
        )}

        {status === "error" && (
          <div className="widget-status widget-status--error">
            <p>Couldn't load this widget's data.</p>
            <p className="widget-status__detail">{entry?.error}</p>
            <button className="widget-error__retry" onClick={() => onRetry(widget)}>
              Retry
            </button>
          </div>
        )}

        {status === "success" && entry?.data && (
          <WidgetErrorBoundary widgetTitle={widget.title} onRetry={() => onRetry(widget)}>
            <RegisteredWidget chartType={widget.chartType} data={entry.data} title={widget.title} />
          </WidgetErrorBoundary>
        )}
      </div>
    </div>
  );
}

function RegisteredWidget({
  chartType,
  data,
  title,
}: {
  chartType: WidgetConfig["chartType"];
  data: NonNullable<WidgetDataEntry["data"]>;
  title: string;
}) {
  const Component = getWidgetComponent(chartType);
  return <Component data={data} title={title} />;
}

function areEqual(prev: Props, next: Props) {
  return (
    prev.widget === next.widget &&
    prev.entry?.status === next.entry?.status &&
    prev.entry?.data === next.entry?.data &&
    prev.entry?.error === next.entry?.error
  );
}

// Memoized: a layout drag/resize on a sibling widget triggers a re-render
// of DashboardShell, but this widget only re-renders if ITS OWN widget
// config or data entry actually changed (reference equality on the slice
// of state this component cares about).
export default memo(WidgetContainer, areEqual);
